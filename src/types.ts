export type StarSystemType = 'home' | 'star' | 'unknown';

export interface StarSystem {
  id: string;
  name: string;
  /** Fictional map coordinates, roughly light-years with Sol at the origin. */
  x: number;
  y: number;
  type: StarSystemType;
  /** First book the system appears in — used by the spoiler cap. */
  firstBook?: number;
  /** 'offmap' systems render in the gutter overlay, not at their x/y coords. */
  region?: 'galaxy' | 'offmap';
}

export type EntityKind = 'bob' | 'human' | 'alien';

export interface Bob {
  id: string;
  name: string;
  kind: EntityKind;
  /** id of the Bob that cloned this one; null when original or unknown. */
  parentId: string | null;
  /** Clone-tree depth; null when the books don't say. */
  generation: number | null;
  firstAppears: TimePoint;
  aliases?: { name: string; fromBook: number }[];
}

export type Month =
  | 'Jan' | 'Feb' | 'Mar' | 'Apr' | 'May' | 'Jun'
  | 'Jul' | 'Aug' | 'Sep' | 'Oct' | 'Nov' | 'Dec';

/**
 * A point in the story timeline. Ordered by in-universe date (year, month) —
 * book chapters are NOT chronological (POV threads interleave) — with
 * (book, chapter) as tiebreaker and display label.
 */
export interface TimePoint {
  year: number;
  month?: Month;
  book: number;
  /** Part within a book, for books whose chapter numbering restarts (Book 4). */
  part?: number;
  chapter: number;
}

export type EventType =
  | 'clone'
  | 'arrival'
  | 'departure'
  | 'in-flight'
  | 'battle'
  | 'discovery'
  | 'stationed';

export interface TimelineEvent {
  id: string;
  year: number;
  month?: Month;
  book: number;
  part?: number;
  chapter: number;
  bobIds: string[];
  type: EventType;
  locationId: string | null;
  description: string;
}

export type IntervalStatus = 'stationed' | 'in-flight' | 'destroyed' | 'unknown';

/**
 * Where a Bob is between two timeline points.
 * `to: null` means the interval is open-ended (still true at the end of seeded data).
 */
export interface LocationInterval {
  bobId: string;
  from: TimePoint;
  to: TimePoint | null;
  status: IntervalStatus;
  /** Set when stationed. */
  locationId: string | null;
  /** Set when in-flight. */
  originId: string | null;
  destinationId: string | null;
}

/** Result of resolving a Bob's whereabouts at a selected timeline point. */
export interface ResolvedBobLocation {
  bobId: string;
  status: IntervalStatus;
  /** System the Bob is at (stationed) — null when in-flight or unknown. */
  locationId: string | null;
  originId: string | null;
  destinationId: string | null;
  /** 0..1 progress along origin→destination when in-flight. */
  progress: number | null;
  /** True if the Bob exists (firstAppears ≤ selected point). */
  exists: boolean;
}

export interface MapFilters {
  showTravelPaths: boolean;
  lineageOnly: boolean;
  showLabels: boolean;
  showEvents: boolean;
}

export type Selection =
  | { kind: 'bob'; id: string }
  | { kind: 'system'; id: string }
  | null;
