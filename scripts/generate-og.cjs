// Render the real product asset and brand logo into a share card.
// Run: node scripts/generate-og.cjs (requires installed Chrome).
const { chromium } = require("playwright");
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const data = (file, mime) =>
  `data:${mime};base64,${fs.readFileSync(path.join(root, file)).toString("base64")}`;
(async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const page = await browser.newPage({
      viewport: { width: 1200, height: 630 },
      deviceScaleFactor: 1,
    });
    await page.setContent(`<!doctype html><html lang="pl"><meta charset="utf-8"><style>
 @font-face{font-family:Geist;src:url('${data("public/fonts/geist-latin-variable.woff2", "font/woff2")}');font-weight:100 900}
 *{box-sizing:border-box}body{margin:0;width:1200px;height:630px;overflow:hidden;background:#E6F2FD;font-family:Geist,sans-serif;color:#334155}
 .logo{position:absolute;left:60px;top:48px;width:220px;height:auto}
 .label{position:absolute;left:62px;top:153px;color:#0362BC;font-size:17px;font-weight:600;letter-spacing:2px}
 h1{position:absolute;left:60px;top:193px;margin:0;font-size:53px;line-height:1.08;letter-spacing:-2px;font-weight:600;width:440px}
 h1 span{color:#047BEB}.description{position:absolute;left:62px;top:383px;font-size:23px;line-height:1.45;margin:0;width:400px}
 .screen{position:absolute;left:520px;top:160px;width:646px;padding:10px;background:white;border:1px solid #CDE5FB;border-radius:18px;box-shadow:0 20px 60px #02315e20}
 .screen img{display:block;width:624px;height:351px;border-radius:8px}
 .trial{position:absolute;left:62px;bottom:52px;color:white;background:#047BEB;border-radius:10px;padding:14px 22px;font-size:21px;font-weight:600}
 .url{position:absolute;right:46px;bottom:60px;color:#0362BC;font-size:22px;font-weight:500}
 </style><body><img class="logo" src="${data("public/brand/usterka-dark.svg", "image/svg+xml")}" alt="Usterka.net"><div class="label">SYSTEM CMMS</div><h1>Serwis i zgłoszenia.<br><span>W jednym miejscu.</span></h1><p class="description">Zgłoszenia, urządzenia<br>i przeglądy pod kontrolą.</p><div class="screen"><img src="${data("public/hero/active-issues-pl-optimized.svg", "image/svg+xml")}" alt="Rzeczywisty widok zgłoszeń w Usterce"></div><div class="trial">Wypróbuj przez 14 dni</div><div class="url">usterka.net</div></body></html>`);
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].map((i) => i.decode()));
    });
    await page.screenshot({
      path: path.join(root, "public/og/usterka-home.jpg"),
      type: "jpeg",
      quality: 90,
    });
  } finally {
    await browser.close();
  }
})();
