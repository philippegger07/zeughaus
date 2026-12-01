package ch.zeughaus.fehler;

public class NichtGefundenException extends RuntimeException {

    public NichtGefundenException(String was, Long id) {
        super(was + " mit ID " + id + " wurde nicht gefunden");
    }
}
