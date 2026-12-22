package com.docupath.converter;

import com.docupath.common.ApiException;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.contentstream.operator.Operator;
import org.apache.pdfbox.cos.COSBase;
import org.apache.pdfbox.cos.COSDictionary;
import org.apache.pdfbox.cos.COSName;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.text.PDFTextStripper;
import org.apache.pdfbox.text.TextPosition;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.apache.poi.xwpf.usermodel.XWPFParagraph;
import org.apache.poi.xwpf.usermodel.XWPFRun;
import org.springframework.http.HttpStatus;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.Writer;
import java.text.Normalizer;
import java.util.List;
import java.util.Locale;

final class PdfWordWriter extends PDFTextStripper {
    private final XWPFDocument document;
    private final StringBuilder buffer = new StringBuilder();
    private XWPFParagraph line;
    private Style style;
    private boolean pageBreak;
    private int replacementDepth;
    private String replacement;

    private PdfWordWriter(XWPFDocument document) throws IOException {
        this.document = document;
        setSortByPosition(true);
    }

    static byte[] convert(byte[] bytes) {
        try (PDDocument pdf = Loader.loadPDF(bytes);
             XWPFDocument word = new XWPFDocument();
             ByteArrayOutputStream output = new ByteArrayOutputStream()) {
            new PdfWordWriter(word).writeText(pdf, Writer.nullWriter());
            if (word.getParagraphs().isEmpty()) {
                throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY,
                        "PDF không có văn bản đọc được. Hãy nhận dạng chữ (OCR) trước khi chuyển đổi.");
            }
            word.write(output);
            return output.toByteArray();
        } catch (IOException ex) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Không thể chuyển nội dung PDF sang Word");
        }
    }

    @Override
    protected void processOperator(Operator operator, List<COSBase> operands) throws IOException {
        switch (operator.getName()) {
            case "BDC", "BMC" -> {
                if (replacementDepth > 0) {
                    replacementDepth++;
                } else if (operands.size() == 2 && operands.get(1) instanceof COSDictionary properties) {
                    replacement = properties.getString(COSName.ACTUAL_TEXT);
                    if (replacement != null) {
                        replacementDepth = 1;
                    }
                }
            }
            case "EMC" -> {
                if (replacementDepth > 0 && --replacementDepth == 0) {
                    replacement = null;
                }
            }
        }
        super.processOperator(operator, operands);
    }

    @Override
    protected void processTextPosition(TextPosition glyph) {
        if (replacementDepth == 0) {
            super.processTextPosition(glyph);
        } else if (replacement != null && !replacement.isEmpty()) {
            // A marked span may draw several glyphs for one Vietnamese character.
            super.processTextPosition(new TextPosition(glyph.getRotation(), glyph.getPageWidth(),
                    glyph.getPageHeight(), glyph.getTextMatrix(), glyph.getEndX(), glyph.getEndY(),
                    glyph.getHeight(), glyph.getWidth(), glyph.getWidthOfSpace(), replacement,
                    glyph.getCharacterCodes(), glyph.getFont(), glyph.getFontSize(), Math.round(glyph.getFontSizeInPt())));
            replacement = null;
        }
    }

    @Override
    protected void writeString(String text, List<TextPosition> positions) {
        if (positions.isEmpty()) {
            return;
        }
        // PDFBox may reorder or expand glyphs. Preserve its decoded text in that case.
        StringBuilder raw = new StringBuilder();
        for (TextPosition position : positions) {
            raw.append(position.getUnicode());
        }
        if (!text.contentEquals(raw)) {
            append(text, positions.getFirst());
            return;
        }
        for (TextPosition position : positions) {
            append(position.getUnicode(), position);
        }
    }

    private void append(String value, TextPosition position) {
        Style next = Style.from(position);
        if (!next.equals(style)) {
            flushRun();
            style = next;
        }
        buffer.append(value);
    }

    @Override
    protected void writeWordSeparator() {
        if (style != null) {
            buffer.append(' ');
        }
    }

    @Override
    protected void writeLineSeparator() {
        flushRun();
        line = null;
        style = null;
    }

    @Override
    protected void endPage(PDPage page) {
        replacementDepth = 0;
        replacement = null;
        writeLineSeparator();
        pageBreak = !document.getParagraphs().isEmpty();
    }

    private void flushRun() {
        if (buffer.isEmpty()) {
            return;
        }
        String value = Normalizer.normalize(buffer, Normalizer.Form.NFC)
                .replaceAll("[\\x00-\\x08\\x0B\\x0C\\x0E-\\x1F]", "");
        buffer.setLength(0);
        if (value.isEmpty()) {
            return;
        }
        if (line == null) {
            line = document.createParagraph();
            line.setSpacingAfter(0);
            if (pageBreak) {
                line.setPageBreak(true);
                pageBreak = false;
            }
        }
        XWPFRun run = line.createRun();
        run.setFontFamily(style.family());
        run.setFontSize(style.size());
        run.setBold(style.bold());
        run.setItalic(style.italic());
        run.setText(value.replace('\uf0b7', '•'));
    }

    private record Style(String family, double size, boolean bold, boolean italic) {
        static Style from(TextPosition position) {
            String name = position.getFont().getName();
            String base = name == null ? "" : name.replaceFirst("^[A-Z]{6}\\+", "");
            String lower = base.toLowerCase(Locale.ROOT);
            String family = base.replaceFirst("(?i)([-, ]?(bold|italic|oblique|regular|psmt|mt|ps))+$", "");
            family = switch (family.toLowerCase(Locale.ROOT)) {
                case "timesnewroman", "times", "times-roman" -> "Times New Roman";
                case "liberationserif" -> "Liberation Serif";
                case "couriernew", "courier" -> "Courier New";
                case "helvetica", "", "symbol" -> "Arial";
                default -> family;
            };
            double size = Math.round(position.getYScale() * 2) / 2.0;
            return new Style(family, size >= 1 && size <= 400 ? size : 11,
                    lower.contains("bold"), lower.contains("italic") || lower.contains("oblique"));
        }
    }
}
