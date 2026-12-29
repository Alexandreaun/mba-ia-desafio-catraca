/** Raiz de toda página. As classes ct e pg ligam os estilos. */
export default function Pagina({ children }) {
  return <div className="ct pg">{children}</div>;
}
