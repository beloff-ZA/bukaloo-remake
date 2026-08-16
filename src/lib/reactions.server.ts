import { getAdminClient } from "./analytics.server";

export interface AmeenState {
  count: number;
  reacted: boolean;
}

const VISITOR_RE = /^[A-Za-z0-9_-]{8,64}$/;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Lightweight in-process throttle so repeated taps never hammer the database. */
const lastWrite = new Map<string, number>();
const WRITE_THROTTLE_MS = 1500;

function valid(contentItemId: string, visitorId: string | null | undefined) {
  return UUID_RE.test(contentItemId) && Boolean(visitorId && VISITOR_RE.test(visitorId));
}

async function readState(
  contentItemId: string,
  visitorId: string | null,
): Promise<AmeenState> {
  const supabaseAdmin = await getAdminClient();
  const [{ count }, mine] = await Promise.all([
    supabaseAdmin
      .from("content_reactions")
      .select("id", { count: "exact", head: true })
      .eq("content_item_id", contentItemId)
      .eq("reaction_type", "ameen"),
    visitorId
      ? supabaseAdmin
          .from("content_reactions")
          .select("id")
          .eq("content_item_id", contentItemId)
          .eq("reaction_type", "ameen")
          .eq("anonymous_visitor_id", visitorId)
          .maybeSingle()
      : Promise.resolve({ data: null }),
  ]);
  return { count: count ?? 0, reacted: Boolean(mine.data) };
}

/** Public aggregate only — never exposes rows or visitor identifiers. */
export async function getAmeenState(
  contentItemId: string,
  visitorId?: string | null,
): Promise<AmeenState> {
  if (!UUID_RE.test(contentItemId)) return { count: 0, reacted: false };
  const visitor = visitorId && VISITOR_RE.test(visitorId) ? visitorId : null;
  return readState(contentItemId, visitor);
}

/**
 * Record one Ameen for an anonymous visitor. Persistent by design: a repeat tap
 * returns the existing state instead of toggling or double-counting.
 */
export async function addAmeen(
  contentItemId: string,
  visitorId: string,
): Promise<AmeenState & { alreadyReacted: boolean }> {
  if (!valid(contentItemId, visitorId)) {
    return { count: 0, reacted: false, alreadyReacted: false };
  }

  const throttleKey = `${contentItemId}:${visitorId}`;
  const now = Date.now();
  const previous = lastWrite.get(throttleKey);
  if (previous && now - previous < WRITE_THROTTLE_MS) {
    const state = await readState(contentItemId, visitorId);
    return { ...state, alreadyReacted: true };
  }
  lastWrite.set(throttleKey, now);
  if (lastWrite.size > 5000) lastWrite.clear();

  const supabaseAdmin = await getAdminClient();

  // Only approved/published content can be reacted to.
  const { data: item } = await supabaseAdmin
    .from("content_items")
    .select("id, status")
    .eq("id", contentItemId)
    .maybeSingle();
  if (!item || (item.status !== "approved" && item.status !== "published")) {
    return { count: 0, reacted: false, alreadyReacted: false };
  }

  const before = await readState(contentItemId, visitorId);
  if (before.reacted) return { ...before, alreadyReacted: true };

  const { error } = await supabaseAdmin.from("content_reactions").insert({
    content_item_id: contentItemId,
    reaction_type: "ameen",
    anonymous_visitor_id: visitorId,
  });
  // A unique-violation simply means the visitor already said Ameen.
  if (error && error.code !== "23505") {
    console.error("ameen insert failed", error.message);
    return { ...before, alreadyReacted: false };
  }

  const after = await readState(contentItemId, visitorId);
  return { ...after, alreadyReacted: Boolean(error) };
}
