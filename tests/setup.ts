// Test Isolation and Safety Guard
// Enforces that tests never touch a production database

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
