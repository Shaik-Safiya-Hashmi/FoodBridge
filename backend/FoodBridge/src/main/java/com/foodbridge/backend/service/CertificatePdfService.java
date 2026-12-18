
package com.foodbridge.backend.service;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.time.format.DateTimeFormatter;

import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.common.PDRectangle;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.pdfbox.pdmodel.font.Standard14Fonts;
import org.springframework.stereotype.Service;

import com.foodbridge.backend.entity.Certificate;
@Service
public class CertificatePdfService {

    private final PDType1Font regular =
            new PDType1Font(Standard14Fonts.FontName.HELVETICA);

    private final PDType1Font bold =
            new PDType1Font(Standard14Fonts.FontName.HELVETICA_BOLD);

    public byte[] generate(Certificate certificate) throws IOException {

        try (PDDocument document = new PDDocument();
             ByteArrayOutputStream output = new ByteArrayOutputStream()) {

            PDPage page = new PDPage(new PDRectangle(842, 595));
            document.addPage(page);

            try (PDPageContentStream content =
                    new PDPageContentStream(document, page)) {

                // Gold certificate border
            	content.setStrokingColor(0.72f, 0.57f, 0.22f);
                content.setLineWidth(4);
                content.addRect(25, 25, 792, 545);
                content.stroke();

                content.setStrokingColor(0.72f, 0.57f, 0.22f);
                content.setLineWidth(1);
                content.addRect(35, 35, 772, 525);
                content.stroke();

                drawCentered(content, bold, 30,
                        "FOODBRIDGE", 510);

                drawCentered(content, bold, 25,
                        "CERTIFICATE OF APPRECIATION", 455);

                drawCentered(content, regular, 14,
                        "THIS CERTIFICATE IS PROUDLY PRESENTED TO", 405);

                String volunteerName =
                        certificate.getVolunteer().getName();

                drawCentered(content, bold, 32,
                        volunteerName, 350);

                String message;

                if ("INDIVIDUAL".equals(certificate.getCertificateType())) {
                    message = "For successfully completing a verified food delivery";
                } else {
                    message = "For achieving " +
                            certificate.getTotalDeliveries() +
                            " verified food deliveries";
                }

                drawCentered(content, regular, 15,
                        message, 290);

                drawCentered(content, bold, 18,
                        "Thank You for Making a Difference!", 240);

                drawCentered(content, regular, 12,
                        "Your kindness helps fight hunger and supports communities.",
                        205);

                drawCentered(content, regular, 11,
                        "Certificate ID: " +
                        certificate.getCertificateNumber(), 130);

                drawCentered(content, regular, 11,
                        "Issued on: " +
                        certificate.getIssuedAt().format(
                                DateTimeFormatter.ofPattern("dd-MM-yyyy")),
                        105);

                drawCentered(content, bold, 13,
                        "FOODBRIDGE VOLUNTEER RECOGNITION", 65);
            }

            document.save(output);
            return output.toByteArray();
        }
    }

    private void drawCentered(
            PDPageContentStream content,
            PDType1Font font,
            int fontSize,
            String text,
            float y) throws IOException {

        // Standard PDF fonts support basic Latin characters.
        String safeText = text.replaceAll("[^\\x20-\\x7E]", "?");

        float textWidth =
                font.getStringWidth(safeText) / 1000 * fontSize;

        float x = (842 - textWidth) / 2;

        content.beginText();
        content.setFont(font, fontSize);
        content.newLineAtOffset(x, y);
        content.showText(safeText);
        content.endText();
    }
}
