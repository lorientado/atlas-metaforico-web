"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { getSupabaseBrowserClient } from "@/lib/supabase";
import {
  buildJoinCode,
  buildLegacyTeams,
  deserializeCompleted,
  getActiveTeamIndex,
  slugify,
} from "@/features/atlas/logic";
import type {
  AtlasClass,
  AtlasMembership,
  AtlasProgress,
  AtlasScoreEntry,
  AtlasTeam,
  ChallengeId,
  CourseBand,
} from "@/features/atlas/types";

type ClassSummary = {
  classRecord: AtlasClass;
  membership: AtlasMembership;
};

type WorkspaceSnapshot = {
  classRecord: AtlasClass | null;
  completed: Set<ChallengeId>;
  legacyTeams: { id: string; nome: string; puntos: number }[];
  membership: AtlasMembership | null;
  memberships: ClassSummary[];
  progressEntries: AtlasProgress[];
  roster: any[];
  scoreEntries: AtlasScoreEntry[];
  teams: AtlasTeam[];
};

function emptySnapshot(): WorkspaceSnapshot {
  return {
    classRecord: null,
    completed: new Set<ChallengeId>(),
    legacyTeams: [],
    membership: null,
    memberships: [],
    progressEntries: [],
    roster: [],
    scoreEntries: [],
    teams: [],
  };
}

export function useAtlasWorkspace(classSlug?: string) {
  const { authReady, configured, profile, user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [snapshot, setSnapshot] = useState<WorkspaceSnapshot>(emptySnapshot);

  const refresh = useCallback(async () => {
    if (!configured || !authReady) {
      setLoading(false);
      return;
    }
    if (!user) {
      setSnapshot(emptySnapshot());
      setLoading(false);
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const { data: membershipRows, error: membershipError } = await supabase
        .from("class_memberships")
        .select(
          "id, class_id, created_at, role, team_id, user_id, classes(id, title, slug, join_code, course_band, teacher_id, created_at)",
        )
        .eq("user_id", user.id);

      if (membershipError) {
        throw membershipError;
      }

      const memberships: ClassSummary[] = (membershipRows ?? [])
        .map((row: any) => ({
          classRecord: row.classes as AtlasClass,
          membership: {
            id: row.id,
            class_id: row.class_id,
            created_at: row.created_at,
            role: row.role,
            team_id: row.team_id,
            user_id: row.user_id,
          } as AtlasMembership,
        }))
        .filter((row) => row.classRecord);

      if (!classSlug) {
        setSnapshot({
          ...emptySnapshot(),
          memberships,
        });
        setLoading(false);
        return;
      }

      const selected = memberships.find(
        (row) => row.classRecord.slug === classSlug,
      );

      if (!selected) {
        setSnapshot({
          ...emptySnapshot(),
          memberships,
        });
        setLoading(false);
        return;
      }

      const classId = selected.classRecord.id;

      const [
        teamsResult,
        progressResult,
        scoreResult,
        rosterResult,
      ] = await Promise.all([
        supabase
          .from("teams")
          .select("id, class_id, color, created_at, name")
          .eq("class_id", classId)
          .order("created_at", { ascending: true }),
        supabase
          .from("challenge_progress")
          .select("id, challenge_id, class_id, class_membership_id, completed_at, team_id")
          .eq("class_membership_id", selected.membership.id),
        supabase
          .from("team_scores")
          .select("id, challenge_id, class_id, created_at, created_by, points_delta, reason, team_id")
          .eq("class_id", classId),
        supabase
          .from("class_memberships")
          .select("id, role, team_id, user_id, profiles(full_name), teams(name)")
          .eq("class_id", classId),
      ]);

      if (teamsResult.error) {
        throw teamsResult.error;
      }
      if (progressResult.error) {
        throw progressResult.error;
      }
      if (scoreResult.error) {
        throw scoreResult.error;
      }
      if (rosterResult.error) {
        throw rosterResult.error;
      }

      const teams = (teamsResult.data ?? []) as AtlasTeam[];
      const progressEntries = (progressResult.data ?? []) as AtlasProgress[];
      const scoreEntries = (scoreResult.data ?? []) as AtlasScoreEntry[];

      setSnapshot({
        classRecord: selected.classRecord,
        completed: deserializeCompleted(progressEntries),
        legacyTeams: buildLegacyTeams(teams, scoreEntries),
        membership: selected.membership,
        memberships,
        progressEntries,
        roster: rosterResult.data ?? [],
        scoreEntries,
        teams,
      });
    } catch (nextError) {
      setError(
        nextError instanceof Error
          ? nextError.message
          : "Erro cargando os datos do Atlas.",
      );
    } finally {
      setLoading(false);
    }
  }, [authReady, classSlug, configured, user]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const createClass = useCallback(
    async (input: {
      courseBand: CourseBand;
      teamNames: string[];
      title: string;
    }) => {
      const supabase = getSupabaseBrowserClient();
      if (!supabase || !profile) {
        return { error: "Tes que iniciar sesión para crear unha aula.", slug: null };
      }

      const cleanedTitle = input.title.trim();
      const cleanedTeams = input.teamNames
        .map((team) => team.trim())
        .filter(Boolean);
      const slug = slugify(cleanedTitle);

      const { data, error } = await supabase.rpc("create_atlas_class", {
        p_course_band: input.courseBand,
        p_join_code: buildJoinCode(),
        p_slug: slug,
        p_team_names: cleanedTeams.length > 0 ? cleanedTeams : ["Equipo 1", "Equipo 2"],
        p_title: cleanedTitle,
      });

      if (error) {
        return { error: error.message, slug: null };
      }

      await refresh();
      return { error: null, slug: (data as string) ?? slug };
    },
    [profile, refresh],
  );

  const joinClass = useCallback(
    async (joinCode: string) => {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) {
        return { error: "Supabase non está configurado.", slug: null };
      }

      const { data, error } = await supabase.rpc("join_atlas_class", {
        p_join_code: joinCode.trim().toUpperCase(),
      });

      if (error) {
        return { error: error.message, slug: null };
      }

      await refresh();
      return { error: null, slug: data as string };
    },
    [refresh],
  );

  const assignTeam = useCallback(
    async (teamId: string) => {
      const supabase = getSupabaseBrowserClient();
      if (!supabase || !snapshot.membership) {
        return { error: "Non tes unha matrícula activa nesta aula." };
      }

      const { error } = await supabase.rpc("assign_membership_team", {
        p_membership_id: snapshot.membership.id,
        p_team_id: teamId,
      });

      if (error) {
        return { error: error.message };
      }

      await refresh();
      return { error: null };
    },
    [refresh, snapshot.membership],
  );

  const completeChallenge = useCallback(
    async (challengeId: ChallengeId, points: number) => {
      const supabase = getSupabaseBrowserClient();
      if (!supabase || !snapshot.membership) {
        return { error: "Non tes unha matrícula activa nesta aula." };
      }

      const { error } = await supabase.rpc("mark_challenge_complete", {
        p_challenge_id: String(challengeId),
        p_membership_id: snapshot.membership.id,
        p_points: points,
      });

      if (error) {
        return { error: error.message };
      }

      await refresh();
      return { error: null };
    },
    [refresh, snapshot.membership],
  );

  const adjustTeamScore = useCallback(
    async (teamId: string, delta: number, reason: string) => {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) {
        return { error: "Supabase non está configurado." };
      }

      const { error } = await supabase.rpc("adjust_team_score", {
        p_delta: delta,
        p_reason: reason,
        p_team_id: teamId,
      });

      if (error) {
        return { error: error.message };
      }

      await refresh();
      return { error: null };
    },
    [refresh],
  );

  const activeTeamIndex = useMemo(
    () => getActiveTeamIndex(snapshot.teams, snapshot.membership?.team_id ?? null),
    [snapshot.membership?.team_id, snapshot.teams],
  );

  return {
    activeTeamIndex,
    authReady,
    configured,
    createClass,
    joinClass,
    loading,
    profile,
    refresh,
    error,
    ...snapshot,
    assignTeam,
    completeChallenge,
    adjustTeamScore,
  };
}
