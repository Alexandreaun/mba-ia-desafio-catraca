import Link from './Link';

/**
 * Botão. Com `href`, vira link com a mesma aparência.
 * variante: principal | escuro | contorno | perigo | claro | link
 * tamanho: normal | pequeno | largo
 */
export default function Botao({ variante = 'principal', tamanho = 'normal', href, type = 'button', className = '', ...resto }) {
  const classes = [
    'ct-botao',
    variante !== 'principal' && `ct-botao--${variante}`,
    tamanho !== 'normal' && `ct-botao--${tamanho}`,
    className,
  ].filter(Boolean).join(' ');

  return href ? <Link href={href} className={classes} {...resto} /> : <button type={type} className={classes} {...resto} />;
}
