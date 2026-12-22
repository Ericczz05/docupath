package com.docupath.translation;

import com.docupath.common.ApiException;
import lombok.RequiredArgsConstructor;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.common.PDRectangle;
import org.apache.pdfbox.pdmodel.font.PDFont;
import org.apache.pdfbox.pdmodel.font.PDType0Font;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.pdfbox.pdmodel.font.Standard14Fonts;
import org.apache.pdfbox.text.PDFTextStripper;
import org.apache.pdfbox.text.TextPosition;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.IOException;
import java.io.Writer;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.stream.IntStream;

/**
 * Giữ nguyên trang, ảnh, bảng và bố cục PDF bằng cách phủ vùng chữ gốc bằng nền trắng
 * rồi vẽ bản dịch vào đúng khung chữ đó. Đây là bản dịch ghép lớp (overlay), phù hợp
 * với PDF có nền sáng và văn bản một cột; không xử lý PDF scan hoặc trang xoay.
 */
@Component
@RequiredArgsConstructor
public class PdfLayoutTranslator {

    private static final float RECT_PADDING = 1.5f;
    private static final float MIN_FONT_SIZE = 4.2f;

    private static final List<String> REGULAR_FONTS = List.of(
            "C:\\Windows\\Fonts\\arial.ttf",
            "C:\\Windows\\Fonts\\segoeui.ttf",
            "C:\\Windows\\Fonts\\tahoma.ttf",
            "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
            "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
            "/usr/share/fonts/truetype/noto/NotoSans-Regular.ttf",
            "/System/Library/Fonts/Supplemental/Arial.ttf"
    );
    private static final List<String> BOLD_FONTS = List.of(
            "C:\\Windows\\Fonts\\arialbd.ttf",
            "C:\\Windows\\Fonts\\segoeuib.ttf",
            "C:\\Windows\\Fonts\\tahomabd.ttf",
            "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
            "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
            "/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf",
            "/System/Library/Fonts/Supplemental/Arial Bold.ttf"
    );

    private final TranslationBatchTranslator translations;

    public byte[] translate(byte[] pdfBytes, String sourceLang, String targetLang) {
        try (PDDocument document = Loader.loadPDF(pdfBytes);
             ByteArrayOutputStream output = new ByteArrayOutputStream()) {
            List<TextBlock> blocks = collectBlocks(document);
            if (blocks.isEmpty()) {
                throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY,
                        "PDF không có văn bản có thể dịch. PDF scan cần OCR trước khi dịch.");
            }
            for (int pageIndex = 0; pageIndex < document.getNumberOfPages(); pageIndex++) {
                if (document.getPage(pageIndex).getRotation() != 0) {
                    throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY,
                            "PDF có trang xoay chưa được hỗ trợ giữ bố cục. Hãy xoay trang về chiều chuẩn rồi thử lại.");
                }
            }

            List<String> original = blocks.stream().map(TextBlock::text).toList();
            List<String> translated = translations.translateAll(original, sourceLang, targetLang);
            FontPair fonts = loadFonts(document);

            for (int pageIndex = 0; pageIndex < document.getNumberOfPages(); pageIndex++) {
                int currentPage = pageIndex;
                List<Integer> pageBlockIndexes = IntStream.range(0, blocks.size())
                        .filter(index -> blocks.get(index).pageIndex() == currentPage)
                        .boxed()
                        .sorted(Comparator.comparingDouble((Integer index) -> blocks.get(index).top()).reversed())
                        .toList();
                if (pageBlockIndexes.isEmpty()) {
                    continue;
                }
                PDPage page = document.getPage(pageIndex);
                try (PDPageContentStream stream = new PDPageContentStream(
                        document, page, PDPageContentStream.AppendMode.APPEND, true, true)) {
                    stream.setNonStrokingColor(Color.WHITE);
                    for (int blockIndex : pageBlockIndexes) {
                        TextBlock block = blocks.get(blockIndex);
                        stream.addRect(block.left() - RECT_PADDING, block.bottom() - RECT_PADDING,
                                block.width() + 2 * RECT_PADDING, block.height() + 2 * RECT_PADDING);
                        stream.fill();
                    }
                    stream.setNonStrokingColor(Color.BLACK);
                    for (int blockIndex : pageBlockIndexes) {
                        TextBlock block = blocks.get(blockIndex);
                        drawFittedText(stream, block, translated.get(blockIndex), fonts);
                    }
                }
            }

            document.save(output);
            return output.toByteArray();
        } catch (ApiException ex) {
            throw ex;
        } catch (IOException ex) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Không thể đọc hoặc ghi tệp PDF để dịch");
        }
    }

    private List<TextBlock> collectBlocks(PDDocument document) throws IOException {
        LineCollector collector = new LineCollector(document);
        collector.writeText(document, Writer.nullWriter());
        collector.finish();
        return collector.blocks;
    }

    private void drawFittedText(PDPageContentStream stream, TextBlock block, String rawText, FontPair fonts)
            throws IOException {
        PDFont font = block.bold() ? fonts.bold() : fonts.regular();
        String text = rawText == null ? "" : rawText.replaceAll("\\s+", " ").strip();
        if (text.isEmpty()) {
            return;
        }
        float fontSize = Math.min(block.fontSize(), 72f);
        List<String> lines;
        float leading;
        while (true) {
            lines = wrapText(text, font, fontSize, block.width());
            leading = fontSize * 1.18f;
            if (lines.size() * leading <= block.height() + 0.5f || fontSize <= MIN_FONT_SIZE) {
                break;
            }
            fontSize = Math.max(MIN_FONT_SIZE, fontSize - 0.5f);
        }

        float textHeight = leading * lines.size();
        float offsetY = Math.max(0f, (block.height() - textHeight) / 2f);
        float baseline = block.top() - offsetY - fontSize * 0.95f;
        for (String line : lines) {
            stream.beginText();
            stream.setFont(font, fontSize);
            stream.newLineAtOffset(block.left(), baseline);
            stream.showText(line);
            stream.endText();
            baseline -= leading;
        }
    }

    private FontPair loadFonts(PDDocument document) throws IOException {
        File regularFile = findExisting(REGULAR_FONTS);
        if (regularFile == null) {
            return new FontPair(
                    new PDType1Font(Standard14Fonts.FontName.HELVETICA),
                    new PDType1Font(Standard14Fonts.FontName.HELVETICA_BOLD)
            );
        }
        PDFont regular = PDType0Font.load(document, regularFile);
        File boldFile = findExisting(BOLD_FONTS);
        PDFont bold = boldFile == null ? regular : PDType0Font.load(document, boldFile);
        return new FontPair(regular, bold);
    }

    private File findExisting(List<String> candidates) {
        for (String candidate : candidates) {
            File file = new File(candidate);
            if (file.isFile() && file.canRead()) {
                return file;
            }
        }
        return null;
    }

    private List<String> wrapText(String text, PDFont font, float fontSize, float maxWidth) throws IOException {
        String safe = sanitizeForFont(text, font);
        List<String> lines = new ArrayList<>();
        StringBuilder line = new StringBuilder();
        for (String word : safe.split(" ")) {
            if (word.isEmpty()) {
                continue;
            }
            String candidate = line.isEmpty() ? word : line + " " + word;
            if (textWidth(candidate, font, fontSize) <= maxWidth) {
                line.setLength(0);
                line.append(candidate);
                continue;
            }
            if (!line.isEmpty()) {
                lines.add(line.toString());
                line.setLength(0);
            }
            if (textWidth(word, font, fontSize) <= maxWidth) {
                line.append(word);
            } else {
                StringBuilder part = new StringBuilder();
                for (int codePoint : word.codePoints().toArray()) {
                    String ch = new String(Character.toChars(codePoint));
                    if (textWidth(part + ch, font, fontSize) > maxWidth && !part.isEmpty()) {
                        lines.add(part.toString());
                        part.setLength(0);
                    }
                    part.append(ch);
                }
                line.append(part);
            }
        }
        if (!line.isEmpty()) {
            lines.add(line.toString());
        }
        return lines.isEmpty() ? List.of() : lines;
    }

    private String sanitizeForFont(String input, PDFont font) {
        StringBuilder result = new StringBuilder();
        for (int codePoint : input.codePoints().toArray()) {
            if (codePoint < 0x20) {
                result.append(' ');
                continue;
            }
            String ch = new String(Character.toChars(codePoint));
            try {
                font.getStringWidth(ch);
                result.append(ch);
            } catch (IllegalArgumentException | IOException ex) {
                result.append('?');
            }
        }
        return result.toString();
    }

    private float textWidth(String text, PDFont font, float fontSize) throws IOException {
        if (text.isEmpty()) {
            return 0f;
        }
        return font.getStringWidth(text) / 1000f * fontSize;
    }

    private record FontPair(PDFont regular, PDFont bold) {
    }

    private record TextBlock(int pageIndex, String text, float left, float right,
                             float top, float bottom, float fontSize, boolean bold) {
        float width() {
            return Math.max(1f, right - left);
        }

        float height() {
            return Math.max(1f, top - bottom);
        }
    }

    private static final class LineCollector extends PDFTextStripper {
        private final PDDocument document;
        private final List<Line> lines = new ArrayList<>();
        private final List<TextBlock> blocks = new ArrayList<>();
        private int pageIndex;
        private float pageHeight;

        private LineCollector(PDDocument document) throws IOException {
            this.document = document;
            setSortByPosition(true);
        }

        @Override
        protected void startPage(PDPage page) throws IOException {
            super.startPage(page);
            pageIndex = getCurrentPageNo() - 1;
            pageHeight = page.getCropBox().getHeight();
        }

        @Override
        protected void writeString(String lineText, List<TextPosition> positions) throws IOException {
            if (!positions.isEmpty() && Math.abs(positions.getFirst().getDir()) < 0.01f && !lineText.isBlank()) {
                float lineLeft = Float.MAX_VALUE;
                float lineRight = -Float.MAX_VALUE;
                float lineTop = -Float.MAX_VALUE;
                float lineBottom = Float.MAX_VALUE;
                float lineSize = 0f;
                int boldChars = 0;
                for (TextPosition position : positions) {
                    float size = position.getFontSizeInPt();
                    if (size <= 0) {
                        size = position.getHeightDir();
                    }
                    float x1 = position.getXDirAdj();
                    float x2 = x1 + position.getWidthDirAdj();
                    float baselinePdf = pageHeight - position.getYDirAdj();
                    lineLeft = Math.min(lineLeft, x1);
                    lineRight = Math.max(lineRight, x2);
                    lineTop = Math.max(lineTop, baselinePdf + size * 0.95f);
                    lineBottom = Math.min(lineBottom, baselinePdf - size * 0.25f);
                    lineSize = Math.max(lineSize, size);
                    String fontName = position.getFont().getName();
                    if (fontName != null && fontName.toLowerCase(Locale.ROOT).matches(".*(bold|black|heavy).*")) {
                        boldChars++;
                    }
                }
                lines.add(new Line(pageIndex, lineText.strip(), lineLeft, lineRight, lineTop, lineBottom,
                        Math.max(1f, lineSize), boldChars * 2 >= positions.size()));
            }
            super.writeString(lineText, positions);
        }

        private void finish() {
            BlockBuilder current = null;
            for (Line line : lines) {
                if (current == null || !current.canAppend(line)) {
                    if (current != null) {
                        blocks.add(current.build());
                    }
                    current = new BlockBuilder(line);
                } else {
                    current.append(line);
                }
            }
            if (current != null) {
                blocks.add(current.build());
            }
        }

        private record Line(int pageIndex, String text, float left, float right,
                            float top, float bottom, float fontSize, boolean bold) {
        }

        private static final class BlockBuilder {
            private final int pageIndex;
            private final StringBuilder text = new StringBuilder();
            private float left;
            private float right;
            private float top;
            private float bottom;
            private final float fontSize;
            private final boolean bold;

            private BlockBuilder(Line line) {
                pageIndex = line.pageIndex();
                text.append(line.text());
                left = line.left();
                right = line.right();
                top = line.top();
                bottom = line.bottom();
                fontSize = line.fontSize();
                bold = line.bold();
            }

            private boolean canAppend(Line line) {
                if (line.pageIndex() != pageIndex || line.bold() != bold) {
                    return false;
                }
                float size = Math.max(fontSize, line.fontSize());
                if (Math.abs(fontSize - line.fontSize()) > 1.5f) {
                    return false;
                }
                float verticalGap = bottom - line.top();
                if (verticalGap > Math.min(fontSize, line.fontSize()) * 0.9f + 0.75f) {
                    return false;
                }
                // Không gộp hai cột chữ nằm cạnh nhau trên cùng một dòng.
                return line.right() >= left - size * 2f && line.left() <= right + size * 2f;
            }

            private void append(Line line) {
                text.append(' ').append(line.text());
                left = Math.min(left, line.left());
                right = Math.max(right, line.right());
                top = Math.max(top, line.top());
                bottom = Math.min(bottom, line.bottom());
            }

            private TextBlock build() {
                return new TextBlock(pageIndex, text.toString(), left, right, top, bottom, fontSize, bold);
            }
        }
    }
}
