import { redirect } from "next/navigation";
import { estaLogado } from "../../lib/auth.js";
import { CASAS } from "../../lib/casas.js";
import Painel from "./painel-client.js";

export const dynamic = "force-dynamic";

export default function PainelPage() {
  if (!estaLogado()) redirect("/entrar");
  return <Painel casas={CASAS} />;
}
