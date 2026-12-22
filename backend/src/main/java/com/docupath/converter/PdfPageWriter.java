package com.docupath.converter;

import com.docupath.common.ApiException;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.rendering.PDFRenderer;
import org.apache.poi.openxml4j.exceptions.InvalidFormatException;
import org.apache.poi.util.Units;
import org.apache.poi.xwpf.usermodel.LineSpacingRule;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.openxmlformats.schemas.wordprocessingml.x2006.main.CTSectPr;
import org.openxmlformats.schemas.wordprocessingml.x2006.main.STPageOrientation;
import org.springframework.http.HttpStatus;
import org.w3c.dom.Element;

import javax.imageio.ImageIO;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.math.BigInteger;

final class PdfPageWriter {
    private PdfPageWriter() {}

    static byte[] convert(byte[] bytes) {
        try (var pdf = Loader.loadPDF(bytes);
             var word = new XWPFDocument();
             var output = new ByteArrayOutputStream()) {
            int pages = pdf.getNumberOfPages();
            if (pages == 0) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "PDF không có trang nào");
            }
            PDFRenderer renderer = new PDFRenderer(pdf);
            long totalBytes = 0;
            for (int i = 0; i < pages; i++) {
                PDPage page = pdf.getPage(i);
                var box = page.getCropBox();
                boolean rotated = page.getRotation() % 180 != 0;
                double width = rotated ? box.getHeight() : box.getWidth();
                double height = rotated ? box.getWidth() : box.getHeight();
                // Bound the raster and fit oversized sheets within Word's 22-inch limit.
                double longest = Math.max(width, height);
                float scale = (float) Math.min(3, 3200 / longest);
                if (Math.min(width, height) * scale < 2) {
                    throw new ApiException(HttpStatus.BAD_REQUEST, "Kích thước trang PDF không hợp lệ");
                }
                double fit = Math.min(1, 1584 / longest);
                width *= fit;
                height *= fit;
                var image = renderer.renderImage(i, scale);
                var png = new ByteArrayOutputStream();
                ImageIO.write(image, "png", png);
                image.flush();
                totalBytes += png.size();
                if (totalBytes > 128L * 1024 * 1024) {
                    throw new ApiException(HttpStatus.PAYLOAD_TOO_LARGE,
                            "Ảnh các trang quá lớn. Hãy chia nhỏ PDF hoặc chọn chế độ văn bản.");
                }

                var paragraph = word.createParagraph();
                paragraph.setSpacingBefore(0);
                paragraph.setSpacingAfter(0);
                paragraph.setSpacingBetween(1, LineSpacingRule.EXACT);
                var run = paragraph.createRun();
                run.setFontSize(1);
                run.addPicture(new ByteArrayInputStream(png.toByteArray()), XWPFDocument.PICTURE_TYPE_PNG,
                        "Trang " + (i + 1), Units.toEMU(width), Units.toEMU(height));
                anchorToPage((Element) run.getCTR().getDrawingArray(0).getDomNode());

                // Section properties apply to the preceding content, including the final paragraph.
                CTSectPr section = i == pages - 1 ? word.getDocument().getBody().addNewSectPr()
                        : paragraph.getCTP().getPPr().addNewSectPr();
                var size = section.addNewPgSz();
                size.setW(BigInteger.valueOf(Math.round(width * 20)));
                size.setH(BigInteger.valueOf(Math.round(height * 20)));
                size.setOrient(width > height ? STPageOrientation.LANDSCAPE : STPageOrientation.PORTRAIT);
                var margins = section.addNewPgMar();
                margins.setTop(BigInteger.ZERO);
                margins.setBottom(BigInteger.ZERO);
                margins.setLeft(BigInteger.ZERO);
                margins.setRight(BigInteger.ZERO);
                margins.setHeader(BigInteger.ZERO);
                margins.setFooter(BigInteger.ZERO);
                margins.setGutter(BigInteger.ZERO);
            }
            word.write(output);
            return output.toByteArray();
        } catch (IOException | InvalidFormatException ex) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Không thể xuất các trang PDF sang Word");
        }
    }

    // Inline pictures use a text baseline, which can clip the top of a full-page image.
    private static void anchorToPage(Element drawing) {
        Element inline = (Element) drawing.getFirstChild();
        var xml = drawing.getOwnerDocument();
        String ns = inline.getNamespaceURI();
        Element anchor = xml.createElementNS(ns, "wp:anchor");
        for (String name : new String[]{"distT", "distB", "distL", "distR", "simplePos", "relativeHeight", "locked"}) {
            anchor.setAttribute(name, "0");
        }
        anchor.setAttribute("behindDoc", "1");
        anchor.setAttribute("layoutInCell", "1");
        anchor.setAttribute("allowOverlap", "1");
        Element origin = xml.createElementNS(ns, "wp:simplePos");
        origin.setAttribute("x", "0");
        origin.setAttribute("y", "0");
        anchor.appendChild(origin);
        for (String axis : new String[]{"positionH", "positionV"}) {
            Element position = xml.createElementNS(ns, "wp:" + axis);
            position.setAttribute("relativeFrom", "page");
            Element offset = xml.createElementNS(ns, "wp:posOffset");
            offset.appendChild(xml.createTextNode("0"));
            position.appendChild(offset);
            anchor.appendChild(position);
        }
        while (inline.hasChildNodes()) {
            var child = inline.getFirstChild();
            if ("docPr".equals(child.getLocalName())) {
                anchor.appendChild(xml.createElementNS(ns, "wp:wrapNone"));
            }
            anchor.appendChild(child);
        }
        drawing.replaceChild(anchor, inline);
    }
}
