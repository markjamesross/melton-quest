// SPIKE ONLY. In-memory counters reset when the server restarts and are not shared
// between server instances. Task T3.2 and T3.5 replace this with the Amplify Postgres counters.
const DAILY_TOTAL = 200;
const DAILY_PER_VISITOR = 20;

let day = "";
let total = 0;
const perVisitor = new Map<string, number>();

export function allow(visitorId: string): boolean {
  const today = new Date().toISOString().slice(0, 10);
  if (today !== day) {
    day = today;
    total = 0;
    perVisitor.clear();
  }
  const used = perVisitor.get(visitorId) ?? 0;
  if (total >= DAILY_TOTAL || used >= DAILY_PER_VISITOR) return false;
  total += 1;
  perVisitor.set(visitorId, used + 1);
  return true;
}
