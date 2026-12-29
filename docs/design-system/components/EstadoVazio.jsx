/** Lista sem itens. `acao` é opcional. */
export default function EstadoVazio({ children, acao }) {
  return (
    <div className="ct-aviso ct-aviso--vazio">
      {acao ? <p style={{ marginBottom: 14 }}>{children}</p> : children}
      {acao}
    </div>
  );
}
