import { useId } from 'react';

/** Campo com rótulo, dica e erro. O erro entra no lugar da dica. */
export default function CampoTexto({ rotulo, dica, erro, type = 'text', ...resto }) {
  const id = useId();
  const texto = erro || dica;

  return (
    <label className={`ct-campo${erro ? ' ct-campo--erro' : ''}`} htmlFor={id}>
      {rotulo}
      <input id={id} type={type} aria-invalid={erro ? true : undefined} aria-describedby={texto ? `${id}-texto` : undefined} {...resto} />
      {texto && <small id={`${id}-texto`}>{texto}</small>}
    </label>
  );
}
