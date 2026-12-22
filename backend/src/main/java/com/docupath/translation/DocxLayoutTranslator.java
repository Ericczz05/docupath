package com.docupath.translation;

import com.docupath.common.ApiException;
import lombok.RequiredArgsConstructor;
import org.apache.xmlbeans.XmlCursor;
import org.apache.xmlbeans.XmlObject;
import org.apache.xmlbeans.impl.xb.xmlschema.SpaceAttribute;
import org.openxmlformats.schemas.wordprocessingml.x2006.main.CTText;
import org.apache.poi.xwpf.usermodel.IBodyElement;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.apache.poi.xwpf.usermodel.XWPFFooter;
import org.apache.poi.xwpf.usermodel.XWPFHeader;
import org.apache.poi.xwpf.usermodel.XWPFParagraph;
import org.apache.poi.xwpf.usermodel.XWPFTable;
import org.apache.poi.xwpf.usermodel.XWPFTableCell;
import org.apache.poi.xwpf.usermodel.XWPFTableRow;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.ArrayList;
import java.util.List;

/**
 * Dịch nội dung DOCX ngay trong tài liệu gốc: chỉ thay chữ trong các thẻ w:t,
 * giữ nguyên đoạn, bảng, ảnh, style chữ, header/footer, lề và xuống trang.
 */
@Component
@RequiredArgsConstructor
public class DocxLayoutTranslator {

    private static final String WORD_NS = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";

    private final TranslationBatchTranslator translations;

    public byte[] translate(byte[] docxBytes, String sourceLang, String targetLang) {
        try (XWPFDocument document = new XWPFDocument(new ByteArrayInputStream(docxBytes));
             ByteArrayOutputStream output = new ByteArrayOutputStream()) {
            List<XWPFParagraph> paragraphs = new ArrayList<>();
            collectBody(document.getBodyElements(), paragraphs);
            for (XWPFHeader header : document.getHeaderList()) {
                collectBody(header.getBodyElements(), paragraphs);
            }
            for (XWPFFooter footer : document.getFooterList()) {
                collectBody(footer.getBodyElements(), paragraphs);
            }

            List<String> texts = paragraphs.stream().map(XWPFParagraph::getText).toList();
            if (texts.stream().noneMatch(DocxLayoutTranslator::hasLetter)) {
                throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY,
                        "Không tìm thấy văn bản có thể dịch trong tệp Word");
            }

            List<String> translated = translations.translateAll(texts, sourceLang, targetLang);
            for (int i = 0; i < paragraphs.size(); i++) {
                replaceParagraphText(paragraphs.get(i), translated.get(i));
            }
            document.write(output);
            return output.toByteArray();
        } catch (IOException ex) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Không thể đọc hoặc ghi tệp DOCX để dịch");
        }
    }

    private void collectBody(List<IBodyElement> elements, List<XWPFParagraph> paragraphs) {
        for (IBodyElement element : elements) {
            if (element instanceof XWPFParagraph paragraph) {
                paragraphs.add(paragraph);
            } else if (element instanceof XWPFTable table) {
                for (XWPFTableRow row : table.getRows()) {
                    for (XWPFTableCell cell : row.getTableCells()) {
                        collectBody(cell.getBodyElements(), paragraphs);
                    }
                }
            }
        }
    }

    private void replaceParagraphText(XWPFParagraph paragraph, String text) {
        if (text == null || text.isEmpty()) {
            return;
        }
        List<CTText> nodes = new ArrayList<>();
        try (XmlCursor cursor = paragraph.getCTP().newCursor()) {
            cursor.selectPath("declare namespace w='" + WORD_NS + "' .//w:t");
            while (cursor.toNextSelection()) {
                XmlObject object = cursor.getObject();
                if (object instanceof CTText textNode) {
                    nodes.add(textNode);
                }
            }
        }
        if (nodes.isEmpty()) {
            return;
        }
        CTText first = nodes.getFirst();
        first.setStringValue(text.replace('\t', ' ').replace('\r', ' ').replace('\n', ' '));
        first.setSpace(SpaceAttribute.Space.PRESERVE);
        for (int i = 1; i < nodes.size(); i++) {
            nodes.get(i).setStringValue("");
        }
    }

    private static boolean hasLetter(String text) {
        return text != null && text.codePoints().anyMatch(Character::isLetter);
    }
}
