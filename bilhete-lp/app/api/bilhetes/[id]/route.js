import { NextResponse } from "next/server";
import { updateBilhete, deleteBilhete } from "../../../../lib/store.js";

export const dynamic = "force-dynamic";

// Editar titulo / casa / links / status (encerrar)
export async function PATCH(req, { params }) {
  const body = await req.json().catch(() => ({}));
  const patch = {};
  if (typeof body.titulo === "string") patch.titulo = body.titulo;
  if (typeof body.casa === "string") patch.casa = body.casa;
  if (Array.isArray(body.links)) patch.links = body.links;
  if (body.status === "aberto" || body.status === "encerrado")
    patch.status = body.status;

  const bilhete = await updateBilhete(params.id, patch);
  if (!bilhete) return NextResponse.json({ erro: "nao encontrado" }, { status: 404 });
  return NextResponse.json({ bilhete });
}

export async function DELETE(_req, { params }) {
  await deleteBilhete(params.id);
  return NextResponse.json({ ok: true });
}
