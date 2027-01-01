import { getSession } from "@/lib/session";
import BarraTopo from "./BarraTopo";

/** Server-side: reads the session cookie and renders the matching top bar. */
export default async function BarraTopoSessao() {
  return <BarraTopo usuario={await getSession()} />;
}
