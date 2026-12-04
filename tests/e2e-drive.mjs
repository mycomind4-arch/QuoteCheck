// Real-browser end-to-end check. Usage: node tests/e2e-drive.mjs (server on :3100)
import puppeteer from "puppeteer-core";
const OUT = process.env.SHOTS ?? "/app/conversations/6a926e0a37eeb0c50d3326ac/";
const b = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", headless: "new", args: ["--no-sandbox", "--disable-gpu"] });
const p = await b.newPage();
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
p.on("response", (r) => { if (r.status() >= 400) errors.push(r.status() + " " + r.url()); });
await p.setViewport({ width: 1360, height: 900 });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const click = (label) => p.evaluate((l) => [...document.querySelectorAll("button")].find((b) => b.textContent.trim().startsWith(l)).click(), label);

for (const name of ["QuickFix Roofing", "Summit Roofing Co."]) {
  await p.goto("http://127.0.0.1:8799/", { waitUntil: "networkidle0" });
  await click(name); await p.waitForSelector("#ledger"); await sleep(1500);
  const r = await p.evaluate(() => ({
    score: document.querySelector("[aria-label^='Trust score']")?.getAttribute("aria-label"),
    titles: [...document.querySelectorAll("#findings h3")].map((h) => h.textContent),
  }));
  console.log("\n==", name, "==\n", r.score, "\n" + r.titles.map((t) => "  - " + t).join("\n"));
}

await p.goto("http://127.0.0.1:8799/", { waitUntil: "networkidle0" });
await click("Compare all three"); await p.waitForSelector("#compare"); await sleep(1800);
const c = await p.evaluate(() => document.querySelector("#compare").innerText);
console.log("\n== COMPARE ==\n" + c.slice(0, 1800));
await p.screenshot({ path: OUT + "s5-compare.png" });
console.log("\nERRORS:", errors.length ? errors : "none");
await b.close();
