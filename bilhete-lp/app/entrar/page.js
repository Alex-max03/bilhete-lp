"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Entrar() {
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);
  const router = useRouter();

  async function entrar(e) {
    e.preventDefault();
    setErro("");
    setCarregando(true);
    try {
      const r = await fetch("/api/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ senha }),
      });
      if (r.ok) {
        router.replace("/painel");
        router.refresh();
      } else {
        setErro("Senha incorreta.");
      }
    } catch {
      setErro("Nao foi possivel entrar. Tente de novo.");
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div className="login-wrap">
      <form className="login-box" onSubmit={entrar}>
        <h1>Painel de bilhetes</h1>
        <label className="field-label" htmlFor="senha">
          Senha
        </label>
        <input
          id="senha"
          type="password"
          className="input"
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
          autoFocus
        />
        <button className="btn-gold" type="submit" disabled={carregando}>
          {carregando ? "Entrando..." : "Entrar"}
        </button>
        {erro ? <p className="erro">{erro}</p> : null}
      </form>
    </div>
  );
}
