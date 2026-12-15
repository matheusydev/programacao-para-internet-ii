export type WrappedMetrics = {
  username: string;
  year: number;
  profile: {
    name: string | null;
    avatarUrl: string;
  };
  totals: {
    publicRepositories: number;
    followers: number;
    stars: number;
  };
  languages: Array<{ name: string; repositories: number }>;
  featuredRepository: {
    name: string;
    description: string | null;
    url: string;
    stars: number;
  } | null;
  rhythm: {
    busiestDay: string;
    busiestTime: string;
    eventsAnalyzed: number;
    period: string;
    timezone: "UTC";
  };
  generatedAt: string;
};

export type WrappedRow = {
  id: string;
  username: string;
  year: number;
  data: WrappedMetrics;
  views: number;
  created_at: string;
  updated_at: string;
};

export type ReactionKind = "fogo" | "palmas" | "uau";
export type ReactionCounts = Record<ReactionKind, number>;

export type RankingRow = Pick<WrappedRow, "id" | "username" | "year" | "data" | "views"> & {
  reactions: number;
};
