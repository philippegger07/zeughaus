interface Props {
  text: string;
  nochmal?: () => void;
}

export function Fehlermeldung({ text, nochmal }: Props) {
  return (
    <div className="fehler" role="alert">
      <p>{text}</p>
      {nochmal && (
        <button type="button" className="knopf knopf-sekundaer" onClick={nochmal}>
          Nochmals versuchen
        </button>
      )}
    </div>
  );
}
