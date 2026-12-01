package ch.zeughaus.fehler;

public class UngueltigeAnfrageException extends RuntimeException {

    public UngueltigeAnfrageException(String nachricht) {
        super(nachricht);
    }
}
