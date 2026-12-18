import { createClient } from "@supabase/supabase-js";

let client;

function getSupabaseClient() {
  if (client) return client;

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_KEY;

  if (!url || !key) {
    throw new Error(
      "Supabase is not configured. Set SUPABASE_URL and SUPABASE_KEY in the environment.",
    );
  }

  client = createClient(url, key);
  return client;
}

// Create the client on first use so Next.js can collect routes during a build
// without needing production database credentials at build time.
export const supabase = new Proxy(
  {},
  {
    get(_target, property) {
      const instance = getSupabaseClient();
      const value = Reflect.get(instance, property, instance);
      return typeof value === "function" ? value.bind(instance) : value;
    },
  },
);
