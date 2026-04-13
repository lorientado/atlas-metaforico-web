"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import {
  AtlasChallengeView,
  AtlasGlossary,
  AtlasMapView,
  getChallengePoints,
} from "@/features/atlas/data";
import { useAtlasWorkspace } from "@/features/atlas/use-atlas-workspace";
import { useAuth } from "@/lib/auth-context";
import type { ChallengeId, CourseBand, Role } from "@/features/atlas/types";

function SetupRequired() {
  return (
    <div className="page-shell">
      <div className="panel stack">
        <h1 className="hero-title">Configura Supabase antes de continuar</h1>
        <p className="muted">
          A app xa está conectada á capa de autenticación e persistencia, pero precisa
          `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY` no entorno.
        </p>
        <p className="muted">
          Crea un proxecto en Supabase, aplica a migración SQL incluída e copia as
          variables ao `.env.local`.
        </p>
      </div>
    </div>
  );
}

function LoadingView({ label = "Cargando Atlas..." }: { label?: string }) {
  return (
    <div className="page-shell">
      <div className="panel stack">
        <h1 className="hero-title">{label}</h1>
        <p className="muted">Estou comprobando sesión, aula, equipos e progreso.</p>
      </div>
    </div>
  );
}

function AuthNotice() {
  return (
    <div className="page-shell">
      <div className="panel stack">
        <h1 className="hero-title">Tes que iniciar sesión</h1>
        <p className="muted">
          O Atlas web require conta para asociar progreso, rol e pertenza a unha aula.
        </p>
        <div className="row">
          <Link className="btn btn-gold" href="/login">
            Ir a login
          </Link>
          <Link className="btn btn-ghost" href="/">
            Volver ao inicio
          </Link>
        </div>
      </div>
    </div>
  );
}

function AtlasChrome({ children }: { children: React.ReactNode }) {
  const [glossaryOpen, setGlossaryOpen] = useState(false);

  return (
    <>
      {children}
      <AtlasGlossary
        open={glossaryOpen}
        onClose={() => setGlossaryOpen((current) => !current)}
        highlight={null}
      />
      <button
        className="glosario-btn-float"
        onClick={() => setGlossaryOpen((current) => !current)}
        type="button"
      >
        {glossaryOpen ? "✕" : "📖"}
      </button>
    </>
  );
}

function DashboardLinks({
  memberships,
}: {
  memberships: ReturnType<typeof useAtlasWorkspace>["memberships"];
}) {
  if (memberships.length === 0) {
    return (
      <p className="muted">
        Aínda non formas parte de ningunha aula. Crea unha se es docente ou entra cun
        código se es alumnado.
      </p>
    );
  }

  return (
    <div className="grid-two">
      {memberships.map(({ classRecord, membership }) => (
        <div className="panel stack" key={membership.id}>
          <div className="row row-between">
            <div>
              <h3 className="card-title">{classRecord.title}</h3>
              <p className="muted">{classRecord.course_band === "12" ? "1º-2º ESO" : "3º-4º ESO"}</p>
            </div>
            <span className="pill">{membership.role === "teacher" ? "Docente" : "Alumnado"}</span>
          </div>
          <p className="muted">Slug: {classRecord.slug}</p>
          <div className="row">
            <Link className="btn btn-gold" href={`/atlas?class=${classRecord.slug}`}>
              Abrir mapa
            </Link>
            <Link className="btn btn-ghost" href={`/aula?class=${classRecord.slug}`}>
              Aula
            </Link>
            {membership.role === "teacher" && (
              <Link className="btn btn-ghost" href={`/docente/aula?class=${classRecord.slug}`}>
                Panel docente
              </Link>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

export function LoginView() {
  const router = useRouter();
  const { authReady, configured, loading, profile, signIn, signUp, user } = useAuth();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState<Role>("student");

  useEffect(() => {
    if (authReady && user && profile) {
      router.replace("/atlas");
    }
  }, [authReady, profile, router, user]);

  if (!configured) {
    return <SetupRequired />;
  }

  if (loading) {
    return <LoadingView label="Cargando acceso..." />;
  }

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError(null);

    const result =
      mode === "signin"
        ? await signIn(email, password)
        : await signUp({ email, password, fullName, role });

    setBusy(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    router.replace("/atlas");
  };

  return (
    <div className="page-shell narrow-shell">
      <div className="panel stack">
        <h1 className="hero-title">Acceso ao Atlas Metafórico</h1>
        <p className="muted">
          Non hai invitado local. Hai autenticación real porque a app persiste progreso e rol.
        </p>
        <div className="row">
          <button
            className={`btn ${mode === "signin" ? "btn-gold" : "btn-ghost"}`}
            onClick={() => setMode("signin")}
            type="button"
          >
            Iniciar sesión
          </button>
          <button
            className={`btn ${mode === "signup" ? "btn-gold" : "btn-ghost"}`}
            onClick={() => setMode("signup")}
            type="button"
          >
            Crear conta
          </button>
        </div>
        <form className="stack" onSubmit={onSubmit}>
          {mode === "signup" && (
            <>
              <label className="field">
                <span>Nome visible</span>
                <input value={fullName} onChange={(event) => setFullName(event.target.value)} required />
              </label>
              <label className="field">
                <span>Rol</span>
                <select value={role} onChange={(event) => setRole(event.target.value as Role)}>
                  <option value="student">Alumnado</option>
                  <option value="teacher">Docente</option>
                </select>
              </label>
            </>
          )}
          <label className="field">
            <span>Correo</span>
            <input
              autoComplete="email"
              onChange={(event) => setEmail(event.target.value)}
              required
              type="email"
              value={email}
            />
          </label>
          <label className="field">
            <span>Contrasinal</span>
            <input
              autoComplete={mode === "signin" ? "current-password" : "new-password"}
              onChange={(event) => setPassword(event.target.value)}
              required
              type="password"
              value={password}
            />
          </label>
          {error && <p className="error-box">{error}</p>}
          <button className="btn btn-gold" disabled={busy} type="submit">
            {busy ? "Procesando..." : mode === "signin" ? "Entrar" : "Crear conta"}
          </button>
        </form>
      </div>
    </div>
  );
}

export function AtlasHubView({ classSlug }: { classSlug?: string }) {
  const router = useRouter();
  const { signOut } = useAuth();
  const workspace = useAtlasWorkspace(classSlug);
  const {
    activeTeamIndex,
    authReady,
    classRecord,
    configured,
    createClass,
    error,
    legacyTeams,
    loading,
    membership,
    memberships,
    profile,
  } = workspace;
  const [classTitle, setClassTitle] = useState("");
  const [courseBand, setCourseBand] = useState<CourseBand>("34");
  const [teamNames, setTeamNames] = useState("Equipo 1, Equipo 2, Equipo 3");
  const [joinCode, setJoinCode] = useState("");
  const [actionError, setActionError] = useState<string | null>(null);
  const [working, setWorking] = useState(false);
  const [equipos, setEquipos] = useState(legacyTeams);
  const [activeEq, setActiveEq] = useState(activeTeamIndex);
  const [curso, setCurso] = useState<CourseBand>(classRecord?.course_band ?? "34");

  useEffect(() => {
    setEquipos(legacyTeams);
  }, [legacyTeams]);

  useEffect(() => {
    setActiveEq(activeTeamIndex);
  }, [activeTeamIndex]);

  useEffect(() => {
    if (classRecord) {
      setCurso(classRecord.course_band);
    }
  }, [classRecord]);

  if (!configured) {
    return <SetupRequired />;
  }

  if (!authReady || loading) {
    return <LoadingView />;
  }

  if (!profile) {
    return <AuthNotice />;
  }

  if (!classSlug) {
    const submitCreate = async (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      setWorking(true);
      setActionError(null);
      const result = await createClass({
        courseBand,
        teamNames: teamNames.split(","),
        title: classTitle,
      });
      setWorking(false);
      if (result.error) {
        setActionError(result.error);
        return;
      }
      router.push(`/docente/aula?class=${result.slug}`);
    };

    const submitJoin = async (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      setWorking(true);
      setActionError(null);
      const result = await workspace.joinClass(joinCode);
      setWorking(false);
      if (result.error) {
        setActionError(result.error);
        return;
      }
      router.push(`/aula?class=${result.slug}`);
    };

    return (
      <div className="page-shell">
        <div className="panel stack">
          <div className="row row-between">
            <div>
              <h1 className="hero-title">Panel do Atlas</h1>
              <p className="muted">
                Perfil: {profile.full_name} · {profile.role === "teacher" ? "docente" : "alumnado"}
              </p>
            </div>
            <button className="btn btn-ghost" onClick={() => void signOut()} type="button">
              Pechar sesión
            </button>
          </div>
          {error && <p className="error-box">{error}</p>}
          {actionError && <p className="error-box">{actionError}</p>}
          <DashboardLinks memberships={memberships} />
        </div>
        <div className="grid-two">
          {profile.role === "teacher" && (
            <form className="panel stack" onSubmit={submitCreate}>
              <h2 className="card-title">Crear aula</h2>
              <label className="field">
                <span>Título da aula</span>
                <input value={classTitle} onChange={(event) => setClassTitle(event.target.value)} required />
              </label>
              <label className="field">
                <span>Curso</span>
                <select value={courseBand} onChange={(event) => setCourseBand(event.target.value as CourseBand)}>
                  <option value="12">1º-2º ESO</option>
                  <option value="34">3º-4º ESO</option>
                </select>
              </label>
              <label className="field">
                <span>Equipos iniciais</span>
                <input value={teamNames} onChange={(event) => setTeamNames(event.target.value)} />
              </label>
              <button className="btn btn-gold" disabled={working} type="submit">
                {working ? "Creando..." : "Crear aula"}
              </button>
            </form>
          )}
          <form className="panel stack" onSubmit={submitJoin}>
            <h2 className="card-title">Entrar nunha aula</h2>
            <label className="field">
              <span>Código de acceso</span>
              <input
                onChange={(event) => setJoinCode(event.target.value.toUpperCase())}
                placeholder="ABC123"
                required
                value={joinCode}
              />
            </label>
            <button className="btn btn-gold" disabled={working} type="submit">
              {working ? "Entrando..." : "Entrar na aula"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (!classRecord || !membership) {
    return (
      <div className="page-shell">
        <div className="panel stack">
          <h1 className="hero-title">Aula non dispoñible</h1>
          <p className="muted">
            Non estás asociado/a á aula `{classSlug}` ou o slug non existe.
          </p>
          <div className="row">
            <Link className="btn btn-gold" href="/atlas">
              Volver ao panel
            </Link>
            <Link className="btn btn-ghost" href="/login">
              Cambiar conta
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <AtlasChrome>
      <div className="page-shell atlas-toolbar-shell">
        <div className="toolbar-row">
          <div>
            <p className="muted">Aula activa</p>
            <h1 className="toolbar-title">{classRecord.title}</h1>
          </div>
          <div className="row">
            <Link className="btn btn-ghost" href={`/aula?class=${classRecord.slug}`}>
              Vista de aula
            </Link>
            {membership.role === "teacher" && (
              <Link className="btn btn-ghost" href={`/docente/aula?class=${classRecord.slug}`}>
                Panel docente
              </Link>
            )}
            <button className="btn btn-ghost" onClick={() => void signOut()} type="button">
              Saír
            </button>
          </div>
        </div>
      </div>
      <AtlasMapView
        activeEq={activeEq}
        canChangeCourse={false}
        canEditScores={false}
        canUseTeacherMode={membership.role === "teacher"}
        completed={workspace.completed}
        curso={curso}
        equipos={equipos}
        onStart={(id: ChallengeId) => router.push(`/retos?id=${id}&class=${classRecord.slug}`)}
        setActiveEq={setActiveEq}
        setCurso={setCurso}
        setEquipos={setEquipos}
      />
    </AtlasChrome>
  );
}

export function StudentClassView({ classSlug }: { classSlug: string }) {
  const workspace = useAtlasWorkspace(classSlug);
  const { authReady, classRecord, configured, loading, membership, profile, teams } = workspace;
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!configured) {
    return <SetupRequired />;
  }

  if (!authReady || loading) {
    return <LoadingView label="Cargando aula..." />;
  }

  if (!profile) {
    return <AuthNotice />;
  }

  if (!classRecord || !membership) {
    return (
      <div className="page-shell">
        <div className="panel stack">
          <h1 className="hero-title">Aula non dispoñible</h1>
          <p className="muted">
            Non estás matriculado/a nesta aula. Entra cun código válido desde o panel principal.
          </p>
          <Link className="btn btn-gold" href="/atlas">
            Ir ao panel
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page-shell">
      <div className="panel stack">
        <div className="row row-between">
          <div>
            <h1 className="hero-title">{classRecord.title}</h1>
            <p className="muted">
              {classRecord.course_band === "12" ? "1º-2º ESO" : "3º-4º ESO"} · código {classRecord.join_code}
            </p>
          </div>
          <Link className="btn btn-ghost" href={`/atlas?class=${classRecord.slug}`}>
            Abrir mapa
          </Link>
        </div>
        {membership.role === "teacher" && (
          <p className="success-box">
            Estás entrando como docente. A vista específica está en{" "}
            <Link href={`/docente/aula?class=${classRecord.slug}`}>/docente/aula?class={classRecord.slug}</Link>.
          </p>
        )}
        <p className="muted">
          Antes de facer retos, asegura a pertenza a un equipo. O progreso individual gárdase sempre; os puntos de reto só se asignan ao equipo seleccionado.
        </p>
        {error && <p className="error-box">{error}</p>}
        <div className="grid-two">
          {teams.map((team) => (
            <button
              className={`team-select ${membership.team_id === team.id ? "team-select-active" : ""}`}
              key={team.id}
              onClick={async () => {
                setBusyId(team.id);
                setError(null);
                const result = await workspace.assignTeam(team.id);
                setBusyId(null);
                if (result.error) {
                  setError(result.error);
                }
              }}
              type="button"
            >
              <strong>{team.name}</strong>
              <span>{membership.team_id === team.id ? "Equipo activo" : busyId === team.id ? "Gardando..." : "Escoller"}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function TeacherClassView({ classSlug }: { classSlug: string }) {
  const workspace = useAtlasWorkspace(classSlug);
  const { authReady, classRecord, configured, error, legacyTeams, loading, membership, profile, roster } =
    workspace;

  if (!configured) {
    return <SetupRequired />;
  }

  if (!authReady || loading) {
    return <LoadingView label="Cargando panel docente..." />;
  }

  if (!profile) {
    return <AuthNotice />;
  }

  if (!classRecord || !membership) {
    return (
      <div className="page-shell">
        <div className="panel stack">
          <h1 className="hero-title">Aula non dispoñible</h1>
          <Link className="btn btn-gold" href="/atlas">
            Ir ao panel
          </Link>
        </div>
      </div>
    );
  }

  if (membership.role !== "teacher") {
    return (
      <div className="page-shell">
        <div className="panel stack">
          <h1 className="hero-title">Acceso insuficiente</h1>
          <p className="muted">Esta ruta está reservada para o docente da aula.</p>
          <Link className="btn btn-gold" href={`/aula?class=${classRecord.slug}`}>
            Volver á aula
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page-shell">
      <div className="panel stack">
        <div className="row row-between">
          <div>
            <h1 className="hero-title">{classRecord.title}</h1>
            <p className="muted">
              Código de acceso: <strong>{classRecord.join_code}</strong> · {classRecord.course_band === "12" ? "1º-2º ESO" : "3º-4º ESO"}
            </p>
          </div>
          <div className="row">
            <Link className="btn btn-gold" href={`/atlas?class=${classRecord.slug}`}>
              Abrir mapa
            </Link>
            <Link className="btn btn-ghost" href="/atlas">
              Panel
            </Link>
          </div>
        </div>
        {error && <p className="error-box">{error}</p>}
        <div className="grid-two">
          {legacyTeams.map((team) => (
            <div className="panel subtle-panel" key={team.id}>
              <div className="row row-between">
                <div>
                  <h3 className="card-title">{team.nome}</h3>
                  <p className="muted">{team.puntos} puntos</p>
                </div>
                <div className="row">
                  <button
                    className="btn btn-ghost"
                    onClick={async () => {
                      await workspace.adjustTeamScore(team.id, -1, "Axuste docente");
                    }}
                    type="button"
                  >
                    −1
                  </button>
                  <button
                    className="btn btn-ghost"
                    onClick={async () => {
                      await workspace.adjustTeamScore(team.id, 1, "Axuste docente");
                    }}
                    type="button"
                  >
                    +1
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="panel subtle-panel stack">
          <h2 className="card-title">Rexistro de aula</h2>
          <div className="table-like">
            {roster.map((entry: any) => (
              <div className="table-row" key={entry.id}>
                <span>{entry.profiles?.full_name ?? entry.user_id}</span>
                <span>{entry.role === "teacher" ? "Docente" : "Alumnado"}</span>
                <span>{entry.teams?.name ?? "Sen equipo"}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function ChallengeRouteView({
  challengeId,
  classSlug,
}: {
  challengeId: ChallengeId;
  classSlug: string;
}) {
  const router = useRouter();
  const workspace = useAtlasWorkspace(classSlug);
  const { activeTeamIndex, authReady, classRecord, configured, legacyTeams, loading, membership, profile } =
    workspace;
  const [equipos, setEquipos] = useState(legacyTeams);
  const [activeEq, setActiveEq] = useState(activeTeamIndex);
  const [curso, setCurso] = useState<CourseBand>(classRecord?.course_band ?? "34");

  useEffect(() => {
    setEquipos(legacyTeams);
  }, [legacyTeams]);

  useEffect(() => {
    setActiveEq(activeTeamIndex);
  }, [activeTeamIndex]);

  useEffect(() => {
    if (classRecord) {
      setCurso(classRecord.course_band);
    }
  }, [classRecord]);

  if (!configured) {
    return <SetupRequired />;
  }

  if (!authReady || loading) {
    return <LoadingView label="Abrindo reto..." />;
  }

  if (!profile) {
    return <AuthNotice />;
  }

  if (!classRecord || !membership) {
    return (
      <div className="page-shell">
        <div className="panel stack">
          <h1 className="hero-title">Reto inaccesible</h1>
          <p className="muted">Precisas unha aula válida para abrir este reto.</p>
          <Link className="btn btn-gold" href="/atlas">
            Volver ao panel
          </Link>
        </div>
      </div>
    );
  }

  return (
    <AtlasChrome>
      <AtlasChallengeView
        activeEq={activeEq}
        chId={challengeId}
        curso={curso}
        equipos={equipos}
        onBack={() => router.push(`/atlas?class=${classRecord.slug}`)}
        onComplete={(points: number) => {
          void workspace.completeChallenge(challengeId, points || getChallengePoints(challengeId));
        }}
      />
    </AtlasChrome>
  );
}

function parseChallengeId(raw: string | null): ChallengeId | null {
  if (raw === "4b") {
    return "4b";
  }
  if (!raw) {
    return null;
  }

  const parsed = Number(raw);
  if (!Number.isInteger(parsed) || parsed < 0 || parsed > 10) {
    return null;
  }

  return parsed as ChallengeId;
}

export function AtlasPageFromQuery() {
  const searchParams = useSearchParams();
  return <AtlasHubView classSlug={searchParams.get("class") ?? undefined} />;
}

export function StudentClassPageFromQuery() {
  const searchParams = useSearchParams();
  const classSlug = searchParams.get("class");

  if (!classSlug) {
    return (
      <div className="page-shell">
        <div className="panel stack">
          <h1 className="hero-title">Falta o parámetro de aula</h1>
          <p className="muted">Usa `/aula?class=slug-da-aula`.</p>
          <Link className="btn btn-gold" href="/atlas">
            Volver ao panel
          </Link>
        </div>
      </div>
    );
  }

  return <StudentClassView classSlug={classSlug} />;
}

export function TeacherClassPageFromQuery() {
  const searchParams = useSearchParams();
  const classSlug = searchParams.get("class");

  if (!classSlug) {
    return (
      <div className="page-shell">
        <div className="panel stack">
          <h1 className="hero-title">Falta o parámetro de aula</h1>
          <p className="muted">Usa `/docente/aula?class=slug-da-aula`.</p>
          <Link className="btn btn-gold" href="/atlas">
            Volver ao panel
          </Link>
        </div>
      </div>
    );
  }

  return <TeacherClassView classSlug={classSlug} />;
}

export function ChallengePageFromQuery() {
  const searchParams = useSearchParams();
  const classSlug = searchParams.get("class");
  const challengeId = parseChallengeId(searchParams.get("id"));

  if (!classSlug || challengeId === null) {
    return (
      <div className="page-shell">
        <div className="panel stack">
          <h1 className="hero-title">Ligazón de reto incompleta</h1>
          <p className="muted">Usa `/retos?id=4&class=slug-da-aula`.</p>
          <Link className="btn btn-gold" href="/atlas">
            Volver ao panel
          </Link>
        </div>
      </div>
    );
  }

  return <ChallengeRouteView challengeId={challengeId} classSlug={classSlug} />;
}
