import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

const supabaseUrl = "https://tlzjelfeftvstxtszfrv.supabase.co";
const supabasePublishableKey = "sb_publishable_idGzVON_DRYiHbSnAv3EWQ_GPBLFt4s";

export const supabase = createClient<Database>(supabaseUrl, supabasePublishableKey, {
  auth: { flowType: "pkce" }
});
