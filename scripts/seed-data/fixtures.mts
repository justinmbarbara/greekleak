// DEV ONLY: fictional sample content for local development and tests.
// Every post here is invented. Organization names are placeholders
// ("Sample ..."), not real chapters. Never load this in production:
// scripts/seed.mts refuses to load it when APP_ENV=production.

import type { Category, OrgKind } from "../../src/lib/data/types.ts";

export type FixtureSchool = {
  slug: string;
  name: string;
  shortName: string;
  city: string;
  state: string;
  popular: boolean;
};

export const fixtureSchools: FixtureSchool[] = [
  { slug: "indiana-university-bloomington", name: "Indiana University Bloomington", shortName: "IU", city: "Bloomington", state: "IN", popular: true },
  { slug: "purdue-university", name: "Purdue University", shortName: "Purdue", city: "West Lafayette", state: "IN", popular: true },
  { slug: "ohio-state-university", name: "The Ohio State University", shortName: "Ohio State", city: "Columbus", state: "OH", popular: true },
  { slug: "university-of-michigan", name: "University of Michigan", shortName: "Michigan", city: "Ann Arbor", state: "MI", popular: true },
  { slug: "university-of-alabama", name: "University of Alabama", shortName: "Alabama", city: "Tuscaloosa", state: "AL", popular: true },
  { slug: "university-of-georgia", name: "University of Georgia", shortName: "UGA", city: "Athens", state: "GA", popular: true },
  { slug: "university-of-texas-at-austin", name: "University of Texas at Austin", shortName: "UT Austin", city: "Austin", state: "TX", popular: true },
  { slug: "university-of-wisconsin-madison", name: "University of Wisconsin–Madison", shortName: "Wisconsin", city: "Madison", state: "WI", popular: false },
  { slug: "university-of-illinois-urbana-champaign", name: "University of Illinois Urbana-Champaign", shortName: "Illinois", city: "Champaign", state: "IL", popular: false },
  { slug: "penn-state-university", name: "Penn State University", shortName: "Penn State", city: "University Park", state: "PA", popular: false },
  { slug: "university-of-florida", name: "University of Florida", shortName: "Florida", city: "Gainesville", state: "FL", popular: false },
  { slug: "university-of-mississippi", name: "University of Mississippi", shortName: "Ole Miss", city: "Oxford", state: "MS", popular: false },
  { slug: "louisiana-state-university", name: "Louisiana State University", shortName: "LSU", city: "Baton Rouge", state: "LA", popular: false },
  { slug: "university-of-iowa", name: "University of Iowa", shortName: "Iowa", city: "Iowa City", state: "IA", popular: false },
  { slug: "michigan-state-university", name: "Michigan State University", shortName: "Michigan State", city: "East Lansing", state: "MI", popular: false },
  { slug: "university-of-southern-california", name: "University of Southern California", shortName: "USC", city: "Los Angeles", state: "CA", popular: false },
];

export const fixtureCategories: Category[] = [
  { slug: "general", name: "General" },
  { slug: "rush", name: "Rush" },
  { slug: "fraternities", name: "Fraternities" },
  { slug: "sororities", name: "Sororities" },
  { slug: "events", name: "Events" },
  { slug: "housing", name: "Housing" },
];

export type FixturePost = {
  id: string;
  school: string;
  title: string;
  body: string;
  category: string | null;
  up: number;
  down: number;
  minutesAgo: number;
  locked?: boolean;
};

const IU = "indiana-university-bloomington";

// Titles and bodies are deliberately generic and fictional.
const iuPosts: Array<[string, string, string | null, number, number, number]> = [
  ["[Sample] Best time to visit houses during spring recruitment?", "Sample post for local development. Asking for a friend who is a freshman: is it better to go to open houses early in the week or wait until the weekend when it's less crowded?", "rush", 48, 6, 35],
  ["[Sample] Which chapters actually do the most philanthropy?", "Fictional test content. Everyone says their house does the most for philanthropy. Is there any public data on hours or money raised, or is it all vibes?", "general", 92, 14, 180],
  ["[Sample] Housing contract question for next year", "Fictional test content. If you sign to live in for sophomore year and then drop, are you still on the hook for the full contract? Asking before I sign anything.", "housing", 17, 1, 300],
  ["[Sample] Rank the tailgates this season", "Fictional test content. Keep it about the tailgates, not people. Food, music, organization. Go.", "events", 133, 41, 640],
  ["[Sample] Is it worth rushing as a sophomore?", "Fictional test content. Didn't rush freshman year because of classes. Is sophomore rush a real thing or is it mostly freshmen?", "rush", 61, 3, 900],
  ["[Sample] Quietest study spots near the houses", "Fictional test content. The library is packed during finals. Where do people actually study?", "general", 25, 2, 1300],
  ["[Sample] Fraternity tier list (sample thread)", "Fictional test content. Tier lists are a tradition here. Please keep it to chapters, not individuals, and keep it within the rules.", "fraternities", 210, 98, 2100],
  ["[Sample] Sorority bid day recap", "Fictional test content. How did bid day go for everyone? Any houses that surprised you?", "sororities", 77, 19, 2900],
  ["[Sample] Dues: what's normal?", "Fictional test content. What's a normal range for semester dues? Some numbers I've heard sound insane.", "general", 144, 7, 4300],
  ["[Sample] Formal planning tips", "Fictional test content. Planning a formal for the first time as social chair. Venues, buses, anything to avoid?", "events", 12, 0, 6000],
  ["[Sample] Do grades matter for recruitment?", "Fictional test content. How much does GPA actually matter during recruitment?", "rush", 39, 5, 8000],
  ["[Sample] Off-campus vs in-house living", "Fictional test content. Pros and cons? Rent vs dues math welcome.", "housing", 28, 4, 9500],
  ["[Sample] This website needs a dark mode", "Fictional test content. Feedback thread about the site itself. Criticism welcome.", "general", 54, 2, 11000],
  ["[Sample] Little 500 predictions", "Fictional test content. Who are you picking this year and why?", "events", 66, 22, 15000],
  ["[Sample] Transfer student rushing advice", "Fictional test content. Transferring in next fall. Any houses known for being welcoming to transfers?", "rush", 21, 1, 20000],
  ["[Sample] Most underrated chapter", "Fictional test content. Which chapter deserves more credit than it gets?", "fraternities", 45, 30, 26000],
  ["[Sample] Panhellenic rules explained", "Fictional test content. Can someone who understands the rules explain how mutual selection works?", "sororities", 33, 2, 31000],
  ["[Sample] Parking near the houses is a nightmare", "Fictional test content. Is there any parking anywhere or do I give up and bike?", "general", 19, 3, 40000],
  ["[Sample] Old thread: spring semester recap", "Fictional test content. Older post used to test the 30-day and all-time filters.", "general", 180, 20, 60000],
  ["[Sample] Locked sample thread", "Fictional test content. This thread is locked to show what a locked discussion looks like.", "general", 8, 9, 70000],
  ["[Sample] Ancient thread for all-time top", "Fictional test content. Very old post used to test all-time sorting.", "general", 320, 40, 300000],
  ["[Sample] Summer housing sublets", "Fictional test content. Anyone subletting near campus for summer session?", "housing", 6, 0, 120000],
  ["[Sample] Intramural sports standings", "Fictional test content. Which chapters are taking intramurals seriously this year?", "fraternities", 29, 11, 90000],
  ["[Sample] Late-night food near campus", "Fictional test content. Best options after midnight, go.", "general", 88, 4, 50000],
  ["[Sample] Recruitment counselor questions", "Fictional test content. What do recruitment counselors actually do and can you talk to them about anything?", "sororities", 15, 1, 100000],
  ["[Sample] Spring break trip planning", "Fictional test content. Group trips: worth it or a logistical disaster?", "events", 23, 6, 140000],
];

const otherPosts: Array<[string, string, string, string | null, number, number, number]> = [
  ["purdue-university", "[Sample] Purdue board test post", "Fictional test content for another university board.", "general", 11, 1, 200],
  ["ohio-state-university", "[Sample] Ohio State board test post", "Fictional test content for another university board.", "rush", 7, 0, 1500],
  ["university-of-michigan", "[Sample] Michigan board test post", "Fictional test content for another university board.", "general", 4, 1, 5000],
  ["university-of-alabama", "[Sample] Alabama board test post", "Fictional test content for another university board.", "sororities", 19, 2, 700],
];

export const fixturePosts: FixturePost[] = [
  ...iuPosts.map(([title, body, category, up, down, minutesAgo], i) => ({
    id: `iu${String(i + 1).padStart(3, "0")}`,
    school: IU,
    title,
    body,
    category,
    up,
    down,
    minutesAgo,
    locked: title.startsWith("[Sample] Locked"),
  })),
  ...otherPosts.map(([school, title, body, category, up, down, minutesAgo], i) => ({
    id: `x${String(i + 1).padStart(3, "0")}`,
    school,
    title,
    body,
    category,
    up,
    down,
    minutesAgo,
  })),
];

export type FixtureComment = {
  id: string;
  postId: string;
  parentId: string | null;
  body: string;
  score: number;
  minutesAgo: number;
  removed?: boolean;
};

const commentBodies = [
  "Sample reply. Go early in the week, it's way less chaotic.",
  "Sample reply. Disagree, the weekend is when you actually get to talk to people.",
  "Sample reply. Depends on the house honestly.",
  "Sample reply. This is the right answer.",
  "Sample reply. Source? Not saying you're wrong, just curious.",
  "Sample reply. Agreed, and nobody talks about this enough.",
  "Sample reply. Strongly disagree but respect the take.",
  "Sample reply. Bumping this because I have the same question.",
];

function commentsFor(postId: string, count: number, baseMinutes: number): FixtureComment[] {
  const out: FixtureComment[] = [];
  for (let i = 0; i < count; i++) {
    const id = `${postId}-c${i + 1}`;
    // every third comment replies to the previous top-level comment; every fifth nests one deeper
    const parentId = i % 3 === 1 ? out[i - 1]?.id ?? null : i % 5 === 2 ? out[i - 1]?.id ?? null : null;
    out.push({
      id,
      postId,
      parentId,
      body: commentBodies[(i + postId.length) % commentBodies.length],
      score: ((i * 7 + 3) % 23) - 4,
      minutesAgo: Math.max(1, baseMinutes - (count - i) * 3),
      removed: postId === "iu001" && i === 4,
    });
  }
  return out;
}

export const fixtureComments: FixtureComment[] = fixturePosts.flatMap((p, idx) =>
  commentsFor(p.id, (idx * 5) % 13, p.minutesAgo),
);

export type FixtureOrg = {
  id: string;
  school: string;
  kind: OrgKind;
  name: string;
  up: number;
  down: number;
};

const sampleLetters = ["Alpha", "Beta", "Gamma", "Delta", "Epsilon", "Zeta", "Eta", "Theta", "Iota", "Kappa", "Lambda", "Mu"];

export const fixtureOrgs: FixtureOrg[] = [
  ...sampleLetters.map((l, i) => ({
    id: `f${i + 1}`,
    school: IU,
    kind: "fraternity" as const,
    name: `Sample Fraternity ${l}`,
    up: [180, 140, 22, 95, 60, 9, 210, 75, 40, 130, 5, 88][i],
    down: [40, 60, 2, 20, 45, 1, 90, 15, 38, 25, 2, 70][i],
  })),
  ...sampleLetters.slice(0, 10).map((l, i) => ({
    id: `s${i + 1}`,
    school: IU,
    kind: "sorority" as const,
    name: `Sample Sorority ${l}`,
    up: [160, 120, 85, 14, 200, 66, 48, 110, 30, 7][i],
    down: [30, 50, 20, 1, 70, 30, 20, 18, 25, 3][i],
  })),
];
