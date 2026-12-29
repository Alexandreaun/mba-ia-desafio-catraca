import { useState } from 'react';
import { lerPreco, validarEvento, vagasOcupadas } from '../utils/regras';
import Botao from './Botao';
import CampoTexto from './CampoTexto';
import PreviaEvento from './PreviaEvento';

const VAZIO = { nome: '', data: '', hora: '', local: '', lotacao: '', preco: '' };

function camposDe(evento) {
  if (!evento) return VAZIO;
  const [data, hora] = evento.inicio.split('T');
  return { nome: evento.nome, data, hora: hora.slice(0, 5), local: evento.local, lotacao: String(evento.lotacao), preco: String(evento.preco).replace('.', ',') };
}

/**
 * Cria ou edita um evento, com prévia ao lado.
 * Sem `evento`, cria. Com `evento`, edita e respeita as vagas ocupadas.
 * onSalvar recebe { nome, inicio, local, lotacao, preco }.
 * camposIniciais e errosIniciais servem para repor o que o servidor recusou.
 */
export default function FormularioEvento({ evento = null, camposIniciais, errosIniciais = {}, onSalvar, onDescartar }) {
  const [campos, setCampos] = useState(camposIniciais ?? camposDe(evento));
  const [erros, setErros] = useState(errosIniciais);
  const ocupadas = evento ? vagasOcupadas(evento) : 0;
  const temErro = Object.keys(erros).length > 0;

  function mudar(e) {
    const { name, value } = e.target;
    setCampos((c) => ({ ...c, [name]: value }));
    setErros(({ [name]: _, ...outros }) => outros);
  }

  function enviar(e) {
    e.preventDefault();
    const achados = validarEvento(campos, ocupadas);
    setErros(achados);
    if (Object.keys(achados).length) return;
    onSalvar?.({
      nome: campos.nome.trim(),
      inicio: `${campos.data}T${campos.hora}`,
      local: campos.local.trim(),
      lotacao: Number(campos.lotacao),
      preco: lerPreco(campos.preco),
    });
  }

  const campo = (name, rotulo, extra) => (
    <CampoTexto name={name} rotulo={rotulo} value={campos[name]} onChange={mudar} erro={erros[name]} required {...extra} />
  );

  return (
    <div className="pg-formulario">
      <form onSubmit={enviar} noValidate>
        {evento ? <h2>Editar evento</h2> : <h1 className="ct-titulo">Criar evento</h1>}
        {campo('nome', 'Nome')}
        {campo('data', 'Data de início', { type: 'date', dica: 'Precisa estar no futuro.' })}
        {campo('hora', 'Hora de início', { type: 'time' })}
        {campo('local', 'Local')}
        {campo('lotacao', 'Lotação', { type: 'number', min: ocupadas || 1, step: 1, dica: ocupadas ? `Mínimo de ${ocupadas}, as vagas já ocupadas.` : 'Número inteiro, no mínimo 1.' })}
        {campo('preco', 'Preço (R$)', { inputMode: 'decimal', dica: evento?.situacao === 'publicado' ? 'O novo preço vale só para as próximas compras.' : 'Maior que zero.' })}
        {temErro && <div className="pg-erro" role="alert">Corrija os campos marcados para salvar.</div>}
        <div className="pg-acoes">
          <Botao type="submit">{evento ? 'Salvar alterações' : 'Salvar rascunho'}</Botao>
          <Botao variante="contorno" onClick={onDescartar}>Descartar</Botao>
        </div>
      </form>
      <PreviaEvento
        evento={{
          id: evento?.id ?? 'novo',
          cartaz: evento?.cartaz,
          nome: campos.nome,
          local: campos.local,
          inicio: campos.data ? `${campos.data}T${campos.hora || '00:00'}` : '',
          preco: lerPreco(campos.preco),
        }}
      />
    </div>
  );
}
