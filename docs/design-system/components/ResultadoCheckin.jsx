const ICONES = { espera: 'M8 26h36', liberada: 'M8 28l12 12 24-28', barrada: 'M11 11l30 30M41 11L11 41' };

/**
 * Resposta do último check-in (R10).
 * resultado: null, ou { mensagem, codigo }. A mensagem vem pronta do servidor.
 */
export default function ResultadoCheckin({ resultado = null }) {
  const tipo = !resultado ? 'espera' : resultado.mensagem === 'Entrada liberada' ? 'liberada' : 'barrada';

  return (
    <div aria-live="assertive" className={`ct-resultado${resultado ? ` ct-resultado--${tipo}` : ''}`}>
      <svg viewBox="0 0 52 52" fill="none" stroke="currentColor" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={ICONES[tipo]} />
      </svg>
      <div>
        <strong>{resultado ? resultado.mensagem : 'Pronto para validar'}</strong>
        {resultado ? resultado.codigo : 'O resultado aparece aqui.'}
      </div>
    </div>
  );
}
