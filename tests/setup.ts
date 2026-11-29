import fs from 'fs';
import path from 'path';
import os from 'os';

// Test Isolation and Safety Guard
// Enforces that tests never touch a production database or overwrite production data
const testDataDir = path.join(os.tmpdir(), 'dukaansaathi-tests');
if (!fs.existsSync(testDataDir)) {
  fs.mkdirSync(testDataDir, { recursive: true });
}
const testDataFile = path.join(
  testDataDir,
  `dukaansaathi-test-${Date.now()}-${Math.random().toString(36).substring(2, 7)}.json`
);

// If real data exists, copy it to the temp file so tests have baseline seed data
const realDataFile = path.join(process.cwd(), 'data', 'dukaansaathi.json');
if (fs.existsSync(realDataFile)) {
  fs.copyFileSync(realDataFile, testDataFile);
}

process.env.DATA_FILE_PATH = testDataFile;

process.on('exit', () => {
  try {
    if (fs.existsSync(testDataFile)) {
      fs.unlinkSync(testDataFile);
    }
  } catch {
    // ignore
  }
});

if (process.env.TEST_DATABASE_URL) {
  process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
}

export function enforceTestDatabaseIsolation(): void {
  const dbUrl = process.env.DATABASE_URL;
  if (!dbUrl) return;

  const urlLower = dbUrl.toLowerCase();
  const isLocal = urlLower.includes('localhost') || urlLower.includes('127.0.0.1');
  const isTestDb = urlLower.includes('test');

  if (!isLocal && !isTestDb) {
    throw new Error(
      `TEST ISOLATION GUARD: Refusing to run tests against non-local or non-test database "${dbUrl}". ` +
      `DATABASE_URL must point to localhost or include "test" in the database name.`
    );
  }
}

// Execute isolation check immediately upon module load
enforceTestDatabaseIsolation();
