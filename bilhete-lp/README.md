# Bilhete LP

Cópia do painel de bilhetes + página pública (versão **sem foto**: a página do
lead é só um botão grande). Feito em Next.js, pronto para subir na Vercel.

## O que tem
- **/entrar** — tela de senha do painel.
- **/painel** — cria bilhetes (Bingo, Super odd, Boa do dia, Bilhete normal),
  com título, casa de aposta e 1 ou 2 links. Mostra quantos **abriram** e
  quantos **tocaram no botão**, tem **histórico** e botões de copiar link,
  ver página, editar, encerrar e limpar.
- **/{codigo}** — página pública do lead: "Entrada liberada!", botão grande
  "Pegar entrada" (e um 2º botão se você usar o 2º link) e o aviso de +18.
- Contagem de aberturas e cliques; o clique passa por `/r/{codigo}` e
  redireciona para a casa de aposta.

## Rodar no seu computador (teste)
Precisa do Node.js 18+ instalado.
```bash
npm install
npm run dev
```
Abra http://localhost:3000 — a senha padrão é `tips2027`.
> Sem banco configurado, os bilhetes ficam só na memória e somem quando você
> reinicia. Isso é normal no teste local. Em produção (abaixo) eles persistem.

## Subir na Vercel (produção)
1. Suba esta pasta para um repositório no GitHub.
2. Na Vercel, **Add New > Project** e importe esse repositório.
3. Em **Settings > Environment Variables**, adicione:
   - `PANEL_PASSWORD` = a senha do painel (troque a `tips2027`).
4. Banco de dados (para os bilhetes não sumirem):
   - No projeto, aba **Storage > Marketplace > Upstash (Redis)** e conecte.
   - Isso cria sozinho as variáveis `UPSTASH_REDIS_REST_URL` e
     `UPSTASH_REDIS_REST_TOKEN` (o código também aceita `KV_REST_API_URL` /
     `KV_REST_API_TOKEN`, caso apareçam com esses nomes).
5. Faça o **Deploy**. Pronto.

## Ajustes rápidos
- **Casas de aposta** do seletor: edite `lib/casas.js`.
- **Senha**: variável `PANEL_PASSWORD` (nunca deixe a senha no código).
- **Textos da página pública** (título padrão, botão, aviso +18):
  `app/[slug]/page.js`.
- **Cores/visual**: `app/globals.css` (variáveis no topo: `--gold`, `--bg`…).

## Observação
Isto é uma reconstrução a partir do visual e do comportamento do painel — não é
o código original do outro site. O funcionamento (links, contagem, senha) foi
refeito do zero. Mantive os avisos de +18 e aposta responsável da página.
