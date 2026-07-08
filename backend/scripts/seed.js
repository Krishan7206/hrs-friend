/**
 * Seed script — creates demo accounts by calling the running backend API.
 * Works with both real MongoDB and the in-memory dev fallback.
 *
 * Usage:
 *   node backend/scripts/seed.js
 *   (backend must already be running on PORT 5000)
 *
 * Demo accounts:
 *   admin@demo.com      / Admin123    (Admin)
 *   hr@demo.com         / HrManager1  (HR Manager)
 *   recruiter@demo.com  / Recruit123  (Recruiter)
 *   employee@demo.com   / Employee1   (Employee)
 */

const http = require('http');

const BASE_URL = process.env.BACKEND_URL || 'http://localhost:5000';
const API      = `${BASE_URL}/api/v1`;

const DEMO_USERS = [
  { firstName: 'Admin',  lastName: 'User',      email: 'admin@demo.com',     password: 'Admin123',   role: 'Admin'      },
  { firstName: 'HR',     lastName: 'Manager',   email: 'hr@demo.com',        password: 'HrManager1', role: 'HR Manager' },
  { firstName: 'Jane',   lastName: 'Recruiter', email: 'recruiter@demo.com', password: 'Recruit123', role: 'Recruiter'  },
  { firstName: 'John',   lastName: 'Employee',  email: 'employee@demo.com',  password: 'Employee1',  role: 'Employee'   },
];

function post(path, body) {
  return new Promise((resolve, reject) => {
    const data    = JSON.stringify(body);
    const url     = new URL(path, BASE_URL);
    const options = {
      hostname: url.hostname,
      port:     url.port || 80,
      path:     url.pathname,
      method:   'POST',
      headers:  { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) },
    };

    const req = http.request(options, (res) => {
      let raw = '';
      res.on('data', (chunk) => (raw += chunk));
      res.on('end', () => {
        try { resolve({ status: res.statusCode, body: JSON.parse(raw) }); }
        catch { resolve({ status: res.statusCode, body: raw }); }
      });
    });
    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

async function seed() {
  console.log(`\n🌱  Seeding demo accounts via ${API}/auth/register ...\n`);

  let created = 0, skipped = 0, failed = 0;

  for (const user of DEMO_USERS) {
    try {
      const res = await post(`${API}/auth/register`, user);
      if (res.status === 201) {
        console.log(`  ✅  Created   ${user.email}  [${user.role}]`);
        created++;
      } else if (res.status === 409 || res.body?.message?.includes('already')) {
        console.log(`  ⏭  Skipped   ${user.email} (already exists)`);
        skipped++;
      } else {
        console.log(`  ❌  Failed    ${user.email} → ${res.status}: ${res.body?.message || JSON.stringify(res.body)}`);
        failed++;
      }
    } catch (err) {
      console.log(`  ❌  Error     ${user.email} → ${err.message}`);
      failed++;
    }
  }

  console.log(`\n📊  Summary: ${created} created, ${skipped} skipped, ${failed} failed.\n`);

  if (failed > 0) {
    console.log('⚠️   Make sure the backend is running: npm run dev (in /backend)\n');
    process.exit(1);
  }
}

seed().catch((err) => {
  console.error('\n❌  Seed failed:', err.message);
  console.log('⚠️   Make sure the backend is running on port 5000 first.\n');
  process.exit(1);
});
