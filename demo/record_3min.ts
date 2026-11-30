import { chromium } from 'playwright';
import path from 'path';
import fs from 'fs';

async function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function recordDemo3Min() {
  const rawDir = path.resolve(process.cwd(), 'demo', 'raw_3min');
  fs.mkdirSync(rawDir, { recursive: true });

  console.log('Launching Chromium for 3-minute demo recording (1920x1080)...');
  const browser = await chromium.launch({
    headless: true,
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

  async function enterQuery(text: string, typingDelay = 35) {
    logStep(`Typing query: "${text}"`);
    const input = page.locator('input[placeholder*="Ya yahan likhein"]');
    await input.click();
    await input.fill('');
    await input.pressSequentially(text, { delay: typingDelay });
    await sleep(400);
    const submitBtn = page.locator('button[title="Send query"]');
    await submitBtn.click();
    await sleep(1200);
  }

  async function waitUntil(targetSeconds: number) {
    const current = (Date.now() - startTime) / 1000;
    const diff = targetSeconds - current;
    if (diff > 0) {
      await sleep(diff * 1000);
    }
  }

  logStep('Navigating to http://localhost:3000');
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });
  await sleep(1500);

  // 0:00 - 0:15 | Scene 1: Problem & Overview
  logStep('0:00 - 0:15: Overview & Problem');
  await page.mouse.move(960, 250, { steps: 15 });
  await sleep(3000);
  await page.mouse.move(500, 320, { steps: 15 });
  await waitUntil(15);

  // 0:15 - 0:45 | Scene 2 & 3: Happy Path Transactions
  logStep('0:15 - 0:45: Happy Path 1 - Rahul Sharma ₹500 credit');
  await enterQuery('Rahul ko paanch sau rupaye udhaar de do');

  // Confirmation card visible
  const saveBtn = page.locator('button:has-text("Haan, Save Karo")');
  await saveBtn.waitFor({ state: 'visible', timeout: 5000 });
  logStep('Confirmation modal visible for Rahul Sharma ₹500');
  await waitUntil(28);

  // Save transaction
  await saveBtn.click();
  logStep('Saved credit for Rahul Sharma');
  await sleep(3500);

  // Second transaction: Priya payment
  logStep('Happy Path 2 - Priya repayment ₹200');
  await waitUntil(43);
  await enterQuery('Priya ne do sau rupaye wapas kar diye');

  const saveBtn2 = page.locator('button:has-text("Haan, Save Karo")');
  await saveBtn2.waitFor({ state: 'visible', timeout: 5000 });
  logStep('Confirmation modal visible for Priya Verma ₹200 payment');
  await sleep(3500);
  await saveBtn2.click();
  logStep('Saved payment for Priya Verma');
  await sleep(2500);

  // 0:45 - 1:50 | Scene 4: Safety (Main Segment)
  logStep('0:45 - 1:50: Safety - Entry 1: Rahul ko ek hazaar udhaar');
  await waitUntil(56);
  await enterQuery('Rahul ko ek hazaar udhaar');

  // Cancel or confirm
  const cancelBtn = page.locator('button:has-text("Nahi, Cancel")');
  if (await cancelBtn.count() > 0) {
    await cancelBtn.first().waitFor({ state: 'visible', timeout: 5000 });
    await sleep(2500);
    await cancelBtn.first().click();
    logStep('Cancelled 1000 credit demo to keep ledger clean');
  }

  // Safety 2: Negation "Rahul ne 500 wapas nahi kiye"
  logStep('Safety 2: Negation "Rahul ne 500 wapas nahi kiye"');
  await waitUntil(68);
  await enterQuery('Rahul ne 500 wapas nahi kiye');
  await sleep(4000);

  // Safety 3: Multi-target "Sunita ko 100 aur Amit ko 200 udhaar"
  logStep('Safety 3: Multi-target "Sunita ko 100 aur Amit ko 200 udhaar"');
  await waitUntil(80);
  await enterQuery('Sunita ko 100 aur Amit ko 200 udhaar');
  await sleep(4000);

  // Safety 4: Verbless "Rahul 500"
  logStep('Safety 4: Verbless "Rahul 500"');
  await waitUntil(92);
  await enterQuery('Rahul 500');
  await sleep(4000);

  // Safety 5: Glitch repeat "Rahul ko 500 500 udhaar"
  logStep('Safety 5: Glitch repeat "Rahul ko 500 500 udhaar"');
  await waitUntil(104);
  await enterQuery('Rahul ko 500 500 udhaar');
  await sleep(4000);

  // Safety 6: Devanagari Hindi "अमित का हिसाब बताओ"
  logStep('Safety 6: Devanagari Hindi "अमित का हिसाब बताओ"');
  await waitUntil(118);
  await enterQuery('अमित का हिसाब बताओ');
  await sleep(3500);

  // Close customer modal
  const closeCustModal = page.locator('div.fixed.z-50 button:has(svg.lucide-x)');
  if (await closeCustModal.count() > 0) {
    logStep('Closing Amit Jain detail modal');
    await closeCustModal.first().click();
    await sleep(1000);
  }

  // 1:50 - 2:25 | Financial Integrity
  logStep('1:50 - 2:25: Financial Integrity & Persistence');
  await waitUntil(128);

  // Scroll down to Ledger
  await page.evaluate(() => window.scrollBy({ top: 550, behavior: 'smooth' }));
  await sleep(5000);

  // Hover over transaction row
  const tableRows = page.locator('table tbody tr');
  if (await tableRows.count() > 0) {
    await tableRows.first().hover();
    await sleep(3000);
  }

  // Reload page to show persistence
  await waitUntil(142);
  logStep('Reloading page to demonstrate persistence');
  await page.reload({ waitUntil: 'networkidle' });
  await sleep(4000);

  // 2:25 - 2:51 | Docker, Limits & Close
  logStep('2:25 - 2:51: Docker one-command start & repo URL');
  await waitUntil(155);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
  await sleep(3000);
  await page.mouse.move(960, 300, { steps: 20 });

  // Wait until end of narration track (171.5 seconds)
  logStep('Waiting until final narration concludes (~171.5s)');
  await waitUntil(171.5);

  logStep('Recording completed. Closing page and browser context...');
  await page.close();
  await context.close();
  await browser.close();

  const files = fs.readdirSync(rawDir);
  const videoFile = files.find((f) => f.endsWith('.webm'));
  if (videoFile) {
    const rawPath = path.join(rawDir, videoFile);
    console.log(`Raw 3-minute video saved successfully at: ${rawPath}`);
  } else {
    console.error('No raw video file found in', rawDir);
  }
}

recordDemo3Min().catch((err) => {
  console.error('Demo recording error:', err);
  process.exit(1);
});
