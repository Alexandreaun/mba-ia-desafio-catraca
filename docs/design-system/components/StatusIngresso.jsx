const ROTULOS = {
  pending: 'Pendente',
  confirmed: 'Confirmado',
  declined: 'Recusado',
  cancelled: 'Cancelado',
  refunded: 'Estornado',
};

/** Recebe o valor da API e mostra o rótulo. */
export default function StatusIngresso({ status }) {
  return <span className={`ct-status ct-status--${status}`}>{ROTULOS[status]}</span>;
}
