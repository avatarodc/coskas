package com.diotali.coskas.manager.builders;

import com.diotali.coskas.manager.entities.*;
import com.diotali.coskas.manager.responses.*;
import com.diotali.coskas.users.entities.CategorieMembre;
import com.diotali.coskas.users.entities.Section;
import com.diotali.coskas.users.entities.User;

public class CoskasBuilder {

    public static SectionDto buildSectionDto(Section s) {
        return SectionDto.builder()
                .id(s.getId())
                .code(s.getCode())
                .nom(s.getNom())
                .region(s.getRegion())
                .type(s.getType().name())
                .actif(s.isActif())
                .parentId(s.getParent() != null ? s.getParent().getId() : null)
                .parentCode(s.getParent() != null ? s.getParent().getCode() : null)
                .parentNom(s.getParent() != null ? s.getParent().getNom() : null)
                .build();
    }

    public static CategorieDto buildCategorieDto(CategorieMembre c) {
        return CategorieDto.builder()
                .id(c.getId())
                .code(c.getCode())
                .libelle(c.getLibelle())
                .description(c.getDescription())
                .ordreAffichage(c.getOrdreAffichage())
                .build();
    }

    public static TypeActiviteDto buildTypeActiviteDto(TypeActivite ta) {
        return TypeActiviteDto.builder()
                .id(ta.getId())
                .code(ta.getCode())
                .libelle(ta.getLibelle())
                .typeCotisationDefaut(ta.getTypeCotisationDefaut() != null ? ta.getTypeCotisationDefaut().name() : null)
                .montantDefaut(ta.getMontantDefaut())
                .actif(ta.isActif())
                .build();
    }

    public static MembreDto buildMembreDto(Membre m) {
        return MembreDto.builder()
                .id(m.getId())
                .nom(m.getNom())
                .prenom(m.getPrenom())
                .telephone(m.getTelephone())
                .email(m.getEmail())
                .adresse(m.getAdresse())
                .dateAdhesion(m.getDateAdhesion())
                .statut(m.getStatut() != null ? m.getStatut().name() : null)
                .sectionId(m.getSection() != null ? m.getSection().getId() : null)
                .sectionCode(m.getSection() != null ? m.getSection().getCode() : null)
                .sectionNom(m.getSection() != null ? m.getSection().getNom() : null)
                .sectionType(m.getSection() != null ? m.getSection().getType().name() : null)
                .categorieId(m.getCategorie() != null ? m.getCategorie().getId() : null)
                .categorieCode(m.getCategorie() != null ? m.getCategorie().getCode() : null)
                .categorieLibelle(m.getCategorie() != null ? m.getCategorie().getLibelle() : null)
                .build();
    }

    public static ActiviteDto buildActiviteDto(Activite a) {
        return ActiviteDto.builder()
                .id(a.getId())
                .nom(a.getNom())
                .description(a.getDescription())
                .dateEvenement(a.getDateEvenement())
                .typeCotisation(a.getTypeCotisation() != null ? a.getTypeCotisation().name() : null)
                .cible(a.getCible() != null ? a.getCible().name() : null)
                .cibleId(a.getCibleId())
                .montantDefaut(a.getMontantDefaut())
                .statut(a.getStatut() != null ? a.getStatut().name() : null)
                .createdAt(a.getCreatedAt())
                .typeActiviteId(a.getTypeActivite() != null ? a.getTypeActivite().getId() : null)
                .typeActiviteCode(a.getTypeActivite() != null ? a.getTypeActivite().getCode() : null)
                .typeActiviteLibelle(a.getTypeActivite() != null ? a.getTypeActivite().getLibelle() : null)
                .createdBySectionId(a.getCreatedBySectionId())
                .build();
    }

    public static CotisationDto buildCotisationDto(Cotisation c) {
        Membre m = c.getMembre();
        Activite a = c.getActivite();
        return CotisationDto.builder()
                .id(c.getId())
                .montantDu(c.getMontantDu())
                .montantPaye(c.getMontantPaye())
                .montantRestant(c.getMontantRestant())
                .montantAjuste(c.getMontantAjuste())
                .motifAjustement(c.getMotifAjustement())
                .dateEcheance(c.getDateEcheance())
                .statut(c.getStatut() != null ? c.getStatut().name() : null)
                .dispenseMotif(c.getDispenseMotif())
                .typeCotisation(a != null && a.getTypeCotisation() != null ? a.getTypeCotisation().name() : null)
                .membreId(m != null ? m.getId() : null)
                .membreNom(m != null ? m.getNom() : null)
                .membrePrenom(m != null ? m.getPrenom() : null)
                .membreTelephone(m != null ? m.getTelephone() : null)
                .membreSectionNom(m != null && m.getSection() != null ? m.getSection().getNom() : null)
                .activiteId(a != null ? a.getId() : null)
                .activiteNom(a != null ? a.getNom() : null)
                .build();
    }

    public static PaiementDto buildPaiementDto(Paiement p) {
        return buildPaiementDto(p, null, null);
    }

    public static PaiementDto buildPaiementDto(Paiement p, String collecteurEmail, String collecteurRole) {
        Cotisation c = p.getCotisation();
        Membre m = c != null ? c.getMembre() : null;
        Activite a = c != null ? c.getActivite() : null;
        return PaiementDto.builder()
                .id(p.getId())
                .reference(p.getReference())
                .montantPaye(p.getMontantPaye())
                .datePaiement(p.getDatePaiement())
                .mode(p.getMode() != null ? p.getMode().name() : null)
                .statut(p.getStatut() != null ? p.getStatut().name() : null)
                .referenceExterne(p.getReferenceExterne())
                .notes(p.getNotes())
                .cotisationId(c != null ? c.getId() : null)
                .membreId(m != null ? m.getId() : null)
                .membreNom(m != null ? m.getNom() : null)
                .membrePrenom(m != null ? m.getPrenom() : null)
                .activiteNom(a != null ? a.getNom() : null)
                .collecteurId(p.getCollecteurId())
                .collecteurEmail(collecteurEmail)
                .collecteurRole(collecteurRole)
                .build();
    }

    public static DepenseDto buildDepenseDto(Depense d) {
        return DepenseDto.builder()
                .id(d.getId())
                .libelle(d.getLibelle())
                .categorie(d.getCategorie() != null ? d.getCategorie().name() : null)
                .montant(d.getMontant())
                .dateDepense(d.getDateDepense())
                .payePar(d.getPayePar())
                .referenceJustificatif(d.getReferenceJustificatif())
                .justificatifNomOriginal(d.getJustificatifNomOriginal())
                .justificatifChemin(d.getJustificatifChemin())
                .justificatifTypeMime(d.getJustificatifTypeMime())
                .rembourse(d.isRembourse())
                .notes(d.getNotes())
                .saisiPar(d.getSaisiPar())
                .createdAt(d.getCreatedAt())
                .activiteId(d.getActivite() != null ? d.getActivite().getId() : null)
                .activiteNom(d.getActivite() != null ? d.getActivite().getNom() : null)
                .build();
    }

    public static UserDto buildUserDto(User u) {
        return UserDto.builder()
                .id(u.getId())
                .email(u.getEmail())
                .role(u.getRole() != null ? u.getRole().name() : null)
                .actif(u.isActif())
                .membreId(u.getMembreId())
                .gestionSectionId(u.getGestionSectionId())
                .createdAt(u.getCreatedAt())
                .build();
    }
}
