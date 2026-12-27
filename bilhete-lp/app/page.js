import { redirect } from "next/navigation";
import { estaLogado } from "../lib/auth.js";

export default function Home() {
  redirect(estaLogado() ? "/painel" : "/entrar");
}
