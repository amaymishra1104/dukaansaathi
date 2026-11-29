import { resetDemoData, getCustomers, getShopSettings, getPgPool } from '../lib/db';

async function main() {
  console.log('Seeding DukaanSaathi database...');
  const pool = getPgPool();
  if (pool) {
    console.log('Target: PostgreSQL Database (DATABASE_URL)');
  } else {
    console.log('Target: Local persistent store (data/dukaansaathi.json)');
  }

  await resetDemoData('default-shop');

  const settings = await getShopSettings('default-shop');
  const customers = await getCustomers(undefined, 'default-shop');

  console.log(`✓ Default shop seeded: "${settings.shopName}" (Shopkeeper: ${settings.shopkeeperName})`);
  console.log(`✓ Seeded ${customers.length} demo customers with opening ledger balances:`);
  for (const c of customers) {
    console.log(`  - ${c.name} (${c.phone || 'No phone'}): ₹${(c.balancePaise / 100).toLocaleString('en-IN')}`);
  }
  console.log('Database seeding successfully completed.');
  process.exit(0);
}

main().catch((err) => {
  console.error('Seeding failed:', err);
  process.exit(1);
});
