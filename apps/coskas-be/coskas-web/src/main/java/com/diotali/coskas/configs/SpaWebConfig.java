package com.diotali.coskas.configs;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.core.io.ClassPathResource;
import org.springframework.core.io.Resource;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;
import org.springframework.web.servlet.resource.PathResourceResolver;
import org.springframework.context.annotation.Configuration;

import java.io.IOException;

/**
 * Sert les fichiers statiques Angular et redirige toutes les routes SPA vers index.html.
 * Sans ça, rafraîchir /paiements ou /membres renvoie une erreur 404 de Tomcat.
 */
@Configuration
public class SpaWebConfig implements WebMvcConfigurer {

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        registry.addResourceHandler("/**")
                .addResourceLocations("classpath:/public/")
                .resourceChain(true)
                .addResolver(new PathResourceResolver() {
                    @Override
                    protected Resource getResource(String resourcePath, Resource location) throws IOException {
                        Resource requested = location.createRelative(resourcePath);
                        // Fichier existant (JS, CSS, images, fonts…) → on le sert directement
                        if (requested.exists() && requested.isReadable()) {
                            return requested;
                        }
                        // Route Angular (ex: /paiements, /administration/sections) → index.html
                        return new ClassPathResource("/public/index.html");
                    }
                });
    }
}
