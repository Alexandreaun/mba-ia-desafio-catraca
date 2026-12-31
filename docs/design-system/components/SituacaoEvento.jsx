const ROTULOS = { rascunho: 'Rascunho', publicado: 'Publicado', cancelado: 'Cancelado' };

/** Situação do evento, só para o organizador. */
export default function SituacaoEvento({ situacao }) {
  return <span className={`ct-status ct-status--${situacao}`}>{ROTULOS[situacao]}</span>;
}
