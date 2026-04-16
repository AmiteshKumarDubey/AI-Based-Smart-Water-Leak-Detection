const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  await page.setViewport({width: 1440, height: 900});
  await page.goto('http://localhost:5173/', {waitUntil: 'networkidle2'});
  await page.waitForTimeout(3000);
  await page.screenshot({path: 'dashboard_screenshot.png', fullPage: true});
  await browser.close();
})();
