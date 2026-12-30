let msgId = 0; const pending = new Map();
async function connect(wsUrl) {
  const ws = new WebSocket(wsUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  ws.onmessage = (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.reject(new Error(JSON.stringify(m.error))) : p.resolve(m.result); } };
  const send = (method, params = {}) => new Promise((resolve, reject) => { const id = ++msgId; pending.set(id, { resolve, reject }); ws.send(JSON.stringify({ id, method, params })); });
  return { ws, send };
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const target = await fetch("http://localhost:9222/json/new?about:blank", { method: "PUT" }).then((r) => r.json());
const { ws, send } = await connect(target.webSocketDebuggerUrl);
try {
  await send("Page.enable"); await send("Runtime.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: 740, height: 360, deviceScaleFactor: 1, mobile: true });
  await send("Page.navigate", { url: "http://localhost:3000/" });
  await sleep(5000);
  await send("Runtime.evaluate", { expression: `document.querySelector('button[aria-label="View resume"]').click()` });
  await sleep(2000);
  const r = await send("Runtime.evaluate", { returnByValue: true, expression: `(() => {
    const h = document.querySelector('.resume-modal-header');
    const cs = getComputedStyle(h);
    const icon = document.querySelector('.resume-modal-icon');
    const role = document.querySelector('.resume-modal-role');
    let found = [];
    for (const sheet of document.styleSheets) {
      let rules; try { rules = sheet.cssRules; } catch { continue; }
      for (const rule of rules) {
        if (rule.conditionText && rule.conditionText.includes('max-height')) found.push({ cond: rule.conditionText, inner: rule.cssRules ? [...rule.cssRules].map(x => x.cssText.slice(0,120)) : [] });
      }
    }
    return {
      mq: matchMedia('(max-height: 480px)').matches,
      innerH: innerHeight,
      headerPadTop: cs.paddingTop, headerPadBottom: cs.paddingBottom,
      iconH: icon ? getComputedStyle(icon).height : null,
      roleDisplay: role ? getComputedStyle(role).display : null,
      found,
      bodyHas: !!document.querySelector('.resume-pdf-scroll'),
    };
  })()` });
  console.log(JSON.stringify(r.result.value, null, 1));
} finally { ws.close(); await fetch(`http://localhost:9222/json/close/${target.id}`).catch(() => {}); }
