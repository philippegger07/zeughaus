package ch.zeughaus.fehler;

public class KonfliktException extends RuntimeException {

    public KonfliktException(String nachricht) {
        super(nachricht);
    }
}
