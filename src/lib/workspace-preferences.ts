import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

export interface WorkspacePreferences {
  pinnedProductIds: string[];
  recentProductIds: string[];
  pinnedMetricKeys: string[];
}

const DEFAULT_PREFS: WorkspacePreferences = {
  pinnedProductIds: [],
  recentProductIds: [],
  pinnedMetricKeys: ["total_products", "total_views", "sessions_this_month", "storefront_embeds"],
};

export function loadWorkspacePreferences(user: User | null | undefined): WorkspacePreferences {
  const raw = (user?.user_metadata as any)?.easibie_workspace;
  if (!raw || typeof raw !== "object") return DEFAULT_PREFS;
  return {
    pinnedProductIds: Array.isArray(raw.pinnedProductIds) ? raw.pinnedProductIds : [],
    recentProductIds: Array.isArray(raw.recentProductIds) ? raw.recentProductIds : [],
    pinnedMetricKeys: Array.isArray(raw.pinnedMetricKeys) ? raw.pinnedMetricKeys : DEFAULT_PREFS.pinnedMetricKeys,
  };
}

export async function saveWorkspacePreferences(
  next: WorkspacePreferences,
): Promise<WorkspacePreferences> {
  const { error } = await supabase.auth.updateUser({
    data: { easibie_workspace: next },
  });
  if (error) throw error;
  return next;
}

export async function togglePinnedProduct(
  user: User | null | undefined,
  productId: string,
): Promise<WorkspacePreferences> {
  const cur = loadWorkspacePreferences(user);
  const exists = cur.pinnedProductIds.includes(productId);
  const pinnedProductIds = exists
    ? cur.pinnedProductIds.filter((id) => id !== productId)
    : [productId, ...cur.pinnedProductIds].slice(0, 12);
  return saveWorkspacePreferences({ ...cur, pinnedProductIds });
}

export async function recordRecentProduct(
  user: User | null | undefined,
  productId: string,
): Promise<WorkspacePreferences> {
  const cur = loadWorkspacePreferences(user);
  if (cur.recentProductIds[0] === productId) return cur;
  const recentProductIds = [
    productId,
    ...cur.recentProductIds.filter((id) => id !== productId),
  ].slice(0, 8);
  return saveWorkspacePreferences({ ...cur, recentProductIds });
}
