import Botao from './Botao';
import IlustracaoAcessoNegado from './IlustracaoAcessoNegado';

/** Página sem permissão ou inexistente, com um caminho de volta. */
export default function MensagemAcesso({ titulo, children, acao, href }) {
  return (
    <div className="ct-negado">
      <IlustracaoAcessoNegado />
      <div>
        <h1 className="ct-titulo">{titulo}</h1>
        <p>{children}</p>
        <Botao href={href} variante="escuro">{acao}</Botao>
      </div>
    </div>
  );
}
