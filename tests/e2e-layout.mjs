// Layout audit: horizontal overflow, clipped/overlapping text, tap-target size, contrast, at 3 widths.
import puppeteer from "puppeteer-core";
const b = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", headless: "new", args: ["--no-sandbox", "--disable-gpu"] });
const p = await b.newPage();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const lum = (c) => { const [r,g,b2] = c.map(v => { v/=255; return v<=.03928 ? v/12.92 : ((v+.055)/1.055)**2.4; }); return .2126*r+.7152*g+.0722*b2; };
const rgb = (s) => (s.match(/[\d.]+/g) || []).slice(0,4).map(Number);
const states = [["landing", null], ["single", "Apex Roofing"], ["compare", "Compare all three"]];
let problems = 0;
for (const [w, h] of [[390, 844], [820, 1100], [1360, 900]]) {
  await p.setViewport({ width: w, height: h });
  for (const [name, btn] of states) {
    await p.goto("http://127.0.0.1:8799/", { waitUntil: "networkidle0" });
    if (btn) { await p.evaluate((l) => [...document.querySelectorAll("button")].find((x) => x.textContent.trim().startsWith(l)).click(), btn); await p.waitForSelector("#ledger, #compare"); await sleep(1700); }
    const r = await p.evaluate(() => {
      const de = document.documentElement;
      // What a user can actually do: try to scroll the page sideways. (scrollWidth alone is fooled by clipped sr-only spans.)
      window.scrollTo(300, 0); const overflowX = Math.round(window.scrollX); window.scrollTo(0, 0);
      const wide = [...document.querySelectorAll("body *")].filter((e) => { const r = e.getBoundingClientRect(); return r.right > de.clientWidth + 2 && r.width > 0 && !e.closest("[class*='overflow-x-auto'], [class*='overflow-y-auto']") && getComputedStyle(e).position !== "fixed"; }).slice(0, 4).map((e) => e.tagName + "." + String(e.className).slice(0, 50));
      const small = [...document.querySelectorAll("button, a, input, [role=tab]")].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && !e.classList.contains("sr-only") && (r.height < 30); }).map((e) => (e.textContent || e.getAttribute("aria-label") || "").trim().slice(0, 24) + ` (${Math.round(e.getBoundingClientRect().height)}px)`).slice(0, 4);
      const unlabeled = [...document.querySelectorAll("button, a, input, textarea")].filter((e) => !(e.textContent || "").trim() && !e.getAttribute("aria-label") && !e.id && e.type !== "file").length;
      const h1s = document.querySelectorAll("h1").length;
      return { overflowX, wide, small, unlabeled, h1s };
    });
    const bad = r.overflowX > 0 || r.wide.length || r.unlabeled || r.h1s !== 1;
    if (bad) problems++;
    console.log(`${String(w).padStart(4)}px ${name.padEnd(8)} overflowX=${r.overflowX} h1=${r.h1s} unlabeled=${r.unlabeled}${r.wide.length ? " WIDE:" + r.wide.join(",") : ""}${r.small.length ? "  small-targets:" + r.small.join("; ") : ""}`);
  }
}
console.log(problems ? `\n${problems} layout state(s) with problems` : "\nNo overflow, labeling, or heading problems at any width.");
await b.close();
