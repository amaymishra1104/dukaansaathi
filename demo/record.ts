import { chromium } from 'playwright';
import path from 'path';
import fs from 'fs';

async function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function recordDemo() {
  const rawDir = path.resolve(process.cwd(), 'demo', 'raw');
  fs.mkdirSync(rawDir, { recursive: true });

  console.log('Launching Chromium for demo recording (1920x1080)...');
  const browser = await chromium.launch({
    headless: true, // running headless in environment
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--window-size=1920,1080',
    ],
  });

  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    recordVideo: {
      dir: rawDir,
      size: { width: 1920, height: 1080 },
    },
  });

  const page = await context.newPage();
  const startTime = Date.now();

  const elapsed = () => ((Date.now() - startTime) / 1000).toFixed(1);
  const logStep = (msg: string) => console.log(`[${elapsed()}s] ${msg}`);

  // Helper to type into manual input and submit
  async function enterQuery(text: string) {
    logStep(`Typing query: "${text}"`);
    const input = page.locator('input[placeholder*="Ya yahan likhein"]');
    await input.click();
    await input.fill('');
    // Type with visible speed
    await input.pressSequentially(text, { delay: 45 });
    await sleep(600);
    // Click send button
    const submitBtn = page.locator('button[title="Send query"]');
    await submitBtn.click();
    await sleep(1500);
  }

  // Helper to wait until a specific elapsed target second
  async function waitUntil(targetSeconds: number) {
    const current = (Date.now() - startTime) / 1000;
    const diff = targetSeconds - current;
    if (diff > 0) {
      await sleep(diff * 1000);
    }
  }

  logStep('Navigating to http://localhost:3000');
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });
  await sleep(2000);

  // SCENE 1 (0:00 - 0:34): Overview & Problem
  logStep('Scene 1: App Overview & Hero');
  await page.mouse.move(960, 200, { steps: 20 });
  await sleep(4000);
  await page.mouse.move(500, 300, { steps: 20 });
  await sleep(4000);
  await page.mouse.move(1400, 300, { steps: 20 });
  await sleep(4000);
  await waitUntil(34);

  // SCENE 2 (0:34 - 1:16): Onboarding & Dashboard Walkthrough
  logStep('Scene 2: Dashboard Walkthrough');
  // Hover over metric cards
  const metricsCards = page.locator('.grid.grid-cols-2');
  if (await metricsCards.count() > 0) {
    await metricsCards.first().scrollIntoViewIfNeeded();
  }
  await sleep(3000);

  // Scroll down smoothly to show customers
  await page.evaluate(() => window.scrollBy({ top: 400, behavior: 'smooth' }));
  await sleep(5000);

  // Scroll down further to show ledger
  await page.evaluate(() => window.scrollBy({ top: 450, behavior: 'smooth' }));
  await sleep(6000);

  // Scroll back to center voice console
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
  await sleep(3000);

  // Hover over voice assistant mic and input
  const micButton = page.locator('button[title*="Click to Speak"]');
  if (await micButton.count() > 0) {
    await micButton.first().hover();
  }
  await sleep(4000);
  await waitUntil(76);

  // SCENE 3 (1:16 - 2:03): First Happy Path: Rahul Sharma Rs 500
  logStep('Scene 3: Happy Path 1 - Rahul Sharma credit 500');
  await enterQuery('Rahul ko paanch sau rupaye udhaar de do');
  await sleep(2000);

  // Wait for confirmation modal
  const saveBtn = page.locator('button:has-text("Haan, Save Karo")');
  await saveBtn.waitFor({ state: 'visible', timeout: 5000 });
  logStep('Confirmation modal visible for Rahul Sharma ₹500 credit');
  await sleep(6000);

  // Click Save Karo
  await saveBtn.click();
  logStep('Saved transaction for Rahul Sharma');
  await sleep(5000); // Allow toast / soundbox / confetti animation

  // SCENE 3b (2:03 - 2:24): Second Happy Path: Priya Verma Rs 200 payment
  logStep('Scene 3b: Happy Path 2 - Priya Verma payment 200');
  await waitUntil(124);
  await enterQuery('Priya ne do sau rupaye diye');
  await sleep(2000);

  // Confirm Priya payment
  const saveBtn2 = page.locator('button:has-text("Haan, Save Karo")');
  await saveBtn2.waitFor({ state: 'visible', timeout: 5000 });
  logStep('Confirmation modal visible for Priya Verma ₹200 payment');
  await sleep(6000);

  await saveBtn2.click();
  logStep('Saved payment for Priya Verma');
  await sleep(4000);

  // SCENE 4 (2:24 - 3:30): Safety & Refusal to Guess
  logStep('Scene 4: Safety & Refusal to Guess');
  await waitUntil(151);

  // Negation safety
  logStep('Safety 1: Negation');
  await enterQuery('Rahul ko paanch sau udhaar nahi dena');
  await sleep(7000);

  // Direction safety
  logStep('Safety 2: Ambiguity / No verb');
  await waitUntil(170);
  await enterQuery('Rahul paanch sau');
  await sleep(8000);

  // Repeat glitch safety
  logStep('Safety 3: Repeat glitch 500 500');
  await waitUntil(188);
  await enterQuery('Rahul ko 500 500 udhaar');
  await sleep(8000);
  await waitUntil(210);

  // SCENE 5 (3:30 - 4:03): Devanagari Hindi & New Customer
  logStep('Scene 5: Devanagari Hindi & New Customer');
  // Balance query in Hindi
  await enterQuery('अमित का हिसाब बताओ');
  await sleep(4000);

  // Close the customer detail modal that opened on balance query
  const closeCustModal = page.locator('div.fixed.z-50 button:has(svg.lucide-x)');
  if (await closeCustModal.count() > 0) {
    logStep('Closing Amit Jain detail modal after viewing balance');
    await closeCustModal.first().click();
    await sleep(1500);
  }

  // New customer
  await waitUntil(228);
  await enterQuery('Naya grahak Vikram Singh ko teen sau udhaar');
  await sleep(2000);

  // Confirmation modal for new customer
  const cancelBtn = page.locator('button:has-text("Nahi, Cancel")');
  if (await cancelBtn.count() > 0) {
    await cancelBtn.first().waitFor({ state: 'visible', timeout: 5000 });
    logStep('New customer confirmation visible for Vikram Singh');
    await sleep(6000);
    await cancelBtn.first().click();
    logStep('Cancelled new customer prompt cleanly');
  }
  await sleep(2000);

  // SCENE 6 (4:03 - 4:45): Financial Integrity & Persistence
  logStep('Scene 6: Financial Integrity & Ledger');
  await waitUntil(243);

  // Scroll down to Ledger
  await page.evaluate(() => window.scrollBy({ top: 550, behavior: 'smooth' }));
  await sleep(8000);

  // Hover over transaction rows
  const tableRows = page.locator('table tbody tr');
  if (await tableRows.count() > 0) {
    await tableRows.first().hover();
    await sleep(3000);
  }
  await sleep(6000);

  // Reload page to demonstrate persistence
  logStep('Reloading page to demonstrate persistence');
  await page.reload({ waitUntil: 'networkidle' });
  await sleep(5000);

  // SCENE 7 (4:45 - 5:19): Honest Limitations, Roadmap & Closing
  logStep('Scene 7: Roadmap & Closing');
  await waitUntil(285);
  // Scroll back to top
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
  await sleep(5000);

  // Move mouse smoothly over header and features
  await page.mouse.move(960, 300, { steps: 30 });
  await sleep(8000);

  // Wait until end of narration track (approx 319 seconds)
  logStep('Waiting until final narration concludes (~319s)');
  await waitUntil(319.5);

  logStep('Recording completed. Closing page and browser context...');
  await page.close();
  await context.close();
  await browser.close();

  // Find generated video file in rawDir
  const files = fs.readdirSync(rawDir);
  const videoFile = files.find((f) => f.endsWith('.webm'));
  if (videoFile) {
    const rawPath = path.join(rawDir, videoFile);
    console.log(`Raw video saved successfully at: ${rawPath}`);
  } else {
    console.error('No raw video file found in', rawDir);
  }
}

recordDemo().catch((err) => {
  console.error('Demo recording error:', err);
  process.exit(1);
});
