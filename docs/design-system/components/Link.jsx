/**
 * Todos os links do site passam por aqui.
 * Com React Router: troque o <a> por <Link to={href} {...resto} />, de 'react-router-dom'.
 * Com Next.js: troque por <Link href={href} {...resto} />, de 'next/link'.
 */
export default function Link({ href, ...resto }) {
  return <a href={href} {...resto} />;
}
