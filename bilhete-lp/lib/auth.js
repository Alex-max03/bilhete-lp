// Autenticacao simples do painel: uma unica senha (igual ao original).
import { cookies } from "next/headers";

export const COOKIE = "bilhete_auth";

export function senhaCorreta(senha) {
  const esperada = process.env.PANEL_PASSWORD || "tips2027";
  return typeof senha === "string" && senha === esperada;
}

export function estaLogado() {
  return cookies().get(COOKIE)?.value === "1";
}
