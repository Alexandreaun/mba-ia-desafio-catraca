/** Busca da vitrine. Fica sobre a faixa tomate e filtra enquanto a pessoa digita. */
export default function CampoBusca({ valor, onMudar }) {
  return (
    <form className="ct-busca" role="search" onSubmit={(e) => e.preventDefault()}>
      <svg width={20} height={20} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
        <circle cx={9} cy={9} r={6} />
        <path d="M14 14l4 4" />
      </svg>
      <input
        type="search"
        name="busca"
        aria-label="Buscar evento ou local"
        placeholder="Buscar evento ou local"
        value={valor}
        onChange={(e) => onMudar(e.target.value)}
      />
    </form>
  );
}
