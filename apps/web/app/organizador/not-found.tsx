import MensagemAcesso from "@/components/MensagemAcesso";

/** Same screen for a missing event and for another organizer's event (F03). */
export default function EventoNaoEncontrado() {
  return (
    <MensagemAcesso titulo="Evento não encontrado" acao="Ir para meus eventos" href="/organizador/eventos">
      Este endereço não leva a nenhum evento seu.
    </MensagemAcesso>
  );
}
