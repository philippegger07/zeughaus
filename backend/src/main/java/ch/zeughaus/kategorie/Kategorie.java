package ch.zeughaus.kategorie;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;

@Entity
public class Kategorie {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    private String beschreibung;
    private int preisFranken;
    private String preisEinheit;

    protected Kategorie() {
    }

    public Kategorie(String name, String beschreibung, int preisFranken, String preisEinheit) {
        this.name = name;
        this.beschreibung = beschreibung;
        this.preisFranken = preisFranken;
        this.preisEinheit = preisEinheit;
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getBeschreibung() {
        return beschreibung;
    }

    public int getPreisFranken() {
        return preisFranken;
    }

    public String getPreisEinheit() {
        return preisEinheit;
    }
}
