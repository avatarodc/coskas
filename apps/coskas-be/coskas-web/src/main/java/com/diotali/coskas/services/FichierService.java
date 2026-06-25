package com.diotali.coskas.services;

import com.diotali.coskas.core.exceptions.CoskasException;
import jakarta.annotation.PostConstruct;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Set;
import java.util.UUID;

@Service
@Slf4j
public class FichierService {

    private static final long MAX_SIZE_BYTES = 10 * 1024 * 1024; // 10 Mo
    private static final Set<String> TYPES_AUTORISES = Set.of(
            "image/jpeg", "image/png", "image/webp", "application/pdf"
    );

    @Value("${coskas.uploads.dir:./uploads}")
    private String uploadDir;

    private Path uploadPath;

    @PostConstruct
    public void init() {
        uploadPath = Paths.get(uploadDir).toAbsolutePath().normalize();
        try {
            Files.createDirectories(uploadPath);
        } catch (IOException e) {
            throw new RuntimeException("Impossible de créer le dossier d'uploads : " + uploadPath, e);
        }
        log.info("Dossier uploads : {}", uploadPath);
    }

    /**
     * Stocke le fichier sur le disque et retourne le nom unique généré.
     */
    public String stocker(MultipartFile fichier, String sousRepertoire) {
        valider(fichier);

        String extension = extraireExtension(fichier.getOriginalFilename());
        String nomUnique = UUID.randomUUID() + "." + extension;

        Path destination = uploadPath.resolve(sousRepertoire).normalize();
        try {
            Files.createDirectories(destination);
            Files.copy(fichier.getInputStream(),
                       destination.resolve(nomUnique),
                       StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException e) {
            throw new CoskasException("Erreur lors de la sauvegarde du fichier : " + e.getMessage());
        }

        return sousRepertoire + "/" + nomUnique;
    }

    /**
     * Charge un fichier depuis son chemin relatif et retourne une Resource téléchargeable.
     */
    public Resource charger(String cheminRelatif) {
        // Sécurité : empêcher toute tentative de path traversal
        Path fichier = uploadPath.resolve(cheminRelatif).normalize();
        if (!fichier.startsWith(uploadPath)) {
            throw new CoskasException("Accès au fichier refusé.");
        }

        try {
            Resource resource = new UrlResource(fichier.toUri());
            if (resource.exists() && resource.isReadable()) {
                return resource;
            }
            throw new CoskasException("Fichier introuvable ou illisible : " + cheminRelatif);
        } catch (MalformedURLException e) {
            throw new CoskasException("Chemin fichier invalide : " + cheminRelatif);
        }
    }

    /**
     * Supprime un fichier du disque (silencieux si inexistant).
     */
    public void supprimer(String cheminRelatif) {
        if (cheminRelatif == null || cheminRelatif.isBlank()) return;

        Path fichier = uploadPath.resolve(cheminRelatif).normalize();
        if (!fichier.startsWith(uploadPath)) return;

        try {
            Files.deleteIfExists(fichier);
        } catch (IOException e) {
            log.warn("Impossible de supprimer le fichier {} : {}", cheminRelatif, e.getMessage());
        }
    }

    private void valider(MultipartFile fichier) {
        if (fichier == null || fichier.isEmpty()) {
            throw new CoskasException("Fichier vide ou absent.");
        }
        if (fichier.getSize() > MAX_SIZE_BYTES) {
            throw new CoskasException("Fichier trop volumineux. Taille maximum : 10 Mo.");
        }
        String contentType = fichier.getContentType();
        if (contentType == null || !TYPES_AUTORISES.contains(contentType)) {
            throw new CoskasException(
                    "Type de fichier non autorisé. Types acceptés : JPEG, PNG, WebP, PDF.");
        }
    }

    private static final Set<String> EXTENSIONS_AUTORISEES = Set.of("pdf", "jpg", "jpeg", "png", "webp");

    private String extraireExtension(String nomFichier) {
        if (!StringUtils.hasText(nomFichier)) return "bin";
        int dot = nomFichier.lastIndexOf('.');
        String ext = (dot >= 0) ? nomFichier.substring(dot + 1).toLowerCase() : "bin";
        if (!EXTENSIONS_AUTORISEES.contains(ext)) {
            throw new CoskasException("Extension non autorisée. Fichiers acceptés : PDF, JPEG, PNG, WebP.");
        }
        return ext;
    }
}
