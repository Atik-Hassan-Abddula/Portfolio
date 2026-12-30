let msgId = 0; const pending = new Map();
async function connect(wsUrl) {
  const ws = new WebSocket(wsUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  ws.onmessage = (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.reject(new Error(JSON.stringify(m.error))) : p.resolve(m.result); } };
  const send = (method, params = {}) => new Promise((resolve, reject) => { const id = ++msgId; pending.set(id, { resolve, reject }); ws.send(JSON.stringify({ id, method, params })); });
  return { ws, send };
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ev = async (send, expression) => {
  const r = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails));
  return r.result.value;
};
const probe = `(() => {
  const host = document.querySelector('.resume-pdf-scroll');
  if (!host) return { noHost: true };
  const c = host.querySelector('canvas');
  const r = c?.getBoundingClientRect();
  return {
    vw: innerWidth, vh: innerHeight,
    host: { cw: host.clientWidth, sw: host.scrollWidth, ch: host.clientHeight, sh: host.scrollHeight },
    canvas: r ? { w: +r.width.toFixed(1), h: +r.height.toFixed(1), l: +r.left.toFixed(1), right: +r.right.toFixed(1) } : null,
    pages: host.querySelectorAll('canvas').length,
    docScrollW: document.documentElement.scrollWidth,
  };
})()`;

const target = await fetch("http://localhost:9222/json/new?about:blank", { method: "PUT" }).then((r) => r.json());
const { ws, send } = await connect(target.webSocketDebuggerUrl);
try {
  await send("Page.enable"); await send("Runtime.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await send("Page.navigate", { url: "http://localhost:3000/" });
  await sleep(5200);
  await ev(send, `document.querySelector('button[aria-label="View resume"]').click()`);
  await sleep(2500);
  console.log("portrait 390:", JSON.stringify(await ev(send, probe)));

  await send("Emulation.setDeviceMetricsOverride", { width: 844, height: 390, deviceScaleFactor: 1, mobile: true });
  await sleep(2000);
  console.log("rotated 844x390:", JSON.stringify(await ev(send, probe)));

  await send("Emulation.setDeviceMetricsOverride", { width: 360, height: 740, deviceScaleFactor: 1, mobile: true });
  await sleep(2000);
  console.log("back to 360:", JSON.stringify(await ev(send, probe)));

  // loading overlay gone?
  console.log("overlay present:", await ev(send, `!!document.querySelector('[role="dialog"] .animate-spin')`));
} finally { ws.close(); await fetch(`http://localhost:9222/json/close/${target.id}`).catch(() => {}); }
