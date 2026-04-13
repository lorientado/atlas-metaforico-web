import type {
  AtlasProgress,
  AtlasScoreEntry,
  AtlasTeam,
  ChallengeId,
} from "@/features/atlas/types";

export function slugify(input: string) {
  return input
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}

export function buildJoinCode() {
  return Math.random().toString(36).slice(2, 8).toUpperCase();
}

export function deserializeCompleted(progress: AtlasProgress[]) {
  return new Set(progress.map((entry) => coerceChallengeId(entry.challenge_id)));
}

export function getTeamPoints(teamId: string, scoreEntries: AtlasScoreEntry[]) {
  return scoreEntries
    .filter((entry) => entry.team_id === teamId)
    .reduce((total, entry) => total + entry.points_delta, 0);
}

export function buildLegacyTeams(
  teams: AtlasTeam[],
  scoreEntries: AtlasScoreEntry[],
) {
  return teams.map((team) => ({
    id: team.id,
    nome: team.name,
    puntos: getTeamPoints(team.id, scoreEntries),
  }));
}

export function getActiveTeamIndex(
  teams: AtlasTeam[],
  teamId: string | null,
) {
  if (!teamId) {
    return 0;
  }

  const index = teams.findIndex((team) => team.id === teamId);
  return index >= 0 ? index : 0;
}

export function coerceChallengeId(value: string): ChallengeId {
  if (value === "4b") {
    return "4b";
  }

  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 0 || parsed > 10) {
    throw new Error(`ChallengeId inválido: ${value}`);
  }

  return parsed as ChallengeId;
}
