import EstadoVazio from "@/components/EstadoVazio";
import Titulo from "@/components/Titulo";

/** Showcase shell until F02 lists the published events. */
export default function Vitrine() {
  return (
    <>
      <section className="flex flex-col gap-7 bg-tomate px-pagina pt-10 pb-14 text-branco">
        <Titulo className="max-w-[560px] text-[clamp(30px,4vw,44px)] tracking-[-0.01em]">
          Shows de bar, workshops e meetups perto de você
        </Titulo>
      </section>
      <main className="flex flex-col gap-7 px-pagina pt-10 pb-18">
        <EstadoVazio>Nenhum evento à venda no momento.</EstadoVazio>
      </main>
    </>
  );
}
