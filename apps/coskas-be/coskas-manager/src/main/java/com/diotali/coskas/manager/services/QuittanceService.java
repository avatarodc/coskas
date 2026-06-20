package com.diotali.coskas.manager.services;

import com.diotali.coskas.core.exceptions.CoskasException;
import com.diotali.coskas.core.exceptions.ExceptionCode;
import com.diotali.coskas.manager.entities.Quittance;
import com.diotali.coskas.manager.repositories.QuittanceRepository;
import com.itextpdf.text.*;
import com.itextpdf.text.pdf.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.ByteArrayOutputStream;
import java.time.format.DateTimeFormatter;

@Service
@RequiredArgsConstructor
@Slf4j
public class QuittanceService {

    private final QuittanceRepository quittanceRepository;

    public Quittance findByReference(String reference) {
        return quittanceRepository.findByReference(reference)
                .orElseThrow(() -> new CoskasException(ExceptionCode.PAIEMENT_NOT_FOUND));
    }

    public Quittance findByPaiementId(Long paiementId) {
        return quittanceRepository.findByPaiementId(paiementId)
                .orElseThrow(() -> new CoskasException(ExceptionCode.PAIEMENT_NOT_FOUND));
    }

    @Transactional
    public byte[] genererPdf(String reference) {
        Quittance quittance = findByReference(reference);
        quittance.setPrintCount(quittance.getPrintCount() + 1);
        quittanceRepository.save(quittance);

        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Document doc = new Document(PageSize.A5);
            PdfWriter.getInstance(doc, out);
            doc.open();

            // En-tête
            Font titleFont = new Font(Font.FontFamily.HELVETICA, 16, Font.BOLD);
            Font headerFont = new Font(Font.FontFamily.HELVETICA, 11, Font.BOLD);
            Font normalFont = new Font(Font.FontFamily.HELVETICA, 10);
            Font smallFont = new Font(Font.FontFamily.HELVETICA, 8, Font.ITALIC);

            Paragraph title = new Paragraph("COSKAS", titleFont);
            title.setAlignment(Element.ALIGN_CENTER);
            doc.add(title);

            Paragraph sousTitre = new Paragraph("Comité d'Organisation au Service du Khalif Ababacar SY", smallFont);
            sousTitre.setAlignment(Element.ALIGN_CENTER);
            doc.add(sousTitre);

            doc.add(new Paragraph(" "));

            Paragraph quittanceTitre = new Paragraph("QUITTANCE DE PAIEMENT", headerFont);
            quittanceTitre.setAlignment(Element.ALIGN_CENTER);
            doc.add(quittanceTitre);

            doc.add(Chunk.NEWLINE);

            // Tableau des infos
            PdfPTable table = new PdfPTable(2);
            table.setWidthPercentage(100);
            table.setWidths(new float[]{40f, 60f});

            addTableRow(table, "Référence quittance", quittance.getReference(), headerFont, normalFont);
            addTableRow(table, "Membre",
                    quittance.getPaiement().getCotisation().getMembre().getPrenom() + " " +
                    quittance.getPaiement().getCotisation().getMembre().getNom(),
                    headerFont, normalFont);
            addTableRow(table, "Activité",
                    quittance.getPaiement().getCotisation().getActivite().getNom(),
                    headerFont, normalFont);
            addTableRow(table, "Montant payé",
                    String.format("%,.0f FCFA", quittance.getMontant()),
                    headerFont, normalFont);
            addTableRow(table, "Mode de paiement",
                    quittance.getPaiement().getMode().name().replace("_", " "),
                    headerFont, normalFont);

            if (quittance.getPaiement().getDatePaiement() != null) {
                addTableRow(table, "Date de paiement",
                        quittance.getPaiement().getDatePaiement()
                                .format(DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm")),
                        headerFont, normalFont);
            }

            doc.add(table);
            doc.add(Chunk.NEWLINE);

            // Statut cotisation
            String statutCot = quittance.getPaiement().getCotisation().getStatut().name();
            Paragraph statut = new Paragraph("Statut cotisation : " + statutCot, normalFont);
            statut.setAlignment(Element.ALIGN_CENTER);
            doc.add(statut);

            doc.add(Chunk.NEWLINE);

            // Pied de page
            Paragraph footer = new Paragraph("Document généré par le système COSKAS", smallFont);
            footer.setAlignment(Element.ALIGN_CENTER);
            doc.add(footer);

            doc.close();
            return out.toByteArray();

        } catch (Exception e) {
            log.error("Erreur génération PDF quittance {}", reference, e);
            throw new CoskasException("Erreur lors de la génération du PDF : " + e.getMessage());
        }
    }

    private void addTableRow(PdfPTable table, String label, String value, Font labelFont, Font valueFont) {
        PdfPCell labelCell = new PdfPCell(new Phrase(label, labelFont));
        labelCell.setBorder(Rectangle.BOTTOM);
        labelCell.setPadding(6);
        table.addCell(labelCell);

        PdfPCell valueCell = new PdfPCell(new Phrase(value != null ? value : "-", valueFont));
        valueCell.setBorder(Rectangle.BOTTOM);
        valueCell.setPadding(6);
        table.addCell(valueCell);
    }
}
