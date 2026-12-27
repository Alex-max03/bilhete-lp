import { NextResponse } from "next/server";
import { getBySlug, incr } from "../../../lib/store.js";

export const dynamic = "force-dynamic";

// Conta o toque no botao e redireciona para o link da casa de aposta.
export async function GET(req, { params }) {
  const bilhete = await getBySlug(params.slug);
  if (!bilhete) {
    return NextResponse.redirect(new URL("/", req.url));
  }
  const i = parseInt(req.nextUrl.searchParams.get("i") || "0", 10);
  const destino = (bilhete.links || [])[i] || (bilhete.links || [])[0];

  if (bilhete.status !== "encerrado") {
    await incr(params.slug, "clicks");
  }

  if (!destino) {
    return NextResponse.redirect(new URL(`/${params.slug}`, req.url));
  }
  return NextResponse.redirect(destino, 302);
}
