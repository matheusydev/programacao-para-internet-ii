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
    // Opcional: os Wrappeds gravados antes deste campo não o têm.
    language?: string | null;
  } | null;
  rhythm: {
    busiestDay: string;
    busiestTime: string;
    eventsAnalyzed: number;
    period: string;
    timezone: string;
    // Opcionais: os Wrappeds gravados antes destes campos não os têm.
    weekdayCounts?: number[];
    timeSlotCounts?: number[];
    peakHour?: number | null;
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

export type RecentWrapped = Pick<WrappedRow, "id" | "username" | "year"> & { avatarUrl: string };

export type ReactionKind = "fogo" | "palmas" | "uau";
export type ReactionCounts = Record<ReactionKind, number>;

export type RankingRow = Pick<WrappedRow, "id" | "username" | "year" | "data" | "views"> & {
  reactions: number;
};
