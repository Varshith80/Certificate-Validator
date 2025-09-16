import express from 'express';
import cors from 'cors';
import crypto from 'crypto';
import { Low } from 'lowdb';
import { JSONFile } from 'lowdb/node';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());

// Database setup (persistent JSON ledger)
const adapter = new JSONFile('db.json');
const db = new Low(adapter, { certificates: [] }); // ✅ fixed



async function initDb() {
  try {
    await db.read();
  } catch (e) {
    console.warn('⚠️ db.json was empty or invalid. Resetting with default data...');
  }

  db.data ||= { certificates: [] };
  await db.write();
}

function makeHash({ studentName, course, university, graduationYear, grade, timestamp }) {
  const data = JSON.stringify({ studentName, course, university, graduationYear, grade, timestamp });
  return crypto.createHash('sha256').update(data).digest('hex');
}

// Add certificate
app.post('/api/certificates', async (req, res) => {
  const { studentName, course, department = '', university, graduationYear, grade } = req.body;
  if (!studentName || !course || !university || !graduationYear || !grade) {
    return res.status(400).json({ error: 'Missing fields' });
  }
  const timestamp = new Date().toISOString();
  const blockchainHash = makeHash({ studentName, course, university, graduationYear, grade, timestamp });
  const certificate = {
    id: `cert_${Date.now()}`,
    studentName,
    course,
    department,
    university,
    graduationYear,
    grade,
    issueDate: timestamp.split('T')[0],
    blockchainHash,
    blockNumber: db.data.certificates.length + 15000001,
    timestamp,
    issuer: `${university} Admin`
  };
  db.data.certificates.push(certificate);
  await db.write();
  res.json(certificate);
});

// Get certificates (all or by query params)
app.get('/api/certificates', async (req, res) => {
  await db.read();
  let results = db.data.certificates;
  if (Object.keys(req.query).length > 0) {
    results = results.filter(cert =>
      Object.entries(req.query).every(([k, v]) => String(cert[k]) === String(v))
    );
  }
  res.json(results);
});

// Get certificate by id or hash
app.get('/api/certificates/:idOrHash', async (req, res) => {
  await db.read();
  const found = db.data.certificates.find(c =>
    c.id === req.params.idOrHash || c.blockchainHash === req.params.idOrHash
  );
  if (!found) return res.status(404).json({ error: 'Not found' });
  res.json(found);
});

const PORT = 3000;
(async () => {
  await initDb();
  app.listen(PORT, () => console.log(`Ledger API running at http://localhost:${PORT}`));
})();
