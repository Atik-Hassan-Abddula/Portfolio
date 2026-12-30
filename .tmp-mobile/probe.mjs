import fs from "node:fs";
const OUT = "D:/Projects/Protfilio/.tmp-mobile";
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
  await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await send("Page.navigate", { url: "http://localhost:3000/" });
  await sleep(5500);
  await evalJs(send, `document.querySelector('button[aria-label="View resume"]').click()`);
  await sleep(1500);

  const shot = async (name) => {
    const s = await send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(`${OUT}/${name}.png`, Buffer.from(s.data, "base64"));
  };

  const variants = [
    ["A-fith", "/resume.pdf#view=FitH&navpanes=0"],
    ["B-no-fragment", "/resume.pdf"],
    ["C-page-width", "/resume.pdf#zoom=page-width"],
    ["D-fit-toolbar0", "/resume.pdf#view=FitH&toolbar=0&navpanes=0"],
    ["E-fit", "/resume.pdf#view=Fit"],
  ];

  for (const [name, src] of variants) {
    await evalJs(send, `(() => { const f = document.querySelector('[role="dialog"] iframe'); if (f) f.src = ${JSON.stringify(src)}; return true; })()`);
    await sleep(2200);
    await shot(name);
    const metrics = await evalJs(send, `(() => { const f = document.querySelector('[role="dialog"] iframe'); const r = f?.getBoundingClientRect(); return { src: f?.src, rect: r ? { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) } : null, dpr: window.devicePixelRatio, innerW: innerWidth, innerH: innerHeight }; })()`);
    console.log(name, JSON.stringify(metrics));
  }

  // Try an embed element with the same native viewer
  await evalJs(send, `(() => {
    const f = document.querySelector('[role="dialog"] iframe');
    if (!f) return false;
    const embed = document.createElement('embed');
    embed.src = '/resume.pdf#view=FitH';
    embed.type = 'application/pdf';
    embed.style.width = '100%';
    embed.style.height = '100%';
    embed.style.display = 'block';
    f.replaceWith(embed);
    return true;
  })()`);
  await sleep(2500);
  await shot("F-embed-fith");
  console.log("F-embed-fith saved");
} finally {
  ws.close();
  await fetch(`http://localhost:9222/json/close/${target.id}`).catch(() => {});
}
