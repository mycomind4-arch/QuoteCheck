// Drives the real UI against the Workers runtime: paste a quote, watch AI load, verify merged findings.
import puppeteer from "puppeteer-core";
import { readFileSync } from "node:fs";
const BASE = process.env.BASE ?? "http://127.0.0.1:8799/";
const quote = JSON.parse(readFileSync("/tmp/real-quote.json", "utf8")).pages[0].lines.join("\n");
const b = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", headless: "new", args: ["--no-sandbox", "--disable-gpu"] });
const p = await b.newPage(); const errs = [];
p.on("pageerror", (e) => errs.push("PAGEERROR " + e.message));
p.on("console", (m) => { if (m.type() === "error") errs.push("CONSOLE " + m.text().slice(0, 160)); });
await p.setViewport({ width: 1360, height: 900 });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await p.goto(BASE, { waitUntil: "networkidle0" });
await p.evaluate(() => [...document.querySelectorAll("[role=tab]")].find((t) => t.textContent.includes("Paste")).click());
await p.waitForSelector("#paste");
await p.type("#paste", quote, { delay: 0 });
await p.evaluate(() => [...document.querySelectorAll("button")].find((x) => x.textContent.includes("Check this quote")).click());
await p.waitForSelector("#ledger", { timeout: 15000 });
await sleep(600);
const loading = await p.evaluate(() => !!document.querySelector("[aria-label='AI is reading your quote']"));
console.log("AI loading state visible right after analysis:", loading);
await p.screenshot({ path: "/app/conversations/6a926e0a37eeb0c50d3326ac/ai1-loading.png" });
// Done = the loading skeleton is gone AND the panel shows the provider label.
await p.waitForFunction(() => !document.querySelector("[aria-label='AI is reading your quote']") && /Cloudflare Workers AI|unavailable|could not reach/i.test(document.querySelector("aside")?.innerText ?? ""), { timeout: 90000 });
await sleep(800);
const r = await p.evaluate(() => ({
  summary: document.querySelector("aside p.font-display")?.textContent,
  badges: document.querySelectorAll("#findings [title^='Found by the AI']").length,
  titles: [...document.querySelectorAll("#findings h3")].map((h) => h.textContent),
  score: document.querySelector("[aria-label^='Trust score']")?.getAttribute("aria-label"),
  questions: document.querySelectorAll("#questions li").length,
  overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
}));
console.log(JSON.stringify(r, null, 1));
await p.evaluate(() => document.querySelector("aside")?.scrollIntoView({ block: "center" }));
await sleep(300);
await p.screenshot({ path: "/app/conversations/6a926e0a37eeb0c50d3326ac/ai2-done.png" });
console.log("ERRORS:", errs.length ? errs : "none");
await b.close();
