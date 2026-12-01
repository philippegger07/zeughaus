package ch.zeughaus.reservation;

public enum Abholfenster {

    DONNERSTAG_16_20("Donnerstag, 16–20 Uhr"),
    FREITAG_12_20("Freitag, 12–20 Uhr");

    private final String bezeichnung;

    Abholfenster(String bezeichnung) {
        this.bezeichnung = bezeichnung;
    }

    public String getBezeichnung() {
        return bezeichnung;
    }
}
