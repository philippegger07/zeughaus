package ch.zeughaus.kunde;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;

/** Bewusst nur Vorname und E-Mail: Wir speichern so wenig Personendaten wie möglich (Risiko R8). */
@Entity
public class Kunde {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String vorname;
    private String email;

    protected Kunde() {
    }

    public Kunde(String vorname, String email) {
        this.vorname = vorname;
        this.email = email;
    }

    public Long getId() {
        return id;
    }

    public String getVorname() {
        return vorname;
    }

    public String getEmail() {
        return email;
    }
}
