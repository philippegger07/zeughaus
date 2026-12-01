package ch.zeughaus.konfiguration;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * Frontend und Backend laufen bei verschiedenen Hostern (Vercel, Render).
 * Deshalb darf nur die eigene Frontend-Domain die API aufrufen (Risiko R3).
 */
@Configuration
public class CorsKonfiguration implements WebMvcConfigurer {

    private final String[] erlaubteUrspruenge;

    public CorsKonfiguration(@Value("${zeughaus.cors.erlaubte-urspruenge}") String[] erlaubteUrspruenge) {
        this.erlaubteUrspruenge = erlaubteUrspruenge;
    }

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
                .allowedOrigins(erlaubteUrspruenge)
                .allowedMethods("GET", "POST", "PUT", "DELETE");
    }
}
