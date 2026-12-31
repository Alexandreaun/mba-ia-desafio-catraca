import Botao from './Botao';
import Link from './Link';
import Logo from './Logo';

const ITENS = {
  visitante: [['Eventos', '/']],
  participante: [['Eventos', '/'], ['Meus ingressos', '/meus-ingressos']],
  organizador: [['Meus eventos', '/organizador/eventos'], ['Criar evento', '/organizador/eventos/novo'], ['Vitrine', '/']],
};

/**
 * Topo do site.
 * usuario: null para visitante, ou { nome, papel: 'participante' | 'organizador' }
 * atual: endereço do item marcado como página atual
 */
export default function BarraTopo({ usuario = null, atual, mostrarEntrar = true, onSair }) {
  const papel = usuario?.papel ?? 'visitante';
  const organizador = papel === 'organizador';

  return (
    <header className={`ct-topo${organizador ? ' ct-escuro' : ''}`}>
      <Logo href={organizador ? '/organizador/eventos' : '/'} fundoEscuro={organizador} />
      <nav aria-label="Principal">
        {ITENS[papel].map(([nome, href]) => (
          <Link key={href} href={href} aria-current={href === atual ? 'page' : undefined}>{nome}</Link>
        ))}
        {!usuario && mostrarEntrar && <Botao href="/entrar" variante="escuro">Entrar</Botao>}
        {usuario && (
          <>
            <span className="ct-conta"><b aria-hidden="true">{usuario.nome[0]}</b>{usuario.nome}</span>
            <Botao variante="sair" onClick={onSair}>Sair</Botao>
          </>
        )}
      </nav>
    </header>
  );
}
