// Public data shapes. These never include internal anonymous ids,
// abuse signals or moderation details: keep it that way.

export type School = {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  city: string;
  state: string;
  postCount: number;
  lastActivityAt: string | null; // ISO
  popular: boolean;
};

export type Category = {
  slug: string;
  name: string;
};

export type PostSummary = {
  id: string;
  schoolSlug: string;
  title: string;
  preview: string;
  category: Category | null;
  score: number;
  upvotes: number;
  downvotes: number;
  commentCount: number;
  createdAt: string;
  locked: boolean;
};

export type Post = PostSummary & {
  body: string;
  adsDisabled: boolean;
};

export type Comment = {
  id: string;
  postId: string;
  parentId: string | null;
  body: string;
  score: number;
  createdAt: string;
  removed: boolean;
};

export type OrgKind = "fraternity" | "sorority";

export type Organization = {
  id: string;
  schoolSlug: string;
  kind: OrgKind;
  name: string;
  chapter: string | null;
  upvotes: number;
  downvotes: number;
};

export type RankedOrganization = Organization & {
  rank: number | null; // null = not enough votes yet
  rating: number; // Wilson lower bound, 0..1
  totalVotes: number;
};

export type VoteValue = -1 | 0 | 1;

export type PostSort = "latest" | "trending" | "top";
export type TopWindow = "day" | "week" | "month" | "all";
export type CommentSort = "best" | "new" | "old";

export type Page<T> = {
  items: T[];
  page: number;
  hasNext: boolean;
};
