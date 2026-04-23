const dotenv = require('dotenv');
const { chromium } = require('playwright');
dotenv.config();

(async () => {
  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext();
  const page = await context.newPage();

  try {
    console.log('--- Starting No-IP Renewal ---');

    await page.goto('https://www.noip.com/login');

    await page.fill('input[name="username"]', process.env.USERNAME);
    await page.fill('input[name="password"]', process.env.PASSWORD);

    await page.click('button[type="submit"]');
    await page.waitForURL('https://my.noip.com/');
    console.log('Logged in successfully.');

    await page.goto('https://my.noip.com/dns/records');

    let confirmedCount = 0;

    while (true) {
      const confirmButton = page.locator('button:has-text("Confirm")').first();

      if (await confirmButton.isVisible()) {
        await confirmButton.click();
        confirmedCount++;
        console.log(`Confirmed host #${confirmedCount}`);

        await page.waitForTimeout(3000);
      } else {
        break;
      }
    }

    if (confirmedCount === 0) {
      console.log('No hosts found needing renewal.');
    }

  } catch (error) {
    console.error('Error during renewal:', error);
  } finally {
    await browser.close();
    console.log('--- Process Finished ---');
  }
})();