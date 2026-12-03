// Picks the database: Supabase if configured, otherwise memory (local testing)
import * as mem from "./memory";
import * as sb from "./supabase";
const s = () => (process.env.SUPABASE_URL ? sb : mem);
export const checkIn = (...a) => s().checkIn(...a);
export const countFor = (...a) => s().countFor(...a);
export const countsFor = (...a) => s().countsFor(...a);
export const topTitles = (...a) => s().topTitles(...a);
