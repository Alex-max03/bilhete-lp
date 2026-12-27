import { notFound } from "next/navigation";
import { getBySlug, incr } from "../../lib/store.js";

export const dynamic = "force-dynamic";

export default async function BilhetePublico({ params }) {
  const bilhete = await getBySlug(params.slug);
  if (!bilhete) notFound();

  // conta a abertura da pagina
  await incr(params.slug, "opens");

  if (bilhete.status === "encerrado") {
    return (
      <main className="pub">
        <div>
          <h1>Entrada encerrada</h1>
          <p className="sub">Essa entrada ja foi encerrada. Fique de olho na proxima!</p>
        </div>
        <footer className="pub-footer">
          Proibido para menores de 18 anos. Analise pessoal, sem garantia de
          resultado. Aposte com responsabilidade.
        </footer>
      </main>
    );
  }

  const links = bilhete.links || [];

  return (
    <main className="pub">
      <div>
        <div className="pub-check">✓</div>
        <h1>{bilhete.titulo || "Entrada liberada!"}</h1>
        <p className="sub">Toque no botao abaixo para acessar a entrada.</p>
      </div>

      <div className="pub-actions">
        {links.length === 0 ? (
          <p className="sub">Link indisponivel.</p>
        ) : (
          links.map((_, i) => (
            <div key={i}>
              <a
                className={"pub-btn" + (i > 0 ? " secundario" : "")}
                href={`/r/${bilhete.slug}?i=${i}`}
                rel="nofollow noopener"
              >
                {i === 0 ? "Pegar entrada" : "Entrada 2"}
              </a>
              {i === 0 ? (
                <p className="pub-sub-casa">Abre na {bilhete.casa}</p>
              ) : null}
            </div>
          ))
        )}
      </div>

      <footer className="pub-footer">
        Proibido para menores de 18 anos. Analise pessoal, sem garantia de
        resultado. Aposte com responsabilidade.
      </footer>
    </main>
  );
}
