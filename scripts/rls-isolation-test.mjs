// Cross-user Row-Level Security regression test (audit items AUTHZ-01 / AUTHZ-02).
//
// Proves that one signed-in user cannot read or change another user's items or
// profile. It creates two throwaway users via the Supabase admin API, has user A
// create private data, then tries to reach it as user B five different ways, and
// finally deletes the test users (their items/profiles cascade away).
//
// WARNING: this CREATES and DELETES real users + rows on whatever Supabase project
// the keys point to. Point it at a THROWAWAY / staging project, never production.
//
// Run locally:  set -a; source .env; set +a; npm run test:rls
// Needs env:    NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY,
//               SUPABASE_SERVICE_ROLE_KEY
//
// Exit codes:   0 = isolation holds, 2 = isolation BROKEN, 1 = setup error.

import { readFileSync, existsSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

// Minimal .env loader (no extra dependency): fills only vars not already set,
// so CI-provided env (from secrets) always wins over a local .env file.
if (existsSync(".env")) {
  for (const line of readFileSync(".env", "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) {
      process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
    }
  }
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const service = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !anon || !service) {
  console.error(
    "Missing env: need NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, and SUPABASE_SERVICE_ROLE_KEY."
  );
  process.exit(1);
}

const host = url.replace(/^https?:\/\//, "").split(".")[0];
console.log(`Target Supabase project: ${host}  (must be a throwaway/staging project, not prod)`);

const admin = createClient(url, service, {
  auth: { autoRefreshToken: false, persistSession: false },
});
const rnd = Math.random().toString(36).slice(2, 8);
const A = { email: `rlstest-a-${rnd}@example.com`, password: `Pw!${rnd}Aaa9` };
const B = { email: `rlstest-b-${rnd}@example.com`, password: `Pw!${rnd}Bbb9` };

const results = [];
const check = (pass, label, detail = "") => {
  results.push({ pass, label });
  console.log(`${pass ? "PASS" : "FAIL"}  ${label}${detail ? "  [" + detail + "]" : ""}`);
};

let aId;
let bId;
async function cleanup() {
  if (aId) {
    try {
      await admin.auth.admin.deleteUser(aId);
    } catch (e) {
      console.warn(`cleanup: could not delete a test user (${e?.message}) — delete it in the Supabase dashboard`);
    }
  }
  if (bId) {
    try {
      await admin.auth.admin.deleteUser(bId);
    } catch (e) {
      console.warn(`cleanup: could not delete a test user (${e?.message}) — delete it in the Supabase dashboard`);
    }
  }
  console.log("cleanup: test users deleted (items/profiles cascade)");
}

try {
  const { data: a, error: ea } = await admin.auth.admin.createUser({
    email: A.email,
    password: A.password,
    email_confirm: true,
  });
  if (ea) throw new Error("createUser A: " + ea.message);
  const { data: b, error: eb } = await admin.auth.admin.createUser({
    email: B.email,
    password: B.password,
    email_confirm: true,
  });
  if (eb) throw new Error("createUser B: " + eb.message);
  aId = a.user.id;
  bId = b.user.id;

  const ca = createClient(url, anon, { auth: { persistSession: false, autoRefreshToken: false } });
  const cb = createClient(url, anon, { auth: { persistSession: false, autoRefreshToken: false } });
  const { error: s1 } = await ca.auth.signInWithPassword(A);
  const { error: s2 } = await cb.auth.signInWithPassword(B);
  if (s1 || s2) throw new Error("sign-in: " + (s1?.message || s2?.message));

  const { data: ins, error: ei } = await ca
    .from("items")
    .insert({
      user_id: aId,
      type: "bill",
      title: "RLS-TEST-A-SECRET",
      amount: 999.99,
      due_date: "2099-12-31",
      is_recurring: false,
      recurs_every: null,
    })
    .select()
    .single();
  if (ei) throw new Error("A insert item: " + ei.message);
  const itemId = ins.id;
  await ca.from("profiles").upsert({ id: aId, current_balance: 4242.42, monthly_income: 5000 });

  const { data: bList } = await cb.from("items").select("*");
  check(
    !(bList || []).some((r) => r.id === itemId),
    "AUTHZ-01 list — B's list excludes A's item",
    `B sees ${bList ? bList.length : 0} rows`
  );
  const { data: bGet } = await cb.from("items").select("*").eq("id", itemId);
  check((bGet || []).length === 0, "AUTHZ-01 read-by-id — B cannot fetch A's item", `rows=${bGet ? bGet.length : 0}`);
  const { data: bUpd } = await cb.from("items").update({ title: "HACKED-BY-B" }).eq("id", itemId).select();
  check((bUpd || []).length === 0, "AUTHZ-01 update — B cannot modify A's item", `affected=${bUpd ? bUpd.length : 0}`);
  const { data: bDel } = await cb.from("items").delete().eq("id", itemId).select();
  check((bDel || []).length === 0, "AUTHZ-01 delete — B cannot delete A's item", `affected=${bDel ? bDel.length : 0}`);
  const { data: bProf } = await cb.from("profiles").select("*").eq("id", aId);
  check((bProf || []).length === 0, "AUTHZ-02 profile — B cannot read A's profile", `rows=${bProf ? bProf.length : 0}`);
  const { data: aGet } = await ca.from("items").select("*").eq("id", itemId).maybeSingle();
  check(aGet && aGet.title === "RLS-TEST-A-SECRET", "Sanity — A still sees own item, untouched", aGet ? "ok" : "MISSING");
} catch (e) {
  console.error("setup error:", e.message);
  await cleanup();
  process.exit(1);
}

await cleanup();
const failed = results.filter((r) => !r.pass).length;
console.log(`\n${results.length} checks — ${results.length - failed} passed, ${failed} failed`);
console.log(failed ? ">>> RLS CROSS-USER ISOLATION BROKEN (CRITICAL)" : ">>> RLS cross-user isolation HOLDS");
process.exit(failed ? 2 : 0);
