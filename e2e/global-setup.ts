/**
 * Playbook (from the E2E diagram): reset + seed Test Data through the BE API.
 * Runs once before the test suite. The API must be up (Playwright's webServer
 * waits on /health before globalSetup runs).
 */
const API_URL = process.env.API_URL ?? 'http://localhost:3001';

async function post(path: string) {
  const res = await fetch(`${API_URL}${path}`, { method: 'POST' });
  if (!res.ok) throw new Error(`${path} failed: ${res.status} ${await res.text()}`);
  return res.json();
}

export default async function globalSetup() {
  await post('/test/reset');
  const seeded = await post('/test/seed');
  console.log(`[playbook] Test Data seeded:`, seeded);
}
