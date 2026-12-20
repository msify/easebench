"use strict";
const get = id => document.getElementById(id);
const points = ["x1","y1","x2","y2"].map(get);
const handles = [...document.querySelectorAll(".handle")];
const presets = {
  "Smooth": [.42,0,.58,1],
  "Glide": [.18,.86,.36,1],
  "Snap": [.72,0,.23,1],
  "Overshoot": [.33,1.2,.61,1.1]
};
let curve = [...presets.Glide];
let frame = null;
const statusLine = document.querySelector("[role=status]");

function coordinate(t, first, second) {
  return 3*(1-t)**2*t*first + 3*(1-t)*t*t*second + t**3;
}

// CSS timing is sampled at x = elapsed time. Invert the x component first.
function progress(x, [x1,y1,x2,y2]) {
  if (x === 0 || x === 1) return x;
  let low = 0;
  let high = 1;
  for (let i=0; i<24; i++) {
    const t = (low+high)/2;
    if (coordinate(t,x1,x2) < x) low = t;
    else high = t;
  }
  return coordinate((low+high)/2,y1,y2);
}

function preview(fraction) {
  const y = progress(fraction, curve);
  const px = 350*fraction;
  const py = 350*(1-y);
  get("probe").setAttribute("d", `M0 ${py} H${px} V350`);
  get("point").setAttribute("cx", px);
  get("point").setAttribute("cy", py);
  get("scrub").value = Math.round(fraction*1000);
  for (const [name, value] of [["linear",fraction],["eased",y]]) {
    get(name).style.left = value*100 + "%";
    get(name+"Progress").textContent = Math.round(value*100) + "%";
  }
}

function refresh() {
  const [a,b,c,d] = curve.map((value,i) => 350*(i%2 ? 1-value : value));
  get("curve").setAttribute("d", `M0 350 C${a} ${b},${c} ${d},350 0`);
  get("guides").setAttribute("d", `M0 350 L${a} ${b} M350 0 L${c} ${d}`);
  handles.forEach((handle,i) => {
    handle.setAttribute("cx", i === 0 ? a : c);
    handle.setAttribute("cy", i === 0 ? b : d);
  });
  for (const button of get("presets").children) {
    const active = presets[button.textContent].every((n,i) => n===curve[i]);
    button.setAttribute("aria-pressed", active);
  }
  const ms = get("duration").value;
  get("time").value = ms + " ms";
  get("css").textContent = `transition: transform ${ms}ms\n  cubic-bezier(${curve.join(", ")});`;
  statusLine.textContent = "";
  preview(Number(get("scrub").value)/1000);
}
function setCurve(values) {
  curve = values.map((n,i) => {
    const clamped = Math.max(Number(points[i].min), Math.min(Number(points[i].max), n));
    return Math.round(clamped*100)/100;
  });
  points.forEach((input,i) => input.value = curve[i]);
  refresh();
}
function pause() {
  cancelAnimationFrame(frame);
  frame = null;
  get("play").textContent = "Play";
}
get("play").onclick = () => {
  if (frame !== null) return pause();
  const duration = Number(get("duration").value);
  const start = performance.now();
  function tick(now) {
    const position = Math.max(0, Math.min(1, (now-start)/duration));
    preview(position);
    if (position < 1) frame = requestAnimationFrame(tick);
    else pause();
  }
  get("play").textContent = "Stop";
  frame = requestAnimationFrame(tick);
};
get("scrub").oninput = () => {
  pause();
  preview(Number(get("scrub").value)/1000);
};
get("duration").oninput = () => {
  pause();
  refresh();
};
for (const [label,values] of Object.entries(presets)) {
  const button = document.createElement("button");
  button.textContent = label;
  button.onclick = () => {
    pause();
    get("scrub").value = 420;
    setCurve(values);
  };
  get("presets").append(button);
}
points.forEach((input,i) => {
  input.onchange = () => {
    pause();
    const values = [...curve];
    if (Number.isFinite(input.valueAsNumber)) values[i] = input.valueAsNumber;
    setCurve(values);
  };
});
handles.forEach((handle,i) => {
  handle.onpointerdown = event => {
    pause();
    handle.setPointerCapture(event.pointerId);
  };
  handle.onpointermove = event => {
    if (!handle.hasPointerCapture(event.pointerId)) return;
    const pointer = new DOMPoint(event.clientX,event.clientY);
    const local = pointer.matrixTransform(get("chart").getScreenCTM().inverse());
    const values = [...curve];
    values[2*i] = local.x/350;
    values[2*i+1] = 1-local.y/350;
    setCurve(values);
  };
});
get("copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText(get("css").textContent);
    statusLine.textContent = "Copied";
  } catch {
    const range = document.createRange();
    range.selectNodeContents(get("css"));
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    statusLine.textContent = "CSS selected. Use your device’s copy command.";
  }
};
setCurve(curve);
