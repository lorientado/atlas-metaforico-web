import Link from "next/link";

export default function HomePage() {
  return (
    <main className="page-shell">
      <section className="hero panel">
        <p className="eyebrow">Atlas Metafórico · web app</p>
        <h1 className="hero-title">Un atlas curricular convertido nunha ferramenta web real</h1>
        <p className="hero-copy">
          O prototipo React foi convertido nun proxecto Next.js preparado para GitHub + Vercel,
          con autenticación, aulas, equipos, progreso persistente e rutas separadas.
        </p>
        <div className="row">
          <Link className="btn btn-gold" href="/login">
            Entrar
          </Link>
          <Link className="btn btn-ghost" href="/atlas">
            Ver panel
          </Link>
        </div>
      </section>
      <section className="grid-two">
        <div className="panel stack">
          <h2 className="card-title">O que xa fai</h2>
          <ul className="bullet-list">
            <li>Rutas: `/`, `/atlas`, `/login`, `/aula?class=slug`, `/docente/aula?class=slug`, `/retos?id=4&class=slug`.</li>
            <li>Persistencia de progreso e puntuación por aula/equipo.</li>
            <li>Modelo docente/alumnado con acceso distinto.</li>
            <li>Atlas completo reaproveitado como compoñente cliente e exportable en GitHub Pages.</li>
          </ul>
        </div>
        <div className="panel stack">
          <h2 className="card-title">O que require</h2>
          <ul className="bullet-list">
            <li>Variables de Supabase configuradas en `.env.local`.</li>
            <li>Migración SQL aplicada antes de probar login e persistencia.</li>
            <li>Despregue recomendado en Vercel conectado a GitHub.</li>
          </ul>
        </div>
      </section>
    </main>
  );
}
