import { NextResponse } from "next/server";

// Protege o painel e a API de bilhetes: sem o cookie de login, manda para /entrar.
export function middleware(req) {
  const logado = req.cookies.get("bilhete_auth")?.value === "1";
  const { pathname } = req.nextUrl;

  const protegido =
    pathname.startsWith("/painel") ||
    (pathname.startsWith("/api/bilhetes"));

  if (protegido && !logado) {
    if (pathname.startsWith("/api/")) {
      return new NextResponse(JSON.stringify({ erro: "nao autorizado" }), {
        status: 401,
        headers: { "content-type": "application/json" },
      });
    }
    const url = req.nextUrl.clone();
    url.pathname = "/entrar";
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/painel/:path*", "/api/bilhetes/:path*"],
};
