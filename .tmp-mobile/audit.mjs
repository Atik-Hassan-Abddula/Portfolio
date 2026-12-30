import fs from "node:fs";

const OUT = "D:/Projects/Protfilio/.tmp-mobile";
const BASE = "http://localhost:3000/";
let msgId = 0;
const pending = new Map();

async function connect(wsUrl) {
  const ws = new WebSocket(wsUrl);
  await new Promise((res, rej) => {
    ws.onopen = res;
    ws.onerror = rej;
  });
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) {
      const p = pending.get(m.id);
      pending.delete(m.id);
      m.error ? p.reject(new Error(JSON.stringify(m.error))) : p.resolve(m.result);
    }
  };
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = ++msgId;
      pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });
  return { ws, send };
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const evalJs = async (send, expression) => {
  const r = await send("Runtime.evaluate", {
    expression,
    returnByValue: true,
    awaitPromise: true,
  });
  if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails));
  return r.result.value;
};

const VIEWPORTS = [
  { name: "m360", width: 360, height: 740, mobile: true },
  { name: "m390", width: 390, height: 844, mobile: true },
  { name: "m430", width: 430, height: 932, mobile: true },
  { name: "t768", width: 768, height: 1024, mobile: true },
  { name: "t1024", width: 1024, height: 768, mobile: false },
  { name: "d1440", width: 1440, height: 900, mobile: false },
];

const target = await fetch("http://localhost:9222/json/new?about:blank", {
  method: "PUT",
}).then((r) => r.json());
const { ws, send } = await connect(target.webSocketDebuggerUrl);

try {
  await send("Page.enable");
  await send("Runtime.enable");

  for (const vp of VIEWPORTS) {
    await send("Emulation.setDeviceMetricsOverride", {
      width: vp.width,
      height: vp.height,
      deviceScaleFactor: 1,
      mobile: vp.mobile,
    });
    await send("Page.navigate", { url: BASE });
    await sleep(5200);

    const opened = await evalJs(
      send,
      `(() => { const b = document.querySelector('button[aria-label="View resume"]'); if (!b) return false; b.click(); return true; })()`
    );
    await sleep(1800);

    // Wait for loading overlay to finish if possible
    await sleep(1200);

    const metrics = await evalJs(
      send,
      `(() => {
        const dialog = document.querySelector('[role="dialog"]');
        if (!dialog) return { error: "no dialog" };
        const shell = dialog.querySelector('[data-lenis-prevent]');
        const header = shell.children[1];
        const pdfArea = shell.children[shell.children.length - 1];
        const iframe = shell.querySelector('iframe');
        const buttons = [...shell.querySelectorAll('button')];
        const rect = (el) => {
          if (!el) return null;
          const r = el.getBoundingClientRect();
          return { x: +r.x.toFixed(1), y: +r.y.toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1), right: +r.right.toFixed(1), bottom: +r.bottom.toFixed(1) };
        };
        const overflowing = [];
        for (const el of shell.querySelectorAll('*')) {
          const r = el.getBoundingClientRect();
          if (r.width === 0 && r.height === 0) continue;
          if (r.right > innerWidth + 0.5 || r.left < -0.5) {
            overflowing.push({ tag: el.tagName, cls: (el.className && el.className.baseVal) || el.className || '', left: +r.left.toFixed(1), right: +r.right.toFixed(1) });
          }
        }
        return {
          innerW: innerWidth,
          innerH: innerHeight,
          docScrollW: document.documentElement.scrollWidth,
          docClientW: document.documentElement.clientWidth,
          bodyScrollW: document.body.scrollWidth,
          dialog: rect(dialog),
          shell: rect(shell),
          header: rect(header),
          pdfArea: rect(pdfArea),
          iframe: rect(iframe),
          buttons: buttons.map((b) => ({ label: b.getAttribute("aria-label"), ...rect(b) })),
          overflowing: overflowing.slice(0, 12),
          text: shell.innerText.slice(0, 300),
        };
      })()`
    );

    console.log("===", vp.name, vp.width + "x" + vp.height, "opened:", opened);
    console.log(JSON.stringify(metrics, null, 1));

    const shot = await send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(`${OUT}/now-${vp.name}.png`, Buffer.from(shot.data, "base64"));

    await send("Runtime.evaluate", {
      expression: `(() => { const b = document.querySelector('[role="dialog"] button[aria-label="Close resume viewer"]'); if (b) b.click(); return !!b; })()`,
    });
    await sleep(500);
  }
} finally {
  ws.close();
  await fetch(`http://localhost:9222/json/close/${target.id}`).catch(() => {});
}
