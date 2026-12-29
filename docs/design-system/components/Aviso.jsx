/** Mensagem do que acabou de acontecer ou do que falta fazer. */
export default function Aviso({ children }) {
  return <div className="ct-aviso" role="status">{children}</div>;
}
