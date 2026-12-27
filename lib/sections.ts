/* Reads which member sections are open, fresh on every request (no cache), so a switch in /admin is seen by members
   on their next page load. Members get only open sections from the database; admins and leaders get all six rows. */
import type { SupabaseClient } from "@supabase/supabase-js";
import { isOpen, openSlugs, parseSections, type Section } from "./content.ts";

export async function loadSections(supabase: SupabaseClient): Promise<Section[]> {
  try {
    const { data, error } = await supabase.rpc("member_sections");
    if (error) return [];
    return parseSections(data);
  } catch {
    return [];
  }
}

/** For a member page: is this section open for the viewer? (Admins and leaders also see only open ones as pages.) */
export async function sectionOpen(supabase: SupabaseClient, slug: string): Promise<boolean> {
  return isOpen(await loadSections(supabase), slug);
}

export { openSlugs };
