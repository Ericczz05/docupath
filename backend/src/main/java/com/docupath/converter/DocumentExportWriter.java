package com.docupath.converter;

import com.docupath.common.ApiException;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.common.PDRectangle;
import org.apache.pdfbox.pdmodel.font.PDFont;
import org.apache.pdfbox.pdmodel.font.PDType0Font;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.pdfbox.pdmodel.font.Standard14Fonts;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.apache.poi.xwpf.usermodel.XWPFParagraph;
import org.apache.poi.xwpf.usermodel.XWPFRun;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.IOException;
import java.text.Normalizer;
import java.util.ArrayList;
import java.util.List;

@Component
public class DocumentExportWriter {

    private static final float MARGIN = 50f;
    private static final float TITLE_SIZE = 16f;
    private static final float SUBTITLE_SIZE = 10.5f;
    private static final float HEADING_SIZE = 12.5f;
    private static final float BODY_SIZE = 10.5f;
    private static final float LEADING_FACTOR = 1.45f;

    private static final List<String> REGULAR_FONT_CANDIDATES = List.of(
            "C:\\Windows\\Fonts\\arial.ttf",
            "C:\\Windows\\Fonts\\segoeui.ttf",
            "C:\\Windows\\Fonts\\tahoma.ttf",
            "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
            "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
            "/usr/share/fonts/truetype/noto/NotoSans-Regular.ttf",
            "/System/Library/Fonts/Supplemental/Arial.ttf"
    );

    private static final List<String> BOLD_FONT_CANDIDATES = List.of(
            "C:\\Windows\\Fonts\\arialbd.ttf",
            "C:\\Windows\\Fonts\\segoeuib.ttf",
            "C:\\Windows\\Fonts\\tahomabd.ttf",
            "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
            "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
            "/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf",
            "/System/Library/Fonts/Supplemental/Arial Bold.ttf"
    );

    public byte[] writeDocx(String title, String subtitle, List<ExportSection> sections) {
        try (XWPFDocument document = new XWPFDocument(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            if (title != null && !title.isBlank()) {
                XWPFParagraph titleP = document.createParagraph();
                titleP.setSpacingAfter(120);
                XWPFRun run = titleP.createRun();
                run.setBold(true);
                run.setFontSize(16);
                run.setText(title.trim());
            }

            if (subtitle != null && !subtitle.isBlank()) {
                XWPFParagraph subP = document.createParagraph();
                subP.setSpacingAfter(200);
                XWPFRun run = subP.createRun();
                run.setItalic(true);
                run.setFontSize(10);
                run.setColor("555555");
                run.setText(subtitle.trim());
            }

            for (ExportSection section : sections) {
                if (section.heading() != null && !section.heading().isBlank()) {
                    XWPFParagraph h = document.createParagraph();
                    h.setSpacingBefore(220);
                    h.setSpacingAfter(80);
                    XWPFRun run = h.createRun();
                    run.setBold(true);
                    run.setFontSize(12);
                    run.setText(section.heading().trim());
                }
                if (section.lines() != null) {
                    for (String line : section.lines()) {
                        XWPFParagraph p = document.createParagraph();
                        p.setSpacingAfter(80);
                        XWPFRun run = p.createRun();
                        run.setFontSize(11);
                        run.setText(line == null ? "" : line);
                    }
                }
            }

            document.write(out);
            return out.toByteArray();
        } catch (IOException ex) {
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Không thể tạo tệp DOCX");
        }
    }

    public byte[] writePdf(String title, String subtitle, List<ExportSection> sections) {
        try (PDDocument document = new PDDocument(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            FontPair fonts = loadFonts(document);
            PdfPageCursor cursor = new PdfPageCursor(document, fonts.unicode());

            if (title != null && !title.isBlank()) {
                cursor.writeParagraph(title.trim(), fonts.bold(), TITLE_SIZE, 8f);
            }
            if (subtitle != null && !subtitle.isBlank()) {
                cursor.writeParagraph(subtitle.trim(), fonts.regular(), SUBTITLE_SIZE, 12f);
            }

            for (ExportSection section : sections) {
                if (section.heading() != null && !section.heading().isBlank()) {
                    cursor.addVerticalSpace(6f);
                    cursor.writeParagraph(section.heading().trim(), fonts.bold(), HEADING_SIZE, 4f);
                }
                if (section.lines() != null) {
                    for (String line : section.lines()) {
                        if (line == null || line.isBlank()) {
                            cursor.addVerticalSpace(6f);
                        } else {
                            cursor.writeParagraph(line, fonts.regular(), BODY_SIZE, 4f);
                        }
                    }
                }
            }

            cursor.close();
            document.save(out);
            return out.toByteArray();
        } catch (IOException ex) {
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Không thể tạo tệp PDF");
        }
    }

    private FontPair loadFonts(PDDocument document) throws IOException {
        File regularFile = findExistingFile(REGULAR_FONT_CANDIDATES);
        if (regularFile != null) {
            PDFont regular = PDType0Font.load(document, regularFile);
            File boldFile = findExistingFile(BOLD_FONT_CANDIDATES);
            PDFont bold = boldFile != null ? PDType0Font.load(document, boldFile) : regular;
            return new FontPair(regular, bold, true);
        }
        // shortcut: minimal Linux images without system TTF fall back to ASCII Helvetica
        return new FontPair(
                new PDType1Font(Standard14Fonts.FontName.HELVETICA),
                new PDType1Font(Standard14Fonts.FontName.HELVETICA_BOLD),
                false
        );
    }

    private File findExistingFile(List<String> paths) {
        for (String path : paths) {
            File file = new File(path);
            if (file.isFile() && file.canRead()) {
                return file;
            }
        }
        return null;
    }

    private record FontPair(PDFont regular, PDFont bold, boolean unicode) {
    }

    private static final class PdfPageCursor {
        private final PDDocument document;
        private final boolean unicodeFont;
        private final float contentWidth;
        private PDPageContentStream stream;
        private float cursorY;

        private PdfPageCursor(PDDocument document, boolean unicodeFont) throws IOException {
            this.document = document;
            this.unicodeFont = unicodeFont;
            this.contentWidth = PDRectangle.A4.getWidth() - 2 * MARGIN;
            startNewPage();
        }

        private void startNewPage() throws IOException {
            if (stream != null) {
                stream.close();
            }
            PDPage page = new PDPage(PDRectangle.A4);
            document.addPage(page);
            stream = new PDPageContentStream(document, page);
            cursorY = PDRectangle.A4.getHeight() - MARGIN;
        }

        private void addVerticalSpace(float space) throws IOException {
            cursorY -= space;
            if (cursorY < MARGIN) {
                startNewPage();
            }
        }

        private void writeParagraph(String rawText, PDFont font, float fontSize, float afterSpace) throws IOException {
            float lineHeight = fontSize * LEADING_FACTOR;
            for (String hardLine : rawText.replace("\r\n", "\n").replace('\r', '\n').split("\n")) {
                String safeLine = sanitizeForFont(hardLine, font, unicodeFont);
                List<String> wrapped = wrapLine(safeLine, font, fontSize, contentWidth);
                for (String line : wrapped) {
                    if (cursorY - lineHeight < MARGIN) {
                        startNewPage();
                    }
                    stream.beginText();
                    stream.setFont(font, fontSize);
                    stream.newLineAtOffset(MARGIN, cursorY - fontSize);
                    stream.showText(line);
                    stream.endText();
                    cursorY -= lineHeight;
                }
            }
            cursorY -= afterSpace;
        }

        private void close() throws IOException {
            if (stream != null) {
                stream.close();
                stream = null;
            }
        }

        private static List<String> wrapLine(String text, PDFont font, float fontSize, float maxWidth) throws IOException {
            List<String> lines = new ArrayList<>();
            if (text.isEmpty()) {
                lines.add("");
                return lines;
            }
            String[] words = text.split("\\s+");
            StringBuilder current = new StringBuilder();
            for (String word : words) {
                String candidate = current.isEmpty() ? word : current + " " + word;
                if (textWidth(candidate, font, fontSize) <= maxWidth) {
                    current.setLength(0);
                    current.append(candidate);
                } else {
                    if (!current.isEmpty()) {
                        lines.add(current.toString());
                        current.setLength(0);
                    }
                    if (textWidth(word, font, fontSize) <= maxWidth) {
                        current.append(word);
                    } else {
                        // Break extra-long token (e.g., URL) by characters
                        for (int i = 0; i < word.length(); i++) {
                            char c = word.charAt(i);
                            if (textWidth(current.toString() + c, font, fontSize) > maxWidth && !current.isEmpty()) {
                                lines.add(current.toString());
                                current.setLength(0);
                            }
                            current.append(c);
                        }
                    }
                }
            }
            if (!current.isEmpty()) {
                lines.add(current.toString());
            }
            return lines;
        }

        private static float textWidth(String text, PDFont font, float fontSize) throws IOException {
            return font.getStringWidth(text) / 1000f * fontSize;
        }

        private static String sanitizeForFont(String input, PDFont font, boolean unicodeFont) {
            String normalized = input.replace('\t', ' ').replace("\u0000", "");
            if (!unicodeFont) {
                normalized = Normalizer.normalize(normalized, Normalizer.Form.NFD)
                        .replaceAll("\\p{InCombiningDiacriticalMarks}+", "")
                        .replace('đ', 'd')
                        .replace('Đ', 'D');
            }
            StringBuilder sb = new StringBuilder(normalized.length());
            for (int i = 0; i < normalized.length(); i++) {
                char c = normalized.charAt(i);
                if (c < 0x20) {
                    continue;
                }
                String ch = String.valueOf(c);
                try {
                    font.getStringWidth(ch);
                    sb.append(c);
                } catch (IllegalArgumentException | IOException ignored) {
                    sb.append(' ');
                }
            }
            return sb.toString();
        }
    }
}
