export type Role = "teacher" | "student";
export type CourseBand = "12" | "34";
export type ChallengeId = 0 | 1 | 2 | 3 | 4 | "4b" | 5 | 6 | 7 | 8 | 9 | 10;

export type AtlasClass = {
  id: string;
  course_band: CourseBand;
  created_at: string;
  join_code: string;
  slug: string;
  teacher_id: string;
  title: string;
};

export type AtlasMembership = {
  id: string;
  class_id: string;
  created_at: string;
  role: Role;
  team_id: string | null;
  user_id: string;
};

export type AtlasTeam = {
  id: string;
  class_id: string;
  color: string;
  created_at: string;
  name: string;
};

export type AtlasProgress = {
  challenge_id: string;
  class_id: string;
  class_membership_id: string;
  completed_at: string;
  id: string;
  team_id: string | null;
};

export type AtlasScoreEntry = {
  challenge_id: string | null;
  class_id: string;
  created_at: string;
  created_by: string;
  id: string;
  points_delta: number;
  reason: string | null;
  team_id: string;
};
