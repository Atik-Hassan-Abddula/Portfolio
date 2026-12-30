import fs from "node:fs";

const OUT = "D:/Projects/Protfilio/.tmp-mobile";
const BASE = "http://localhost:3000/";
let msgId = 0;
const pending = new Map();

async function connect(wsUrl) {
  const ws = new WebSocket(wsUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) {
      const p = pending.get(m.id);
      pending.delete(m.id);
      m.error ? p.reject(new Error(JSON.stringify(m.error))) : p.resolve(m.result);
    }
  };
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const id = ++msgId;
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });
  return { ws, send };
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const evalJs = async (send, expression) => {
  const r = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails));
  return r.result.value;
};

const target = await fetch("http://localhost:9222/json/new?about:blank", { method: "PUT" }).then((r) => r.json());
const { ws, send } = await connect(target.webSocketDebuggerUrl);

try {
  await send("Page.enable");
  await send("Runtime.enable");
  await send("Network.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: 320, height: 568, deviceScaleFactor: 1, mobile: true });
  await send("Network.setBlockedURLs", { urls: ["*resume.pdf*"] });
  await send("Page.navigate", { url: BASE });
  await sleep(5200);
  await evalJs(send, `document.querySelector('button[aria-label="View resume"]').click()`);
  await sleep(2000);

  const m = await evalJs(send, `(() => {
    const dialog = document.querySelector('[role="dialog"]');
    const shell = dialog?.querySelector('[data-lenis-prevent]');
    const out = [];
    for (const el of shell.querySelectorAll('*')) {
      const b = el.getBoundingClientRect();
      if (b.width === 0 && b.height === 0) continue;
      if (b.right > innerWidth + 0.5 || b.left < -0.5 || b.bottom > innerHeight + 1) out.push({ tag: el.tagName, t: (el.innerText||'').slice(0, 30), l:+b.left.toFixed(1), r:+b.right.toFixed(1), bt:+b.bottom.toFixed(1) });
    }
    return { text: shell.innerText, outOfBounds: out.slice(0, 8), scrollW: document.documentElement.scrollWidth, vw: innerWidth };
  })()`);
  console.log("error-state 320:", JSON.stringify(m, null, 1));

  const shot = await send("Page.captureScreenshot", { format: "png" });
  fs.writeFileSync(`${OUT}/err-m320.png`, Buffer.from(shot.data, "base64"));

  // Now simulate the print-error notice (inject the same markup to test its mobile layout).
  const injected = await evalJs(send, `(() => {
    const shell = document.querySelector('[role="dialog"] [data-lenis-prevent]');
    const header = shell.children[1];
    const html = '<div role="alert" style="display:flex;align-items:flex-start;gap:0.5rem;border-bottom:1px solid rgba(251,191,36,0.2);background:rgba(245,158,11,0.08);padding:0.625rem 1rem;font-size:0.75rem;line-height:1.25rem;color:#fde68a" class="shrink-0"><svg width="16" height="16" style="flex:0 0 auto;margin-top:2px"></svg><span style="min-width:0;flex:1 1 auto">Printing isn\\'t available in this browser. Download the PDF and print it from your device.</span><button type="button" style="flex:0 0 auto;padding:2px;border:1px solid #fde68a;border-radius:6px">x</button></div>';
    const frag = document.createElement('div');
    frag.innerHTML = html;
    const node = frag.firstElementChild;
    header.after(node);
    const b = node.getBoundingClientRect();
    return { w: +b.width.toFixed(1), h: +b.height.toFixed(1), right: +b.right.toFixed(1), scrollW: node.scrollWidth, clientW: node.clientWidth, docScrollW: document.documentElement.scrollWidth };
  })()`);
  console.log("print-error notice 320:", JSON.stringify(injected));
  const shot2 = await send("Page.captureScreenshot", { format: "png" });
  fs.writeFileSync(`${OUT}/err-notice-m320.png`, Buffer.from(shot2.data, "base64"));
} finally {
  ws.close();
  await fetch(`http://localhost:9222/json/close/${target.id}`).catch(() => {});
}
