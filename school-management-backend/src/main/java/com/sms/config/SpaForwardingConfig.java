package com.sms.config;

import org.springframework.core.io.ClassPathResource;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;
import org.springframework.web.servlet.resource.PathResourceResolver;

/**
 * Serves the bundled React single-page app from classpath:/static and forwards
 * unknown (non-API, non-file) paths to index.html so client-side routes like
 * /dashboard or /students/5 work on a hard refresh / deep link.
 */
@Component
public class SpaForwardingConfig implements WebMvcConfigurer {

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        registry.addResourceHandler("/**")
                .addResourceLocations("classpath:/static/")
                .resourceChain(true)
                .addResolver(new PathResourceResolver() {
                    @Override
                    protected Resource getResource(String resourcePath, Resource location) {
                        try {
                            Resource requested = location.createRelative(resourcePath);
                            if (requested.exists() && requested.isReadable()) {
                                return requested;   // real static file (assets, favicon, etc.)
                            }
                            if (resourcePath.startsWith("api/")) {
                                return null;        // let API requests fall through to controllers
                            }
                            // Any other path → hand back the SPA shell
                            return new ClassPathResource("/static/index.html");
                        } catch (Exception e) {
                            return null;
                        }
                    }
                });
    }
}
