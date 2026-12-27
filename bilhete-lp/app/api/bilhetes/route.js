import { NextResponse } from "next/server";
import { listBilhetes, createBilhete, deleteMany } from "../../../lib/store.js";

export const dynamic = "force-dynamic";

export async function GET() {
  const bilhetes = await listBilhetes();
  return NextResponse.json({ bilhetes });
}

export async function POST(req) {
  const body = await req.json().catch(() => ({}));
  const bilhete = await createBilhete({
    tipo: body.tipo,
    titulo: body.titulo,
    casa: body.casa,
    links: body.links,
  });
  return NextResponse.json({ bilhete }, { status: 201 });
}

// DELETE com { ids: [...] } apaga varios; sem corpo, nao faz nada.
export async function DELETE(req) {
  const body = await req.json().catch(() => ({}));
  if (Array.isArray(body.ids)) {
    await deleteMany(body.ids);
  }
  return NextResponse.json({ ok: true });
}
