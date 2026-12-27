import { NextResponse } from "next/server";
import { senhaCorreta, COOKIE } from "../../../lib/auth.js";

export async function POST(req) {
  const { senha } = await req.json().catch(() => ({}));
  if (!senhaCorreta(senha)) {
    return NextResponse.json({ erro: "senha incorreta" }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE, "1", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30, // 30 dias
  });
  return res;
}
