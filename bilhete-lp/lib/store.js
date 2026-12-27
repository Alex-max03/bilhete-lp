// Camada de armazenamento dos bilhetes.
//
// - Se existir Vercel KV (variaveis KV_REST_API_URL / KV_REST_API_TOKEN),
//   usa o KV (persistente, igual ao projeto original na Vercel).
// - Senao, cai para um armazenamento em memoria, bom apenas para rodar
//   localmente em teste (os dados somem quando o servidor reinicia).
//
// Modelo de um bilhete:
// {
//   id, slug, tipo, titulo, casa, links: [url, url?],
//   status: "aberto" | "encerrado",
//   createdAt (ISO), opens, clicks
// }

import { gerarId, gerarSlug } from "./slug.js";

const HASH = "bilhetes"; // id -> JSON do bilhete
const SLUGS = "slugs"; // slug -> id

let kv = null;
let kvReady = false;

// Aceita tanto as variaveis do Upstash (UPSTASH_REDIS_REST_*) quanto as
// antigas do Vercel KV (KV_REST_API_*). A integracao Redis da Vercel
// preenche uma delas sozinha.
function credsRedis() {
  const url =
    process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  return url && token ? { url, token } : null;
}

async function getKv() {
  if (kvReady) return kv;
  kvReady = true;
  const creds = credsRedis();
  if (creds) {
    try {
      const { Redis } = await import("@upstash/redis");
      kv = new Redis(creds);
    } catch (e) {
      kv = null;
    }
  }
  return kv;
}

// ---- Fallback em memoria -------------------------------------------------
const mem = globalThis.__bilhetesMem || (globalThis.__bilhetesMem = { byId: {}, bySlug: {} });

// ---- Operacoes -----------------------------------------------------------

export async function listBilhetes() {
  const client = await getKv();
  let arr = [];
  if (client) {
    const all = await client.hgetall(HASH);
    arr = all ? Object.values(all).map((v) => (typeof v === "string" ? JSON.parse(v) : v)) : [];
  } else {
    arr = Object.values(mem.byId);
  }
  arr.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  return arr;
}

export async function getBySlug(slug) {
  const client = await getKv();
  if (client) {
    const id = await client.hget(SLUGS, slug);
    if (!id) return null;
    const raw = await client.hget(HASH, id);
    if (!raw) return null;
    return typeof raw === "string" ? JSON.parse(raw) : raw;
  }
  const id = mem.bySlug[slug];
  return id ? mem.byId[id] || null : null;
}

export async function getById(id) {
  const client = await getKv();
  if (client) {
    const raw = await client.hget(HASH, id);
    return raw ? (typeof raw === "string" ? JSON.parse(raw) : raw) : null;
  }
  return mem.byId[id] || null;
}

async function save(bilhete) {
  const client = await getKv();
  if (client) {
    await client.hset(HASH, { [bilhete.id]: JSON.stringify(bilhete) });
    await client.hset(SLUGS, { [bilhete.slug]: bilhete.id });
  } else {
    mem.byId[bilhete.id] = bilhete;
    mem.bySlug[bilhete.slug] = bilhete.id;
  }
  return bilhete;
}

export async function createBilhete({ tipo, titulo, casa, links }) {
  // garante slug unico
  let slug = gerarSlug();
  while (await getBySlug(slug)) slug = gerarSlug();

  const bilhete = {
    id: gerarId(),
    slug,
    tipo: tipo || "normal",
    titulo: (titulo || "").trim() || "Entrada liberada!",
    casa: (casa || "").trim() || "Fut365",
    links: (links || []).filter(Boolean),
    status: "aberto",
    createdAt: new Date().toISOString(),
    opens: 0,
    clicks: 0,
  };
  return save(bilhete);
}

export async function updateBilhete(id, patch) {
  const atual = await getById(id);
  if (!atual) return null;
  const novo = { ...atual, ...patch, id: atual.id, slug: atual.slug, createdAt: atual.createdAt };
  if (patch.links) novo.links = patch.links.filter(Boolean);
  return save(novo);
}

export async function deleteBilhete(id) {
  const atual = await getById(id);
  if (!atual) return;
  const client = await getKv();
  if (client) {
    await client.hdel(HASH, id);
    await client.hdel(SLUGS, atual.slug);
  } else {
    delete mem.byId[id];
    delete mem.bySlug[atual.slug];
  }
}

export async function deleteMany(ids) {
  for (const id of ids) await deleteBilhete(id);
}

export async function incr(slug, campo) {
  const bilhete = await getBySlug(slug);
  if (!bilhete) return null;
  bilhete[campo] = (bilhete[campo] || 0) + 1;
  return save(bilhete);
}
