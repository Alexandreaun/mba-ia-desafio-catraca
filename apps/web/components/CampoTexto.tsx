import { useId, type InputHTMLAttributes } from "react";

type CampoTextoProps = InputHTMLAttributes<HTMLInputElement> & {
  rotulo: string;
  dica?: string;
  erro?: string;
};

/** Field with label, hint and error. The error replaces the hint. */
export default function CampoTexto({ rotulo, dica, erro, type = "text", ...resto }: CampoTextoProps) {
  const id = useId();
  const texto = erro || dica;
  const borda = erro ? "border-tomate-texto" : "border-contorno";

  return (
    <label className="flex flex-col gap-1.5 font-semibold" htmlFor={id}>
      {rotulo}
      <input
        id={id}
        type={type}
        aria-invalid={erro ? true : undefined}
        aria-describedby={texto ? `${id}-texto` : undefined}
        className={`h-(--altura-lg) w-full rounded-controle border-[1.5px] ${borda} bg-branco px-3.5 font-normal text-tinta`}
        {...resto}
      />
      {texto && <small id={`${id}-texto`} className={erro ? "text-[15px] font-bold text-tomate-texto" : "text-[15px] font-normal text-texto-2"}>{texto}</small>}
    </label>
  );
}
