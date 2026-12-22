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
        for (XWPFRun.FontCharRange range : XWPFRun.FontCharRange.values()) {
            run.setFontFamily(style.family(), range);
        }
        run.setFontSize(style.size());
        run.setBold(style.bold());
        run.setItalic(style.italic());
        run.setText(style.translate(value).replace('\uf0b7', '•'));
    }

    record Style(String family, double size, boolean bold, boolean italic, String source) {
        static Style from(TextPosition position) {
            return fromFont(position.getFont().getName(), position.getYScale());
        }

        static Style fromFont(String name, double scale) {
            String base = name == null ? "" : name.replaceFirst("^[A-Z]{6}\\+", "");
            String lower = base.toLowerCase(Locale.ROOT);
            String family = base.replaceFirst("(?i)([-, ]?(bold|italic|oblique|regular|psmt|mt|ps))+$", "");
            String key = family.toLowerCase(Locale.ROOT);
            family = switch (key) {
                case "timesnewroman", "times", "times-roman" -> "Times New Roman";
                case "liberationserif" -> "Liberation Serif";
                case "couriernew", "courier" -> "Courier New";
                case "helvetica", "", "vnnimbussansl", "nimbussansl", "nimbussanl-regu",
                        "nimbussanl-bold", "zapfdingbats" -> "Arial";
                case "symbol" -> "Cambria Math";
                default -> family;
            };
            if (key.matches("(cmmi[b]?|cmsy|cmex|msbm|dsrom)\\d+")) {
                family = "Cambria Math";
            } else if (key.matches("cmss\\d+") || key.startsWith("nimbussanl-")) {
                family = "Arial";
            } else if (key.matches("(cmr|vnr)\\d+")) {
                family = "Times New Roman";
            }
            double size = Math.round(scale * 2) / 2.0;
            return new Style(family, size >= 1 && size <= 400 ? size : 11,
                    lower.contains("bold") || key.startsWith("cmmib"),
                    lower.contains("italic") || lower.contains("oblique") || key.startsWith("cmmi"), key);
        }

        String translate(String value) {
            if (source.startsWith("cmex")) {
                return value.replace('\uf8f1', '⎧').replace('\uf8f2', '⎨')
                        .replace('\uf8f3', '⎩').replace('\uf8f4', '⎪');
            }
            if (source.startsWith("dsrom") || source.startsWith("msbm")) {
                StringBuilder result = new StringBuilder();
                value.codePoints().forEach(c -> result.appendCodePoint(switch (c) {
                    case 'C' -> 'ℂ';
                    case 'H' -> 'ℍ';
                    case 'N' -> 'ℕ';
                    case 'P' -> 'ℙ';
                    case 'Q' -> 'ℚ';
                    case 'R' -> 'ℝ';
                    case 'Z' -> 'ℤ';
                    default -> c >= 'A' && c <= 'Z' ? 0x1D538 + c - 'A' : c;
                }));
                return result.toString();
            }
            return value;
        }
    }
}
