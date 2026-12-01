package ch.zeughaus.kategorie;

import org.springframework.data.domain.Sort;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/kategorien")
public class KategorieController {

    private final KategorieRepository kategorieRepository;

    public KategorieController(KategorieRepository kategorieRepository) {
        this.kategorieRepository = kategorieRepository;
    }

    @GetMapping
    public List<KategorieAntwort> alle() {
        return kategorieRepository.findAll(Sort.by("id")).stream()
                .map(KategorieAntwort::von)
                .toList();
    }

    public record KategorieAntwort(Long id, String name, String beschreibung, int preisFranken, String preisEinheit) {

        static KategorieAntwort von(Kategorie kategorie) {
            return new KategorieAntwort(kategorie.getId(), kategorie.getName(), kategorie.getBeschreibung(),
                    kategorie.getPreisFranken(), kategorie.getPreisEinheit());
        }
    }
}
