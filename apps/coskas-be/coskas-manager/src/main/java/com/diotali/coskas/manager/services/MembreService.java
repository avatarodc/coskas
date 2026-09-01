package com.diotali.coskas.manager.services;

import com.diotali.coskas.core.enums.StatutMembre;
import com.diotali.coskas.core.exceptions.CoskasException;
import com.diotali.coskas.core.exceptions.ExceptionCode;
import com.diotali.coskas.manager.dtos.MembreRequest;
import com.diotali.coskas.manager.entities.Membre;
import com.diotali.coskas.manager.repositories.MembreRepository;
import com.diotali.coskas.users.entities.CategorieMembre;
import com.diotali.coskas.users.entities.Section;
import com.diotali.coskas.users.repositories.CategorieMembreRepository;
import com.diotali.coskas.users.repositories.SectionRepository;
import com.diotali.coskas.core.utils.PhoneNumberUtil;
import com.diotali.coskas.users.services.ScopeService;
import com.diotali.coskas.users.services.UserService;
import com.diotali.coskas.users.utils.SecurityUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

@Service
@RequiredArgsConstructor
@Slf4j
public class MembreService {

    private final MembreRepository membreRepository;
    private final SectionRepository sectionRepository;
    private final CategorieMembreRepository categorieRepository;
    private final ScopeService scopeService;
    private final UserService userService;
    private final AuditService auditService;

    public Page<Membre> findAll(String search, StatutMembre statut, Long filterSectionId, Pageable pageable) {
        Set<Long> userScope = scopeService.resoudreSectionsAccessibles(SecurityUtils.getGestionSectionId());
        Set<Long> effectiveScope;

        if (filterSectionId != null) {
            // Résoudre la portée du filtre (section choisie + tous ses enfants)
            Set<Long> filterScope = scopeService.resoudreSectionsAccessibles(filterSectionId);
            if (userScope == null) {
                effectiveScope = filterScope;
            } else {
                effectiveScope = new HashSet<>(userScope);
                effectiveScope.retainAll(filterScope); // intersection : ce que le user peut voir ET ce qui est filtré
            }
        } else {
            effectiveScope = userScope;
        }

        boolean hasSearch = search != null && !search.isBlank();

        if (effectiveScope == null) {
            // portée nationale, pas de filtre section
            if (statut != null) {
                return hasSearch
                        ? membreRepository.findAllActiveByStatutWithSearch(statut, search, pageable)
                        : membreRepository.findAllActiveByStatut(statut, pageable);
            }
            return hasSearch
                    ? membreRepository.findAllActiveWithSearch(search, pageable)
                    : membreRepository.findAllActive(pageable);
        } else {
            if (effectiveScope.isEmpty()) return org.springframework.data.domain.Page.empty(pageable);
            if (statut != null) {
                return hasSearch
                        ? membreRepository.findAllActiveByStatutWithSearchInSections(statut, search, effectiveScope, pageable)
                        : membreRepository.findAllActiveByStatutInSections(statut, effectiveScope, pageable);
            }
            return hasSearch
                    ? membreRepository.findAllActiveWithSearchInSections(search, effectiveScope, pageable)
                    : membreRepository.findAllActiveInSections(effectiveScope, pageable);
        }
    }

    public Membre findById(Long id) {
        Membre membre = membreRepository.findById(id)
                .filter(m -> m.getDeletedAt() == null)
                .orElseThrow(() -> new CoskasException(ExceptionCode.MEMBRE_NOT_FOUND));
        verifierAccesSection(membre.getSection().getId());
        return membre;
    }

    @Transactional
    public Membre create(MembreRequest request) {
        verifierAccesSection(request.getSectionId());

        String telephone = PhoneNumberUtil.validateAndNormalize(request.getTelephone());
        request.setTelephone(telephone);

        if (membreRepository.existsByTelephoneAndDeletedAtIsNull(request.getTelephone())) {
            throw new CoskasException(ExceptionCode.MEMBRE_ALREADY_EXISTS);
        }
        Section section = sectionRepository.findById(request.getSectionId())
                .orElseThrow(() -> new CoskasException(ExceptionCode.SECTION_NOT_FOUND));
        CategorieMembre categorie = (request.getCategorieId() != null)
                ? categorieRepository.findById(request.getCategorieId())
                        .orElseThrow(() -> new CoskasException(ExceptionCode.CATEGORIE_NOT_FOUND))
                : null;

        Membre membre = Membre.builder()
                .nom(request.getNom())
                .prenom(request.getPrenom())
                .telephone(request.getTelephone())
                .email(request.getEmail())
                .adresse(request.getAdresse())
                .dateAdhesion(request.getDateAdhesion() != null ? request.getDateAdhesion() : LocalDate.now())
                .categorie(categorie)
                .section(section)
                .statut(request.getStatut())
                .build();

        Membre saved = membreRepository.save(membre);
        // Compte MEMBRE créé automatiquement — gestionSectionId = section du membre pour le scope ADMIN_SECTION/REGIONAL
        userService.createForMembre(saved.getTelephone(), saved.getEmail(), saved.getId(), section.getId());
        auditService.log("MEMBRE_CREE", "Membre", saved.getId(), "Téléphone: " + saved.getTelephone());
        return saved;
    }

    @Transactional
    public Membre update(Long id, MembreRequest request) {
        Membre membre = findById(id); // vérifie déjà le scope
        verifierAccesSection(request.getSectionId());

        Section section = sectionRepository.findById(request.getSectionId())
                .orElseThrow(() -> new CoskasException(ExceptionCode.SECTION_NOT_FOUND));
        CategorieMembre categorie = (request.getCategorieId() != null)
                ? categorieRepository.findById(request.getCategorieId())
                        .orElseThrow(() -> new CoskasException(ExceptionCode.CATEGORIE_NOT_FOUND))
                : null;

        membre.setNom(request.getNom());
        membre.setPrenom(request.getPrenom());
        membre.setEmail(request.getEmail());
        membre.setAdresse(request.getAdresse());
        membre.setSection(section);
        membre.setCategorie(categorie);
        membre.setStatut(request.getStatut());
        Membre saved = membreRepository.save(membre);
        auditService.log("MEMBRE_MODIFIE", "Membre", saved.getId(), "Téléphone: " + saved.getTelephone());
        return saved;
    }

    public byte[] genererTemplate() {
        try (XSSFWorkbook wb = new XSSFWorkbook()) {

            // ── Styles ──────────────────────────────────────────────
            CellStyle headerStyle = wb.createCellStyle();
            Font headerFont = wb.createFont();
            headerFont.setBold(true);
            headerFont.setColor(IndexedColors.WHITE.getIndex());
            headerStyle.setFont(headerFont);
            headerStyle.setFillForegroundColor(IndexedColors.DARK_TEAL.getIndex());
            headerStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
            headerStyle.setBorderBottom(BorderStyle.THIN);

            CellStyle exampleStyle = wb.createCellStyle();
            exampleStyle.setFillForegroundColor(IndexedColors.LIGHT_YELLOW.getIndex());
            exampleStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);

            CellStyle refHeaderStyle = wb.createCellStyle();
            Font refFont = wb.createFont();
            refFont.setBold(true);
            refHeaderStyle.setFont(refFont);
            refHeaderStyle.setFillForegroundColor(IndexedColors.GREY_25_PERCENT.getIndex());
            refHeaderStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);

            // ── Feuille 1 : Template import ──────────────────────────
            Sheet sheet1 = wb.createSheet("Import membres");
            String[] headers = { "Nom *", "Prénom *", "Téléphone *", "Email" };
            Row headerRow = sheet1.createRow(0);
            for (int i = 0; i < headers.length; i++) {
                Cell c = headerRow.createCell(i);
                c.setCellValue(headers[i]);
                c.setCellStyle(headerStyle);
                sheet1.setColumnWidth(i, 26 * 256);
            }
            Row example = sheet1.createRow(1);
            String[] sample = { "DIALLO", "Mamadou", "771234567", "m.diallo@email.com" };
            for (int i = 0; i < sample.length; i++) {
                Cell c = example.createCell(i);
                c.setCellValue(sample[i]);
                c.setCellStyle(exampleStyle);
            }

            java.io.ByteArrayOutputStream out = new java.io.ByteArrayOutputStream();
            wb.write(out);
            return out.toByteArray();
        } catch (IOException e) {
            throw new CoskasException("Erreur lors de la génération du template : " + e.getMessage());
        }
    }

    @Transactional
    public void softDelete(Long id) {
        Membre membre = findById(id); // vérifie le scope
        membre.setDeletedAt(LocalDateTime.now());
        membreRepository.save(membre);
        auditService.log("MEMBRE_SUPPRIME", "Membre", id, "Soft delete");
    }

    public Map<String, Object> importFromExcel(MultipartFile file, Long sectionId, Long categorieId) {
        if (sectionId == null) throw new CoskasException("La section est obligatoire pour l'import.");

        List<String> errors = new ArrayList<>();
        int importes = 0;

        try (Workbook workbook = new XSSFWorkbook(file.getInputStream())) {
            Sheet sheet = workbook.getSheetAt(0);
            for (int i = 1; i <= sheet.getLastRowNum(); i++) {
                Row row = sheet.getRow(i);
                if (row == null) continue;
                String nom = getCellValue(row, 0);
                if (nom.isBlank()) continue; // ignorer lignes vides
                try {
                    String telephone = PhoneNumberUtil.validateAndNormalize(getCellValue(row, 2));
                    if (membreRepository.existsByTelephoneAndDeletedAtIsNull(telephone)) {
                        errors.add("Ligne " + (i + 1) + " : téléphone " + telephone + " déjà existant.");
                        continue;
                    }
                    MembreRequest req = new MembreRequest();
                    req.setNom(nom);
                    req.setPrenom(getCellValue(row, 1));
                    req.setTelephone(telephone);
                    req.setEmail(getCellValue(row, 3));
                    req.setSectionId(sectionId);
                    req.setCategorieId(categorieId); // null si non renseigné
                    create(req);
                    importes++;
                } catch (CoskasException e) {
                    errors.add("Ligne " + (i + 1) + " : " + e.getMessage());
                } catch (Exception e) {
                    errors.add("Ligne " + (i + 1) + " : données invalides.");
                }
            }
        } catch (IOException e) {
            throw new CoskasException("Impossible de lire le fichier Excel : " + e.getMessage());
        }

        Map<String, Object> result = new HashMap<>();
        result.put("importes", importes);
        result.put("erreurs", errors);
        return result;
    }

    /** Vérifie que le user connecté a accès à cette section.
     *  SUPERVISEUR, ADMIN_SECTION, ADMIN_REGIONAL sans sectionId = accès refusé (pas d'écriture nationale). */
    private void verifierAccesSection(Long sectionId) {
        String role = SecurityUtils.getRole();
        Long userSectionId = SecurityUtils.getGestionSectionId();

        boolean roleRequiertSection = "SUPERVISEUR".equals(role)
                || "ADMIN_SECTION".equals(role)
                || "ADMIN_REGIONAL".equals(role);

        if (roleRequiertSection && userSectionId == null) {
            throw new CoskasException(ExceptionCode.FORBIDDEN);
        }

        Set<Long> accessibles = scopeService.resoudreSectionsAccessibles(userSectionId);
        if (accessibles != null && !accessibles.contains(sectionId)) {
            throw new CoskasException(ExceptionCode.FORBIDDEN);
        }
    }

    private String getCellValue(Row row, int col) {
        Cell cell = row.getCell(col);
        if (cell == null) return "";
        return switch (cell.getCellType()) {
            case STRING -> cell.getStringCellValue().trim();
            case NUMERIC -> String.valueOf((long) cell.getNumericCellValue());
            default -> "";
        };
    }
}
