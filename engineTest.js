// Smoke test for engine.js with a stub DOM: plays one game perfectly and one with no input. Run: node engineTest.js
const fs = require("fs"), path = require("path"), assert = require("assert");

function play(strategy) {
  const made = [], keys = [];
  let frame = null;
  const node = (tag) => {
    const n = { tag, children: [], style: {}, className: "", disabled: false, listeners: {},
      appendChild(c) { n.children.push(c); return c; },
      addEventListener(ev, fn) { n.listeners[ev] = fn; },
      setAttribute() {}, focus() {},
      getContext: () => new Proxy({}, { get: (t, k) => k === "measureText" ? () => ({ width: 50 }) : t[k] || (() => {}), set: (t, k, v) => (t[k] = v, true) }) };
    let text = "";
    Object.defineProperty(n, "textContent", { get: () => text, set: (v) => { text = v; if (v === "") n.children = []; } });
    made.push(n);
    return n;
  };
  const root = node("main");
  const document = { getElementById: () => root, createElement: node, createTextNode: (t) => ({ text: t }),
    addEventListener: (ev, fn) => keys.push(fn) };
  const types = ["ALPHA", "BRAVO", "CHARLIE", "DELTA"].map((n) => ({ name: n, emoji: "x", stop: "stop " + n, toolEmoji: "y", job: "j", why: "w", win: "w", hint: "h" }));
  const G = { title: "T", boss: "boss", enemy: "bot", base: "your base", idle: "idle", newJob: "NEW: ", blocked: "B",
    intro: { title: "Intro", lines: ["a"] }, adapt: { title: "Adapt", line: "b" }, winLine: "win", loseLine: "lose", takeaways: ["t"], types };
  // engine.js is a browser script with no exports; this runs this repo's own file with the stubs as its globals
  new Function("document", "requestAnimationFrame", "G", fs.readFileSync(path.join(__dirname, "engine.js"), "utf8") + "\nCyberGame(G);")(document, (cb) => { frame = cb; }, G);

  const panel = made.find((n) => n.className === "panel"), tools = made.filter((n) => n.className === "tool");
  const seen = [];
  for (let ms = 0; ms < 600000; ms += 16) {
    frame(ms);
    const title = panel.children[0].textContent, go = panel.children.find((c) => c.className === "go");
    if (seen[seen.length - 1] !== title) seen.push(title);
    if (/^(Safe|Breached)/.test(title)) return { title, seen, takeaways: panel.children.some((c) => c.tag === "ul") };
    if (go) { go.listeners.click(); continue; }
    const i = ["Alpha", "Bravo", "Charlie", "Delta"].findIndex((n) => title.includes(n));
    if (i >= 0) strategy(i, tools, keys);
  }
  throw new Error("game never ended: " + seen.join(" | "));
}

// perfect play, alternating button clicks and number keys; a wrong key first must not remove the bot
let wrong = false, n = 0;
const won = play((i, tools, keys) => {
  assert(!tools[i].disabled, "tool buttons are enabled during play");
  if (!wrong) { wrong = true; keys[0]({ key: String(((i + 1) % 4) + 1), preventDefault() {} }); return; }
  n++ % 2 ? tools[i].listeners.click() : keys[0]({ key: String(i + 1), preventDefault() {} });
});
assert.strictEqual(won.title, "Safe. You stopped 22 bots", won.title);  // 10 in level 1, 12 in level 2
assert(won.seen.includes("Adapt") && won.seen.includes("New bot: x Delta") && won.takeaways);

const lost = play(() => {});
assert.strictEqual(lost.title, "Breached after 0 stopped", lost.title);  // three lives, three bots through
console.log("ok");
