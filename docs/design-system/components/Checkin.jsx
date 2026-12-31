import { useRef, useState } from 'react';
import Botao from './Botao';
import CampoTexto from './CampoTexto';
import ResultadoCheckin from './ResultadoCheckin';

/** Campo de código e resposta. Limpa e volta o cursor ao campo, pronto para o próximo da fila. */
export default function Checkin({ resultado = null, onValidar }) {
  const [codigo, setCodigo] = useState('');
  const formulario = useRef(null);

  function enviar(e) {
    e.preventDefault();
    const limpo = codigo.trim().toUpperCase();
    if (!limpo) return;
    onValidar?.(limpo);
    setCodigo('');
    formulario.current.elements.codigo.focus();
  }

  return (
    <div className="ct-checkin">
      <form ref={formulario} onSubmit={enviar}>
        <CampoTexto
          rotulo="Código do ingresso"
          name="codigo"
          value={codigo}
          onChange={(e) => setCodigo(e.target.value)}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          required
        />
        <Botao type="submit" variante="escuro" tamanho="largo">Validar entrada</Botao>
      </form>
      <ResultadoCheckin resultado={resultado} />
    </div>
  );
}
