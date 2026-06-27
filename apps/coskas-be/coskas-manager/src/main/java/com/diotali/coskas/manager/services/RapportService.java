package com.diotali.coskas.manager.services;

import com.diotali.coskas.core.enums.StatutCotisation;
import com.diotali.coskas.core.exceptions.CoskasException;
import com.diotali.coskas.manager.entities.Activite;
import com.diotali.coskas.manager.entities.Cotisation;
import com.diotali.coskas.manager.entities.Depense;
import com.diotali.coskas.manager.repositories.ActiviteRepository;
import com.diotali.coskas.manager.repositories.CotisationRepository;
import com.diotali.coskas.manager.repositories.DepenseRepository;
import com.diotali.coskas.manager.repositories.MembreRepository;
import com.itextpdf.text.BaseColor;
import com.itextpdf.text.Chunk;
import com.itextpdf.text.Document;
import com.itextpdf.text.DocumentException;
import com.itextpdf.text.Element;
import com.itextpdf.text.Font;
import com.itextpdf.text.PageSize;
import com.itextpdf.text.Paragraph;
import com.itextpdf.text.Phrase;
import com.itextpdf.text.Rectangle;
import com.itextpdf.text.pdf.PdfPCell;
import com.itextpdf.text.pdf.PdfPTable;
import com.itextpdf.text.pdf.PdfWriter;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.ss.util.CellRangeAddress;
import org.apache.poi.xssf.usermodel.XSSFColor;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class RapportService {

    private final CotisationRepository cotisationRepository;
    private final MembreRepository membreRepository;
    private final ActiviteRepository activiteRepository;
    private final DepenseRepository depenseRepository;

    // ── Couleur COSKAS (vert) ─────────────────────────────────────────────────
    private static final BaseColor COSKAS_GREEN      = new BaseColor(0x00, 0x88, 0x2a);
    private static final BaseColor COSKAS_GREEN_LIGHT = new BaseColor(0xe8, 0xf5, 0xec);
    private static final BaseColor HEADER_BG         = new BaseColor(0x00, 0x88, 0x2a);

    // ── Utilitaires PDF ───────────────────────────────────────────────────────

    private Font titleFont()  { return new Font(Font.FontFamily.HELVETICA, 18, Font.BOLD,  COSKAS_GREEN); }
    private Font subtitleFont(){ return new Font(Font.FontFamily.HELVETICA, 10, Font.ITALIC, BaseColor.DARK_GRAY); }
    private Font sectionFont(){ return new Font(Font.FontFamily.HELVETICA, 12, Font.BOLD,  COSKAS_GREEN); }
    private Font headerFont() { return new Font(Font.FontFamily.HELVETICA, 9,  Font.BOLD,  BaseColor.WHITE); }
    private Font normalFont() { return new Font(Font.FontFamily.HELVETICA, 9,  Font.NORMAL); }
    private Font boldFont()   { return new Font(Font.FontFamily.HELVETICA, 9,  Font.BOLD); }
    private Font smallFont()  { return new Font(Font.FontFamily.HELVETICA, 7,  Font.ITALIC, BaseColor.DARK_GRAY); }

    /** Ajoute l'en-tête COSKAS standard en haut du document. */
    private void addPdfHeader(Document doc, String titreRapport) throws DocumentException {
        Paragraph title = new Paragraph("COSKAS", titleFont());
        title.setAlignment(Element.ALIGN_CENTER);
        doc.add(title);

        Paragraph sous = new Paragraph("Comité d'Organisation au Service du Khalif Ababacar SY", subtitleFont());
        sous.setAlignment(Element.ALIGN_CENTER);
        doc.add(sous);

        doc.add(new Paragraph(" "));

        Paragraph titreLine = new Paragraph(titreRapport, sectionFont());
        titreLine.setAlignment(Element.ALIGN_CENTER);
        doc.add(titreLine);

        Paragraph dateLine = new Paragraph(
                "Généré le " + LocalDate.now().format(DateTimeFormatter.ofPattern("dd/MM/yyyy")),
                smallFont()
        );
        dateLine.setAlignment(Element.ALIGN_CENTER);
        doc.add(dateLine);

        doc.add(Chunk.NEWLINE);
    }

    /** Ajoute un pied de page standard. */
    private void addPdfFooter(Document doc) throws DocumentException {
        doc.add(Chunk.NEWLINE);
        Paragraph footer = new Paragraph("Document généré par le système COSKAS", smallFont());
        footer.setAlignment(Element.ALIGN_CENTER);
        doc.add(footer);
    }

    /** Crée une cellule de tableau avec fond vert pour les en-têtes. */
    private PdfPCell headerCell(String text) {
        PdfPCell cell = new PdfPCell(new Phrase(text, headerFont()));
        cell.setBackgroundColor(HEADER_BG);
        cell.setPadding(5);
        cell.setHorizontalAlignment(Element.ALIGN_CENTER);
        cell.setBorder(Rectangle.NO_BORDER);
        return cell;
    }

    /** Crée une cellule de données normale. */
    private PdfPCell dataCell(String text, int align, boolean shaded) {
        PdfPCell cell = new PdfPCell(new Phrase(text != null ? text : "—", normalFont()));
        cell.setPadding(4);
        cell.setHorizontalAlignment(align);
        cell.setBorderColor(new BaseColor(0xe0, 0xe0, 0xe0));
        cell.setBorderWidth(0.5f);
        if (shaded) cell.setBackgroundColor(COSKAS_GREEN_LIGHT);
        return cell;
    }

    /** Cellule de résumé (stat). */
    private void addStatRow(PdfPTable table, String label, String value) {
        PdfPCell lbl = new PdfPCell(new Phrase(label, boldFont()));
        lbl.setPadding(5); lbl.setBorder(Rectangle.BOTTOM); lbl.setBorderColor(new BaseColor(0xe0, 0xe0, 0xe0));
        table.addCell(lbl);
        PdfPCell val = new PdfPCell(new Phrase(value, normalFont()));
        val.setPadding(5); val.setBorder(Rectangle.BOTTOM); val.setBorderColor(new BaseColor(0xe0, 0xe0, 0xe0));
        table.addCell(val);
    }

    // ── Utilitaires Excel ─────────────────────────────────────────────────────

    private CellStyle createHeaderStyle(Workbook wb) {
        CellStyle style = wb.createCellStyle();
        org.apache.poi.ss.usermodel.Font font = wb.createFont();
        font.setBold(true);
        font.setColor(IndexedColors.WHITE.getIndex());
        style.setFont(font);
        if (wb instanceof XSSFWorkbook xwb) {
            ((org.apache.poi.xssf.usermodel.XSSFCellStyle) style)
                    .setFillForegroundColor(new XSSFColor(new byte[]{(byte)0x00, (byte)0x88, (byte)0x2a}, null));
        } else {
            style.setFillForegroundColor(IndexedColors.DARK_TEAL.getIndex());
        }
        style.setFillPattern(FillPatternType.SOLID_FOREGROUND);
        style.setBorderBottom(BorderStyle.THIN);
        style.setAlignment(HorizontalAlignment.CENTER);
        return style;
    }

    private CellStyle createTitleStyle(Workbook wb) {
        CellStyle style = wb.createCellStyle();
        org.apache.poi.ss.usermodel.Font font = wb.createFont();
        font.setBold(true);
        font.setFontHeightInPoints((short)14);
        if (wb instanceof XSSFWorkbook) {
            ((org.apache.poi.xssf.usermodel.XSSFFont) font)
                    .setColor(new XSSFColor(new byte[]{(byte)0x00, (byte)0x88, (byte)0x2a}, null));
        } else {
            font.setColor(IndexedColors.DARK_TEAL.getIndex());
        }
        style.setFont(font);
        return style;
    }

    private CellStyle createShadedStyle(Workbook wb) {
        CellStyle style = wb.createCellStyle();
        style.setFillForegroundColor(IndexedColors.LIGHT_GREEN.getIndex());
        style.setFillPattern(FillPatternType.SOLID_FOREGROUND);
        return style;
    }

    private void setCellValue(Row row, int col, String val, CellStyle style) {
        Cell c = row.createCell(col);
        c.setCellValue(val != null ? val : "");
        if (style != null) c.setCellStyle(style);
    }

    private void setCellValue(Row row, int col, double val, CellStyle style) {
        Cell c = row.createCell(col);
        c.setCellValue(val);
        if (style != null) c.setCellStyle(style);
    }

    /** Ajoute une ligne titre + date dans la feuille Excel. */
    private void addExcelTitle(Sheet sheet, Workbook wb, String titre, int nbCols) {
        CellStyle ts = createTitleStyle(wb);
        Row r0 = sheet.createRow(0);
        Cell c0 = r0.createCell(0);
        c0.setCellValue("COSKAS — " + titre);
        c0.setCellStyle(ts);
        sheet.addMergedRegion(new CellRangeAddress(0, 0, 0, nbCols - 1));

        Row r1 = sheet.createRow(1);
        Cell c1 = r1.createCell(0);
        c1.setCellValue("Généré le " + LocalDate.now().format(DateTimeFormatter.ofPattern("dd/MM/yyyy")));
        sheet.addMergedRegion(new CellRangeAddress(1, 1, 0, nbCols - 1));
    }

    // ── Calculs métier ────────────────────────────────────────────────────────

    private double tauxRecouvrement(BigDecimal paye, BigDecimal du) {
        if (du == null || du.compareTo(BigDecimal.ZERO) == 0) return 0;
        return paye.divide(du, 4, RoundingMode.HALF_UP)
                   .multiply(BigDecimal.valueOf(100))
                   .doubleValue();
    }

    private String formaterMontant(BigDecimal v) {
        if (v == null) return "0 FCFA";
        return String.format("%,.0f FCFA", v.doubleValue());
    }

    private String statutLabel(StatutCotisation s) {
        return switch (s) {
            case PAYEE      -> "Payée";
            case PARTIELLE  -> "Partielle";
            case EN_ATTENTE -> "En attente";
            case EN_RETARD  -> "En retard";
            case DISPENSEE  -> "Dispensée";
        };
    }

    private static String categorieLabel(com.diotali.coskas.core.enums.CategorieDepense c) {
        if (c == null) return "—";
        return switch (c) {
            case LOCATION       -> "Location";
            case ACHAT_MATERIEL -> "Achat matériel";
            case RESTAURATION   -> "Restauration";
            case TRANSPORT      -> "Transport";
            case SERVICE        -> "Service";
            case COMMUNICATION  -> "Communication";
            case AUTRE          -> "Autre";
        };
    }

    private PdfPCell boldDataCell(String text, int align) {
        PdfPCell cell = new PdfPCell(new Phrase(text != null ? text : "—", boldFont()));
        cell.setPadding(4);
        cell.setHorizontalAlignment(align);
        cell.setBorderColor(new BaseColor(0xc0, 0xc0, 0xc0));
        cell.setBorderWidth(0.8f);
        return cell;
    }

    private PdfPCell sectionGroupCell(String text, int colspan) {
        PdfPCell cell = new PdfPCell(new Phrase(text, boldFont()));
        cell.setColspan(colspan);
        cell.setBackgroundColor(COSKAS_GREEN_LIGHT);
        cell.setPadding(5);
        cell.setBorder(Rectangle.NO_BORDER);
        return cell;
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 1. RAPPORT PAR ACTIVITÉ — PDF
    // ══════════════════════════════════════════════════════════════════════════

    public byte[] genererRapportActivitePdf(Long activiteId) {
        Activite activite = activiteRepository.findById(activiteId)
                .orElseThrow(() -> new CoskasException("Activité introuvable"));
        List<Cotisation> cotisations = cotisationRepository.findAllByActiviteId(activiteId);
        List<Depense>   depenses    = depenseRepository.findAllByActiviteIdOrderByDateDepenseDesc(activiteId);
        DateTimeFormatter fmt = DateTimeFormatter.ofPattern("dd/MM/yyyy");

        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Document doc = new Document(PageSize.A4.rotate());
            PdfWriter.getInstance(doc, out);
            doc.open();

            addPdfHeader(doc, "Rapport de cotisations — " + activite.getNom());

            // ── Fiche activité ────────────────────────────────────────────────
            PdfPTable ficheAct = new PdfPTable(4);
            ficheAct.setWidthPercentage(100);
            ficheAct.setSpacingAfter(12f);
            addStatRow(ficheAct, "Date de l'événement", activite.getDateEvenement() != null ? activite.getDateEvenement().format(fmt) : "—");
            addStatRow(ficheAct, "Type de cotisation", activite.getTypeCotisation() != null ? activite.getTypeCotisation().name() : "—");
            addStatRow(ficheAct, "Ciblage", activite.getCible() != null ? activite.getCible().name() : "TOUS");
            addStatRow(ficheAct, "Montant de base", activite.getMontantDefaut() != null ? formaterMontant(activite.getMontantDefaut()) : "—");
            doc.add(ficheAct);

            // ── Calculs ───────────────────────────────────────────────────────
            BigDecimal totalDu       = cotisations.stream().map(Cotisation::getMontantDu).reduce(BigDecimal.ZERO, BigDecimal::add);
            BigDecimal totalPaye     = cotisations.stream().map(c -> c.getMontantPaye() != null ? c.getMontantPaye() : BigDecimal.ZERO).reduce(BigDecimal.ZERO, BigDecimal::add);
            BigDecimal totalDepenses = depenses.stream().map(Depense::getMontant).reduce(BigDecimal.ZERO, BigDecimal::add);
            BigDecimal soldeNet      = totalPaye.subtract(totalDepenses);
            double taux = tauxRecouvrement(totalPaye, totalDu);

            // ── Bilan synthétique ─────────────────────────────────────────────
            PdfPTable stats = new PdfPTable(4);
            stats.setWidthPercentage(100);
            stats.setSpacingAfter(12f);
            addStatRow(stats, "Total dû",        formaterMontant(totalDu));
            addStatRow(stats, "Total collecté",  formaterMontant(totalPaye));
            addStatRow(stats, "Total dépenses",  formaterMontant(totalDepenses));
            addStatRow(stats, "Solde net",       formaterMontant(soldeNet));
            addStatRow(stats, "Restant à payer", formaterMontant(totalDu.subtract(totalPaye)));
            addStatRow(stats, "Recouvrement",    String.format("%.1f %%", taux));
            doc.add(stats);

            // ── Cotisations — groupées par section ────────────────────────────
            Paragraph cotTitle = new Paragraph("Détail des cotisations (" + cotisations.size() + ")", sectionFont());
            cotTitle.setSpacingAfter(5f);
            doc.add(cotTitle);

            // 6 cols : Membre | Téléphone | Montant dû | Montant payé | Restant | Statut
            PdfPTable table = new PdfPTable(new float[]{26f, 16f, 15f, 15f, 15f, 13f});
            table.setWidthPercentage(100);
            table.setSpacingAfter(16f);
            table.addCell(headerCell("Membre"));
            table.addCell(headerCell("Téléphone"));
            table.addCell(headerCell("Montant dû"));
            table.addCell(headerCell("Montant payé"));
            table.addCell(headerCell("Restant"));
            table.addCell(headerCell("Statut"));

            Map<String, List<Cotisation>> parSection = cotisations.stream()
                    .collect(Collectors.groupingBy(
                        c -> c.getMembre().getSection() != null ? c.getMembre().getSection().getNom() : "Sans section",
                        TreeMap::new, Collectors.toList()
                    ));

            for (Map.Entry<String, List<Cotisation>> entry : parSection.entrySet()) {
                String sectionNom = entry.getKey();
                List<Cotisation> secCots = entry.getValue();

                table.addCell(sectionGroupCell(sectionNom + "  (" + secCots.size() + " membres)", 6));

                boolean shaded = false;
                BigDecimal secDu = BigDecimal.ZERO, secPaye = BigDecimal.ZERO;
                for (Cotisation c : secCots) {
                    BigDecimal paye = c.getMontantPaye() != null ? c.getMontantPaye() : BigDecimal.ZERO;
                    secDu   = secDu.add(c.getMontantDu());
                    secPaye = secPaye.add(paye);
                    String tel = c.getMembre().getTelephone() != null ? c.getMembre().getTelephone() : "—";
                    table.addCell(dataCell(c.getMembre().getPrenom() + " " + c.getMembre().getNom(), Element.ALIGN_LEFT,   shaded));
                    table.addCell(dataCell(tel,                                                       Element.ALIGN_LEFT,   shaded));
                    table.addCell(dataCell(formaterMontant(c.getMontantDu()),                         Element.ALIGN_RIGHT,  shaded));
                    table.addCell(dataCell(formaterMontant(paye),                                     Element.ALIGN_RIGHT,  shaded));
                    table.addCell(dataCell(formaterMontant(c.getMontantRestant()),                    Element.ALIGN_RIGHT,  shaded));
                    table.addCell(dataCell(statutLabel(c.getStatut()),                                Element.ALIGN_CENTER, shaded));
                    shaded = !shaded;
                }
                // Sous-total section
                table.addCell(boldDataCell("Sous-total — " + sectionNom, Element.ALIGN_LEFT));
                table.addCell(boldDataCell("",                   Element.ALIGN_LEFT));
                table.addCell(boldDataCell(formaterMontant(secDu),                       Element.ALIGN_RIGHT));
                table.addCell(boldDataCell(formaterMontant(secPaye),                     Element.ALIGN_RIGHT));
                table.addCell(boldDataCell(formaterMontant(secDu.subtract(secPaye)),     Element.ALIGN_RIGHT));
                table.addCell(boldDataCell(String.format("%.0f %%", tauxRecouvrement(secPaye, secDu)), Element.ALIGN_CENTER));
            }
            doc.add(table);

            // ── Dépenses ──────────────────────────────────────────────────────
            Paragraph depTitle = new Paragraph("Dépenses (" + depenses.size() + ")", sectionFont());
            depTitle.setSpacingAfter(5f);
            doc.add(depTitle);

            if (depenses.isEmpty()) {
                doc.add(new Paragraph("Aucune dépense enregistrée pour cette activité.", normalFont()));
            } else {
                // 7 cols : Libellé | Catégorie | Date | Payé par | Montant | Remboursé | Notes
                PdfPTable depTable = new PdfPTable(new float[]{22f, 13f, 10f, 14f, 12f, 9f, 20f});
                depTable.setWidthPercentage(100);
                depTable.addCell(headerCell("Libellé"));
                depTable.addCell(headerCell("Catégorie"));
                depTable.addCell(headerCell("Date"));
                depTable.addCell(headerCell("Payé par"));
                depTable.addCell(headerCell("Montant"));
                depTable.addCell(headerCell("Remboursé"));
                depTable.addCell(headerCell("Notes"));

                boolean ds = false;
                for (Depense d : depenses) {
                    depTable.addCell(dataCell(d.getLibelle(),                                             Element.ALIGN_LEFT,   ds));
                    depTable.addCell(dataCell(categorieLabel(d.getCategorie()),                           Element.ALIGN_LEFT,   ds));
                    depTable.addCell(dataCell(d.getDateDepense() != null ? d.getDateDepense().format(fmt) : "—", Element.ALIGN_CENTER, ds));
                    depTable.addCell(dataCell(d.getPayePar() != null ? d.getPayePar() : "—",             Element.ALIGN_LEFT,   ds));
                    depTable.addCell(dataCell(formaterMontant(d.getMontant()),                            Element.ALIGN_RIGHT,  ds));
                    depTable.addCell(dataCell(d.isRembourse() ? "Oui" : "Non",                           Element.ALIGN_CENTER, ds));
                    depTable.addCell(dataCell(d.getNotes() != null ? d.getNotes() : "",                  Element.ALIGN_LEFT,   ds));
                    ds = !ds;
                }
                doc.add(depTable);
            }

            addPdfFooter(doc);
            doc.close();
            return out.toByteArray();

        } catch (Exception e) {
            log.error("Erreur génération PDF rapport activité {}", activiteId, e);
            throw new CoskasException("Erreur lors de la génération du rapport PDF : " + e.getMessage());
        }
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 2. RAPPORT PAR ACTIVITÉ — EXCEL
    // ══════════════════════════════════════════════════════════════════════════

    public byte[] genererRapportActiviteExcel(Long activiteId) {
        Activite activite = activiteRepository.findById(activiteId)
                .orElseThrow(() -> new CoskasException("Activité introuvable"));
        List<Cotisation> cotisations = cotisationRepository.findAllByActiviteId(activiteId);
        List<Depense>   depenses    = depenseRepository.findAllByActiviteIdOrderByDateDepenseDesc(activiteId);
        DateTimeFormatter fmt = DateTimeFormatter.ofPattern("dd/MM/yyyy");

        try (XSSFWorkbook wb = new XSSFWorkbook(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            CellStyle headerStyle = createHeaderStyle(wb);
            CellStyle shadedStyle = createShadedStyle(wb);
            CellStyle totStyle    = createHeaderStyle(wb);

            // Calculs globaux
            BigDecimal totalDu       = cotisations.stream().map(Cotisation::getMontantDu).reduce(BigDecimal.ZERO, BigDecimal::add);
            BigDecimal totalPaye     = cotisations.stream().map(c -> c.getMontantPaye() != null ? c.getMontantPaye() : BigDecimal.ZERO).reduce(BigDecimal.ZERO, BigDecimal::add);
            BigDecimal totalDepenses = depenses.stream().map(Depense::getMontant).reduce(BigDecimal.ZERO, BigDecimal::add);

            // ── Onglet 1 : Cotisations (groupées par section) ─────────────────
            Sheet sheet = wb.createSheet("Cotisations");

            // Lignes d'info activité (0-1 = titre, 2 = info, 3 = en-têtes)
            addExcelTitle(sheet, wb, "Rapport — " + activite.getNom(), 7);
            Row infoRow = sheet.createRow(2);
            setCellValue(infoRow, 0,
                "Date : " + (activite.getDateEvenement() != null ? activite.getDateEvenement().format(fmt) : "—")
                + "   |   Type cotisation : " + (activite.getTypeCotisation() != null ? activite.getTypeCotisation().name() : "—")
                + "   |   Ciblage : " + (activite.getCible() != null ? activite.getCible().name() : "TOUS"), null);
            sheet.addMergedRegion(new CellRangeAddress(2, 2, 0, 6));

            // En-têtes : 7 cols
            String[] headers = { "Membre", "Téléphone", "Montant dû (FCFA)", "Montant payé (FCFA)", "Restant (FCFA)", "Statut", "Section" };
            Row hr = sheet.createRow(3);
            int[] colWidths = { 28, 16, 20, 20, 18, 14, 22 };
            for (int i = 0; i < headers.length; i++) {
                setCellValue(hr, i, headers[i], headerStyle);
                sheet.setColumnWidth(i, colWidths[i] * 256);
            }

            Map<String, List<Cotisation>> parSection = cotisations.stream()
                    .collect(Collectors.groupingBy(
                        c -> c.getMembre().getSection() != null ? c.getMembre().getSection().getNom() : "Sans section",
                        TreeMap::new, Collectors.toList()
                    ));

            // Style pour sous-totaux de section
            CellStyle secTotStyle = wb.createCellStyle();
            org.apache.poi.ss.usermodel.Font secFont = wb.createFont();
            secFont.setBold(true);
            secTotStyle.setFont(secFont);
            secTotStyle.setFillForegroundColor(IndexedColors.LIGHT_GREEN.getIndex());
            secTotStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);

            int rowNum = 4;
            for (Map.Entry<String, List<Cotisation>> entry : parSection.entrySet()) {
                String sectionNom = entry.getKey();
                List<Cotisation> secCots = entry.getValue();

                // En-tête de section
                Row secHdr = sheet.createRow(rowNum++);
                setCellValue(secHdr, 0, "▶  " + sectionNom + " (" + secCots.size() + " membres)", secTotStyle);
                for (int i = 1; i < 7; i++) setCellValue(secHdr, i, "", secTotStyle);
                sheet.addMergedRegion(new CellRangeAddress(rowNum - 1, rowNum - 1, 0, 6));

                BigDecimal secDu = BigDecimal.ZERO, secPaye = BigDecimal.ZERO;
                for (Cotisation c : secCots) {
                    Row row = sheet.createRow(rowNum++);
                    CellStyle cs = (rowNum % 2 == 0) ? shadedStyle : null;
                    BigDecimal paye = c.getMontantPaye() != null ? c.getMontantPaye() : BigDecimal.ZERO;
                    secDu   = secDu.add(c.getMontantDu());
                    secPaye = secPaye.add(paye);
                    setCellValue(row, 0, c.getMembre().getPrenom() + " " + c.getMembre().getNom(), cs);
                    setCellValue(row, 1, c.getMembre().getTelephone() != null ? c.getMembre().getTelephone() : "—", cs);
                    setCellValue(row, 2, c.getMontantDu().doubleValue(), cs);
                    setCellValue(row, 3, paye.doubleValue(), cs);
                    setCellValue(row, 4, c.getMontantRestant().doubleValue(), cs);
                    setCellValue(row, 5, statutLabel(c.getStatut()), cs);
                    setCellValue(row, 6, sectionNom, cs);
                }

                // Sous-total section
                Row stRow = sheet.createRow(rowNum++);
                setCellValue(stRow, 0, "Sous-total — " + sectionNom, secTotStyle);
                setCellValue(stRow, 1, "", secTotStyle);
                setCellValue(stRow, 2, secDu.doubleValue(), secTotStyle);
                setCellValue(stRow, 3, secPaye.doubleValue(), secTotStyle);
                setCellValue(stRow, 4, secDu.subtract(secPaye).doubleValue(), secTotStyle);
                setCellValue(stRow, 5, String.format("%.0f %%", tauxRecouvrement(secPaye, secDu)), secTotStyle);
                setCellValue(stRow, 6, "", secTotStyle);
            }

            // Ligne TOTAL global
            Row totRow = sheet.createRow(rowNum);
            setCellValue(totRow, 0, "TOTAL GÉNÉRAL", totStyle);
            setCellValue(totRow, 1, "", totStyle);
            setCellValue(totRow, 2, totalDu.doubleValue(), totStyle);
            setCellValue(totRow, 3, totalPaye.doubleValue(), totStyle);
            setCellValue(totRow, 4, totalDu.subtract(totalPaye).doubleValue(), totStyle);
            setCellValue(totRow, 5, String.format("%.1f %%", tauxRecouvrement(totalPaye, totalDu)), totStyle);
            setCellValue(totRow, 6, "", totStyle);

            // ── Onglet 2 : Dépenses ───────────────────────────────────────────
            Sheet depSheet = wb.createSheet("Dépenses");
            addExcelTitle(depSheet, wb, "Dépenses — " + activite.getNom(), 7);

            String[] dh = { "Libellé", "Catégorie", "Date", "Payé par", "Montant (FCFA)", "Remboursé", "Notes" };
            Row dhr = depSheet.createRow(3);
            for (int i = 0; i < dh.length; i++) {
                setCellValue(dhr, i, dh[i], headerStyle);
                depSheet.setColumnWidth(i, 24 * 256);
            }

            int dr = 4;
            for (Depense d : depenses) {
                Row row = depSheet.createRow(dr++);
                CellStyle cs = (dr % 2 == 0) ? shadedStyle : null;
                setCellValue(row, 0, d.getLibelle(), cs);
                setCellValue(row, 1, categorieLabel(d.getCategorie()), cs);
                setCellValue(row, 2, d.getDateDepense() != null ? d.getDateDepense().format(fmt) : "—", cs);
                setCellValue(row, 3, d.getPayePar() != null ? d.getPayePar() : "—", cs);
                setCellValue(row, 4, d.getMontant().doubleValue(), cs);
                setCellValue(row, 5, d.isRembourse() ? "Oui" : "Non", cs);
                setCellValue(row, 6, d.getNotes() != null ? d.getNotes() : "", cs);
            }

            Row depTot = depSheet.createRow(dr);
            setCellValue(depTot, 0, "TOTAL DÉPENSES", totStyle);
            for (int i = 1; i < 7; i++) setCellValue(depTot, i, "", totStyle);
            setCellValue(depTot, 4, totalDepenses.doubleValue(), totStyle);

            // ── Onglet 3 : Bilan ──────────────────────────────────────────────
            Sheet bilanSheet = wb.createSheet("Bilan");
            addExcelTitle(bilanSheet, wb, "Bilan — " + activite.getNom(), 2);
            bilanSheet.setColumnWidth(0, 32 * 256);
            bilanSheet.setColumnWidth(1, 22 * 256);

            // Style pour la ligne "Solde net" (mis en valeur)
            CellStyle soldeStyle = wb.createCellStyle();
            org.apache.poi.ss.usermodel.Font soldeFont = wb.createFont();
            soldeFont.setBold(true);
            soldeFont.setFontHeightInPoints((short) 11);
            soldeStyle.setFont(soldeFont);
            ((org.apache.poi.xssf.usermodel.XSSFCellStyle) soldeStyle)
                    .setFillForegroundColor(new XSSFColor(new byte[]{(byte)0xe8, (byte)0xf5, (byte)0xec}, null));
            soldeStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);

            String[][] bilan = {
                { "Total collecté (FCFA)",   String.format("%.0f", totalPaye.doubleValue()) },
                { "Total dépenses (FCFA)",   String.format("%.0f", totalDepenses.doubleValue()) },
                { "Solde net (FCFA)",        String.format("%.0f", totalPaye.subtract(totalDepenses).doubleValue()) },
                { "Total dû (FCFA)",         String.format("%.0f", totalDu.doubleValue()) },
                { "Restant à payer (FCFA)",  String.format("%.0f", totalDu.subtract(totalPaye).doubleValue()) },
                { "Taux de recouvrement",    String.format("%.1f %%", tauxRecouvrement(totalPaye, totalDu)) },
            };
            int br = 3;
            for (int i = 0; i < bilan.length; i++) {
                Row row = bilanSheet.createRow(br++);
                // i == 2 correspond à "Solde net"
                CellStyle labelStyle = (i == 2) ? soldeStyle : null;
                setCellValue(row, 0, bilan[i][0], labelStyle);
                setCellValue(row, 1, bilan[i][1], labelStyle);
            }

            wb.write(out);
            return out.toByteArray();
        } catch (IOException e) {
            log.error("Erreur génération Excel rapport activité {}", activiteId, e);
            throw new CoskasException("Erreur lors de la génération du rapport Excel : " + e.getMessage());
        }
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 3. RAPPORT ANNUEL GLOBAL — PDF
    // ══════════════════════════════════════════════════════════════════════════

    public byte[] genererRapportAnnuelPdf(int annee) {
        List<Cotisation> cotisations = cotisationRepository.findAllByAnnee(annee);

        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Document doc = new Document(PageSize.A4);
            PdfWriter.getInstance(doc, out);
            doc.open();

            addPdfHeader(doc, "Rapport annuel global — " + annee);

            // Statistiques globales
            BigDecimal totalDu   = cotisations.stream().map(Cotisation::getMontantDu).reduce(BigDecimal.ZERO, BigDecimal::add);
            BigDecimal totalPaye = cotisations.stream().map(c -> c.getMontantPaye() != null ? c.getMontantPaye() : BigDecimal.ZERO).reduce(BigDecimal.ZERO, BigDecimal::add);
            long nbPayees   = cotisations.stream().filter(c -> c.getStatut() == StatutCotisation.PAYEE).count();
            long nbRetards  = cotisations.stream().filter(c -> c.getStatut() == StatutCotisation.EN_RETARD).count();
            double taux = tauxRecouvrement(totalPaye, totalDu);

            Paragraph statsTitle = new Paragraph("Statistiques globales", sectionFont());
            statsTitle.setSpacingAfter(5f);
            doc.add(statsTitle);

            PdfPTable stats = new PdfPTable(2);
            stats.setWidthPercentage(60);
            stats.setHorizontalAlignment(Element.ALIGN_LEFT);
            stats.setSpacingAfter(12f);
            addStatRow(stats, "Nombre de cotisations", String.valueOf(cotisations.size()));
            addStatRow(stats, "Cotisations payées",    String.valueOf(nbPayees));
            addStatRow(stats, "Cotisations en retard", String.valueOf(nbRetards));
            addStatRow(stats, "Total attendu",         formaterMontant(totalDu));
            addStatRow(stats, "Total collecté",        formaterMontant(totalPaye));
            addStatRow(stats, "Taux de recouvrement",  String.format("%.1f %%", taux));
            doc.add(stats);

            // Tableau par activité
            Map<Long, List<Cotisation>> parActivite = cotisations.stream()
                    .collect(Collectors.groupingBy(c -> c.getActivite().getId()));

            Paragraph actTitle = new Paragraph("Détail par activité", sectionFont());
            actTitle.setSpacingAfter(5f);
            doc.add(actTitle);

            PdfPTable table = new PdfPTable(new float[]{30f, 15f, 20f, 20f, 15f});
            table.setWidthPercentage(100);
            table.addCell(headerCell("Activité"));
            table.addCell(headerCell("Nb cotisations"));
            table.addCell(headerCell("Total dû"));
            table.addCell(headerCell("Total collecté"));
            table.addCell(headerCell("Taux"));

            boolean shaded = false;
            for (Map.Entry<Long, List<Cotisation>> entry : parActivite.entrySet()) {
                List<Cotisation> acCots = entry.getValue();
                Activite act = acCots.get(0).getActivite();
                BigDecimal aDu   = acCots.stream().map(Cotisation::getMontantDu).reduce(BigDecimal.ZERO, BigDecimal::add);
                BigDecimal aPaye = acCots.stream().map(c -> c.getMontantPaye() != null ? c.getMontantPaye() : BigDecimal.ZERO).reduce(BigDecimal.ZERO, BigDecimal::add);
                double aTaux = tauxRecouvrement(aPaye, aDu);
                table.addCell(dataCell(act.getNom(),              Element.ALIGN_LEFT,   shaded));
                table.addCell(dataCell(String.valueOf(acCots.size()), Element.ALIGN_CENTER, shaded));
                table.addCell(dataCell(formaterMontant(aDu),      Element.ALIGN_RIGHT,  shaded));
                table.addCell(dataCell(formaterMontant(aPaye),    Element.ALIGN_RIGHT,  shaded));
                table.addCell(dataCell(String.format("%.1f %%", aTaux), Element.ALIGN_CENTER, shaded));
                shaded = !shaded;
            }
            doc.add(table);

            addPdfFooter(doc);
            doc.close();
            return out.toByteArray();

        } catch (Exception e) {
            log.error("Erreur génération PDF rapport annuel {}", annee, e);
            throw new CoskasException("Erreur lors de la génération du rapport PDF : " + e.getMessage());
        }
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 4. RAPPORT ANNUEL GLOBAL — EXCEL
    // ══════════════════════════════════════════════════════════════════════════

    public byte[] genererRapportAnnuelExcel(int annee) {
        List<Cotisation> cotisations = cotisationRepository.findAllByAnnee(annee);

        try (XSSFWorkbook wb = new XSSFWorkbook(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {

            // Feuille 1 : résumé par activité
            Sheet sheetAct = wb.createSheet("Par activité");
            CellStyle headerStyle = createHeaderStyle(wb);
            CellStyle shadedStyle = createShadedStyle(wb);

            addExcelTitle(sheetAct, wb, "Rapport annuel " + annee, 5);

            String[] headers = { "Activité", "Nb cotisations", "Total dû (FCFA)", "Total collecté (FCFA)", "Taux (%)" };
            Row hr = sheetAct.createRow(3);
            for (int i = 0; i < headers.length; i++) {
                setCellValue(hr, i, headers[i], headerStyle);
                sheetAct.setColumnWidth(i, 25 * 256);
            }

            Map<Long, List<Cotisation>> parActivite = cotisations.stream()
                    .collect(Collectors.groupingBy(c -> c.getActivite().getId()));

            int rowNum = 4;
            for (List<Cotisation> acCots : parActivite.values()) {
                Row row = sheetAct.createRow(rowNum++);
                CellStyle cs = (rowNum % 2 == 0) ? shadedStyle : null;
                Activite act = acCots.get(0).getActivite();
                BigDecimal aDu   = acCots.stream().map(Cotisation::getMontantDu).reduce(BigDecimal.ZERO, BigDecimal::add);
                BigDecimal aPaye = acCots.stream().map(c -> c.getMontantPaye() != null ? c.getMontantPaye() : BigDecimal.ZERO).reduce(BigDecimal.ZERO, BigDecimal::add);
                setCellValue(row, 0, act.getNom(), cs);
                setCellValue(row, 1, acCots.size(), cs);
                setCellValue(row, 2, aDu.doubleValue(), cs);
                setCellValue(row, 3, aPaye.doubleValue(), cs);
                setCellValue(row, 4, tauxRecouvrement(aPaye, aDu), cs);
            }

            // Feuille 2 : toutes les cotisations
            Sheet sheetAll = wb.createSheet("Toutes cotisations");
            addExcelTitle(sheetAll, wb, "Cotisations " + annee, 6);

            String[] h2 = { "Membre", "Section", "Activité", "Montant dû (FCFA)", "Montant payé (FCFA)", "Statut" };
            Row hr2 = sheetAll.createRow(3);
            for (int i = 0; i < h2.length; i++) {
                setCellValue(hr2, i, h2[i], headerStyle);
                sheetAll.setColumnWidth(i, 22 * 256);
            }

            int row2 = 4;
            for (Cotisation c : cotisations) {
                Row row = sheetAll.createRow(row2++);
                CellStyle cs = (row2 % 2 == 0) ? shadedStyle : null;
                BigDecimal paye = c.getMontantPaye() != null ? c.getMontantPaye() : BigDecimal.ZERO;
                setCellValue(row, 0, c.getMembre().getPrenom() + " " + c.getMembre().getNom(), cs);
                setCellValue(row, 1, c.getMembre().getSection() != null ? c.getMembre().getSection().getNom() : "—", cs);
                setCellValue(row, 2, c.getActivite().getNom(), cs);
                setCellValue(row, 3, c.getMontantDu().doubleValue(), cs);
                setCellValue(row, 4, paye.doubleValue(), cs);
                setCellValue(row, 5, statutLabel(c.getStatut()), cs);
            }

            wb.write(out);
            return out.toByteArray();
        } catch (IOException e) {
            log.error("Erreur génération Excel rapport annuel {}", annee, e);
            throw new CoskasException("Erreur lors de la génération du rapport Excel : " + e.getMessage());
        }
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 5. LISTE MAUVAIS PAYEURS — PDF
    // ══════════════════════════════════════════════════════════════════════════

    public byte[] genererListeMauvaisPayeursPdf() {
        List<Cotisation> retards = cotisationRepository.findAllEnRetard();

        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Document doc = new Document(PageSize.A4.rotate());
            PdfWriter.getInstance(doc, out);
            doc.open();

            addPdfHeader(doc, "Liste des mauvais payeurs");

            Paragraph info = new Paragraph(
                    retards.size() + " membre(s) en retard de cotisation — Rapport au "
                    + LocalDate.now().format(DateTimeFormatter.ofPattern("dd/MM/yyyy")),
                    normalFont()
            );
            info.setSpacingAfter(8f);
            doc.add(info);

            if (retards.isEmpty()) {
                doc.add(new Paragraph("Aucun retard de cotisation enregistré.", normalFont()));
            } else {
                PdfPTable table = new PdfPTable(new float[]{22f, 18f, 18f, 15f, 15f, 12f});
                table.setWidthPercentage(100);
                table.addCell(headerCell("Membre"));
                table.addCell(headerCell("Section"));
                table.addCell(headerCell("Activité"));
                table.addCell(headerCell("Montant dû"));
                table.addCell(headerCell("Restant"));
                table.addCell(headerCell("Jours retard"));

                boolean shaded = false;
                LocalDate today = LocalDate.now();
                for (Cotisation c : retards) {
                    String membre  = c.getMembre().getPrenom() + " " + c.getMembre().getNom();
                    String section = c.getMembre().getSection() != null ? c.getMembre().getSection().getNom() : "—";
                    long jours = c.getDateEcheance() != null
                            ? java.time.temporal.ChronoUnit.DAYS.between(c.getDateEcheance(), today)
                            : 0;
                    table.addCell(dataCell(membre,                     Element.ALIGN_LEFT,   shaded));
                    table.addCell(dataCell(section,                    Element.ALIGN_LEFT,   shaded));
                    table.addCell(dataCell(c.getActivite().getNom(),   Element.ALIGN_LEFT,   shaded));
                    table.addCell(dataCell(formaterMontant(c.getMontantDu()),      Element.ALIGN_RIGHT, shaded));
                    table.addCell(dataCell(formaterMontant(c.getMontantRestant()), Element.ALIGN_RIGHT, shaded));
                    table.addCell(dataCell(jours + " j",               Element.ALIGN_CENTER, shaded));
                    shaded = !shaded;
                }
                doc.add(table);
            }

            addPdfFooter(doc);
            doc.close();
            return out.toByteArray();

        } catch (Exception e) {
            log.error("Erreur génération PDF mauvais payeurs", e);
            throw new CoskasException("Erreur lors de la génération du rapport PDF : " + e.getMessage());
        }
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 6. LISTE MAUVAIS PAYEURS — EXCEL
    // ══════════════════════════════════════════════════════════════════════════

    public byte[] genererListeMauvaisPayeursExcel() {
        List<Cotisation> retards = cotisationRepository.findAllEnRetard();

        try (XSSFWorkbook wb = new XSSFWorkbook(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Sheet sheet = wb.createSheet("Mauvais payeurs");
            CellStyle headerStyle = createHeaderStyle(wb);
            CellStyle shadedStyle = createShadedStyle(wb);

            addExcelTitle(sheet, wb, "Liste des mauvais payeurs", 6);

            String[] headers = { "Membre", "Section", "Activité", "Montant dû (FCFA)", "Restant (FCFA)", "Jours de retard" };
            Row hr = sheet.createRow(3);
            for (int i = 0; i < headers.length; i++) {
                setCellValue(hr, i, headers[i], headerStyle);
                sheet.setColumnWidth(i, 24 * 256);
            }

            LocalDate today = LocalDate.now();
            int rowNum = 4;
            for (Cotisation c : retards) {
                Row row = sheet.createRow(rowNum++);
                CellStyle cs = (rowNum % 2 == 0) ? shadedStyle : null;
                long jours = c.getDateEcheance() != null
                        ? java.time.temporal.ChronoUnit.DAYS.between(c.getDateEcheance(), today)
                        : 0;
                BigDecimal paye = c.getMontantPaye() != null ? c.getMontantPaye() : BigDecimal.ZERO;
                setCellValue(row, 0, c.getMembre().getPrenom() + " " + c.getMembre().getNom(), cs);
                setCellValue(row, 1, c.getMembre().getSection() != null ? c.getMembre().getSection().getNom() : "—", cs);
                setCellValue(row, 2, c.getActivite().getNom(), cs);
                setCellValue(row, 3, c.getMontantDu().doubleValue(), cs);
                setCellValue(row, 4, c.getMontantRestant().doubleValue(), cs);
                setCellValue(row, 5, (double) jours, cs);
            }

            wb.write(out);
            return out.toByteArray();
        } catch (IOException e) {
            log.error("Erreur génération Excel mauvais payeurs", e);
            throw new CoskasException("Erreur lors de la génération du rapport Excel : " + e.getMessage());
        }
    }
}
