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
  { name: "m320", width: 320, height: 568, mobile: true },
  { name: "m375", width: 375, height: 667, mobile: true },
  { name: "m414", width: 414, height: 896, mobile: true },
  { name: "landscape", width: 740, height: 360, mobile: true },
  { name: "t820", width: 820, height: 1180, mobile: true },
  { name: "t1280", width: 1280, height: 800, mobile: false },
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
    await sleep(5000);

    const opened = await evalJs(
      send,
      `(() => { const b = document.querySelector('button[aria-label="View resume"]'); if (!b) return false; b.click(); return true; })()`
    );
    await sleep(2600);

    const metrics = await evalJs(
      send,
      `(() => {
        const dialog = document.querySelector('[role="dialog"]');
        if (!dialog) return { error: "no dialog" };
        const shell = dialog.querySelector('[data-lenis-prevent]');
        const title = shell.querySelector('#resume-title');
        const overline = title?.previousElementSibling;
        const controls = shell.querySelector('button[aria-label="Close resume viewer"]')?.parentElement;
        const pdfArea = shell.children[shell.children.length - 1];
        const r = (el) => { if (!el) return null; const b = el.getBoundingClientRect(); return { x:+b.x.toFixed(1), y:+b.y.toFixed(1), w:+b.width.toFixed(1), h:+b.height.toFixed(1) }; };
        const textOverflow = [];
        for (const el of shell.querySelectorAll('p,h3,h4,span,button')) {
          if (el.scrollWidth > el.clientWidth + 1) {
            textOverflow.push({ tag: el.tagName, cls: (el.className||'').slice(0,60), text: (el.innerText||'').slice(0,40), sw: el.scrollWidth, cw: el.clientWidth });
          }
        }
        const out = [];
        for (const el of shell.querySelectorAll('*')) {
          const b = el.getBoundingClientRect();
          if (b.width === 0 && b.height === 0) continue;
          if (b.right > innerWidth + 0.5 || b.left < -0.5 || b.bottom > innerHeight + 1) {
            out.push({ tag: el.tagName, cls: ((el.className && el.className.baseVal) || el.className || '').toString().slice(0,70), l:+b.left.toFixed(1), r:+b.right.toFixed(1), b:+b.bottom.toFixed(1) });
          }
        }
        return {
          vw: innerWidth, vh: innerHeight,
          docScrollW: document.documentElement.scrollWidth,
          shell: r(shell),
          title: r(title), titleText: title?.innerText, titleOverflow: title ? title.scrollWidth > title.clientWidth + 1 : null,
          overline: r(overline), overlineVisible: overline ? getComputedStyle(overline).display !== 'none' : null,
          controls: r(controls),
          pdfArea: r(pdfArea),
          iframe: r(shell.querySelector('iframe')),
          textOverflow, outOfBounds: out.slice(0, 10),
        };
      })()`
    );

    console.log("===", vp.name, `${vp.width}x${vp.height}`, "opened:", opened, JSON.stringify(metrics));

    const shot = await send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(`${OUT}/b-${vp.name}.png`, Buffer.from(shot.data, "base64"));

    await evalJs(send, `(() => { const b = document.querySelector('[role="dialog"] button[aria-label="Close resume viewer"]'); if (b) b.click(); return !!b; })()`);
    await sleep(400);
  }
} finally {
  ws.close();
  await fetch(`http://localhost:9222/json/close/${target.id}`).catch(() => {});
}
