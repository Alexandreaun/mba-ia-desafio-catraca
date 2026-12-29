import IlustracaoEntrada from './IlustracaoEntrada';

/** Ilustração de um lado, formulário do outro. */
export default function LayoutConta({ titulo, children }) {
  return (
    <main className="pg-conta">
      <div className="pg-conta__arte"><IlustracaoEntrada /></div>
      <div className="pg-conta__form">
        <h1 className="ct-titulo">{titulo}</h1>
        {children}
      </div>
    </main>
  );
}
