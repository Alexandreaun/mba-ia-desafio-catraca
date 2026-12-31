import { useState } from 'react';
import Botao from './Botao';
import CampoTexto from './CampoTexto';

/**
 * Formulário de Entrar e de Criar conta.
 * criando: mostra também o nome.
 * erro: mensagem do servidor, como 'E-mail ou senha incorretos.'
 * onEnviar recebe { email, senha } ou { nome, email, senha }.
 */
export default function FormularioConta({ criando = false, erro = '', emailInicial = '', nomeInicial = '', enviando = false, onEnviar }) {
  const [campos, setCampos] = useState({ nome: nomeInicial, email: emailInicial, senha: '' });
  const [erroLocal, setErroLocal] = useState('');
  const mudar = (e) => setCampos({ ...campos, [e.target.name]: e.target.value });
  const mensagem = erroLocal || erro;

  function enviar(e) {
    e.preventDefault();
    const nome = campos.nome.trim();
    const email = campos.email.trim().toLowerCase();
    if ((criando && !nome) || !email || !campos.senha) return setErroLocal('Preencha todos os campos.');
    if (!/^\S+@\S+\.\S+$/.test(email)) return setErroLocal('Confira o e-mail.');
    setErroLocal('');
    onEnviar?.(criando ? { nome, email, senha: campos.senha } : { email, senha: campos.senha });
  }

  return (
    <form onSubmit={enviar} noValidate>
      {criando && <CampoTexto rotulo="Nome" name="nome" autoComplete="name" value={campos.nome} onChange={mudar} required />}
      <CampoTexto rotulo="E-mail" name="email" type="email" autoComplete="email" value={campos.email} onChange={mudar} required />
      <CampoTexto rotulo="Senha" name="senha" type="password" autoComplete={criando ? 'new-password' : 'current-password'} value={campos.senha} onChange={mudar} required />
      {mensagem && <div className="pg-erro" role="alert">{mensagem}</div>}
      <Botao type="submit" tamanho="largo" disabled={enviando}>{criando ? 'Criar conta' : 'Entrar'}</Botao>
    </form>
  );
}
