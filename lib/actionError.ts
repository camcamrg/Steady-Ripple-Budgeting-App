// Turn a failed database call into a SAFE error for the browser.
//
// We log the real error on the server (where only we can see it) and throw a
// generic message, so raw Postgres / Supabase details — table names, constraint
// names, RLS denials — never reach the client. (See finding F-02 and ADR-0005.)

export function actionError(scope: string, error: unknown): never {
  console.error(`[${scope}]`, error);
  throw new Error("Something went wrong. Please try again.");
}
