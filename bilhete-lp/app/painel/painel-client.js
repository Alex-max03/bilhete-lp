"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import { useRouter } from "next/navigation";

const TIPOS = [
  { key: "bingo", label: "Bingo" },
  { key: "super-odd", label: "Super odd" },
  { key: "boa-do-dia", label: "Boa do dia" },
  { key: "normal", label: "Bilhete normal" },
];

function mesmaData(iso, ref) {
  const d = new Date(iso);
  return (
    d.getDate() === ref.getDate() &&
    d.getMonth() === ref.getMonth() &&
    d.getFullYear() === ref.getFullYear()
  );
}

function horaCurta(iso) {
  const d = new Date(iso);
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const hh = String(d.getHours()).padStart(2, "0");
  const mi = String(d.getMinutes()).padStart(2, "0");
  return `${dd}/${mm}, ${hh}:${mi}`;
}

export default function Painel({ casas }) {
  const router = useRouter();
  const [bilhetes, setBilhetes] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [toast, setToast] = useState("");

  const hoje = useMemo(() => new Date(), []);
  const dataExtenso = useMemo(
    () =>
      hoje.toLocaleDateString("pt-BR", {
        weekday: "long",
        day: "numeric",
        month: "long",
      }),
    [hoje]
  );

  const mostrar = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2200);
  }, []);

  const carregar = useCallback(async () => {
    const r = await fetch("/api/bilhetes", { cache: "no-store" });
    if (r.status === 401) {
      router.replace("/entrar");
      return;
    }
    const d = await r.json();
    setBilhetes(d.bilhetes || []);
    setCarregando(false);
  }, [router]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const doDia = bilhetes.filter((b) => mesmaData(b.createdAt, hoje));
  const historico = bilhetes.filter((b) => !mesmaData(b.createdAt, hoje));

  async function criar(tipo, dados) {
    const r = await fetch("/api/bilhetes", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ tipo, ...dados }),
    });
    if (r.ok) {
      await carregar();
      mostrar("Bilhete gerado");
    } else {
      mostrar("Erro ao gerar");
    }
  }

  async function salvar(id, dados) {
    const r = await fetch(`/api/bilhetes/${id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(dados),
    });
    if (r.ok) {
      await carregar();
      mostrar("Salvo");
    }
  }

  async function encerrar(id) {
    await salvar(id, { status: "encerrado" });
  }

  async function remover(id) {
    await fetch(`/api/bilhetes/${id}`, { method: "DELETE" });
    await carregar();
    mostrar("Removido");
  }

  async function limparTudo() {
    if (!doDia.length) return;
    if (!confirm("Remover todos os bilhetes de hoje?")) return;
    await fetch("/api/bilhetes", {
      method: "DELETE",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ids: doDia.map((b) => b.id) }),
    });
    await carregar();
    mostrar("Bilhetes de hoje removidos");
  }

  async function sair() {
    await fetch("/api/logout", { method: "POST" });
    router.replace("/entrar");
  }

  function copiar(slug) {
    const url = `${window.location.origin}/${slug}`;
    navigator.clipboard?.writeText(url);
    mostrar("Link copiado");
  }

  return (
    <div className="painel">
      <div className="painel-top">
        <div>
          <h1>Bilhetes do dia</h1>
          <p className="data">{dataExtenso}</p>
        </div>
        <div className="top-actions">
          <button className="btn-ghost" onClick={limparTudo}>
            Limpar tudo
          </button>
          <button className="btn-ghost" onClick={sair}>
            Sair
          </button>
        </div>
      </div>

      {carregando ? (
        <p className="data">Carregando...</p>
      ) : (
        TIPOS.map((t) => (
          <section className="secao" key={t.key}>
            <h2>{t.label}</h2>
            {doDia
              .filter((b) => b.tipo === t.key)
              .map((b) => (
                <BilheteCard
                  key={b.id}
                  bilhete={b}
                  casas={casas}
                  onCopiar={copiar}
                  onEncerrar={encerrar}
                  onRemover={remover}
                  onSalvar={salvar}
                />
              ))}
            <NovoBilhete casas={casas} onCriar={(dados) => criar(t.key, dados)} />
          </section>
        ))
      )}

      <details className="historico">
        <summary>Historico ({historico.length})</summary>
        {historico.map((b) => (
          <BilheteCard
            key={b.id}
            bilhete={b}
            casas={casas}
            historico
            onCopiar={copiar}
            onEncerrar={encerrar}
            onRemover={remover}
            onSalvar={salvar}
          />
        ))}
      </details>

      {toast ? <div className="toast">{toast}</div> : null}
    </div>
  );
}

function NovoBilhete({ casas, onCriar }) {
  const [titulo, setTitulo] = useState("");
  const [casa, setCasa] = useState(casas[0] || "");
  const [link1, setLink1] = useState("");
  const [link2, setLink2] = useState("");
  const [temSegundo, setTemSegundo] = useState(false);
  const [enviando, setEnviando] = useState(false);

  async function enviar() {
    const links = [link1.trim()];
    if (temSegundo && link2.trim()) links.push(link2.trim());
    if (!links[0]) {
      alert("Cole o link do bilhete.");
      return;
    }
    setEnviando(true);
    await onCriar({ titulo, casa, links });
    setTitulo("");
    setLink1("");
    setLink2("");
    setTemSegundo(false);
    setEnviando(false);
  }

  return (
    <div className="card">
      <div className="form-grid">
        <div>
          <label className="field-label">Titulo da pagina</label>
          <input
            className="input"
            placeholder="Pegue a sua entrada aqui"
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
          />
        </div>
        <div>
          <label className="field-label">Casa de aposta</label>
          <select
            className="input"
            value={casa}
            onChange={(e) => setCasa(e.target.value)}
          >
            {casas.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="field-label">Link do bilhete</label>
          <input
            className="input"
            placeholder="https://"
            value={link1}
            onChange={(e) => setLink1(e.target.value)}
          />
        </div>
        {temSegundo ? (
          <div>
            <label className="field-label">2º link</label>
            <input
              className="input"
              placeholder="https://"
              value={link2}
              onChange={(e) => setLink2(e.target.value)}
            />
          </div>
        ) : (
          <button className="link-add" onClick={() => setTemSegundo(true)}>
            + Adicionar 2º link
          </button>
        )}
        <button className="btn-gold" onClick={enviar} disabled={enviando}>
          {enviando ? "Gerando..." : "Gerar bilhete"}
        </button>
      </div>
    </div>
  );
}

function BilheteCard({
  bilhete,
  casas,
  historico,
  onCopiar,
  onEncerrar,
  onRemover,
  onSalvar,
}) {
  const [editando, setEditando] = useState(false);
  const [titulo, setTitulo] = useState(bilhete.titulo);
  const [casa, setCasa] = useState(bilhete.casa);
  const [link1, setLink1] = useState(bilhete.links?.[0] || "");
  const [link2, setLink2] = useState(bilhete.links?.[1] || "");

  const encerrado = bilhete.status === "encerrado";

  async function salvarEdicao() {
    const links = [link1.trim()];
    if (link2.trim()) links.push(link2.trim());
    await onSalvar(bilhete.id, { titulo, casa, links });
    setEditando(false);
  }

  if (editando) {
    return (
      <article className="card">
        <div className="form-grid">
          <div>
            <label className="field-label">Titulo da pagina</label>
            <input className="input" value={titulo} onChange={(e) => setTitulo(e.target.value)} />
          </div>
          <div>
            <label className="field-label">Casa de aposta</label>
            <select className="input" value={casa} onChange={(e) => setCasa(e.target.value)}>
              {casas.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="field-label">Link do bilhete</label>
            <input className="input" value={link1} onChange={(e) => setLink1(e.target.value)} />
          </div>
          <div>
            <label className="field-label">2º link (opcional)</label>
            <input className="input" value={link2} onChange={(e) => setLink2(e.target.value)} />
          </div>
          <div className="row-actions">
            <button className="btn-gold" style={{ marginTop: 0 }} onClick={salvarEdicao}>
              Salvar
            </button>
            <button className="pill" onClick={() => setEditando(false)}>
              Cancelar
            </button>
          </div>
        </div>
      </article>
    );
  }

  const nomeTipo =
    TIPOS.find((t) => t.key === bilhete.tipo)?.label || "Bilhete";

  return (
    <article className={"card" + (encerrado ? " encerrado" : "")}>
      <p className="bilhete-nome">
        {nomeTipo}, {bilhete.casa}
        {encerrado ? <span className="tag-encerrado">encerrado</span> : null}
      </p>
      <p className="bilhete-data">{horaCurta(bilhete.createdAt)}</p>
      <div className="stats">
        <p>
          {bilhete.opens || 0} abriram, {bilhete.clicks || 0} toques no botao
        </p>
        <p className="slug">
          {typeof window !== "undefined" ? window.location.host : ""}/{bilhete.slug}
        </p>
      </div>
      <div className="row-actions">
        <button className="pill" onClick={() => onCopiar(bilhete.slug)}>
          Copiar link
        </button>
        <a className="pill" href={`/${bilhete.slug}`} target="_blank" rel="noreferrer">
          Ver pagina
        </a>
        {!encerrado ? (
          <button className="pill" onClick={() => setEditando(true)}>
            Editar
          </button>
        ) : null}
        {!encerrado ? (
          <button className="pill" onClick={() => onEncerrar(bilhete.id)}>
            Encerrar
          </button>
        ) : null}
        <button className="pill pill-danger" onClick={() => onRemover(bilhete.id)}>
          {historico ? "Remover" : "Limpar"}
        </button>
      </div>
    </article>
  );
}
