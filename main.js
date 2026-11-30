// Equation curves: curves defined by formulas x(t) and y(t), drawn by the
// cadaclysm kernel and View in the browser.
//
// The file has four parts:
//   1. Load the kernel and make the View.
//   2. The state: the parameters and the curves.
//   3. Drawing: each curve becomes a kernel profile, shown in the View.
//   4. The sidebar: one row per parameter and per curve.

import * as wasm from "@cadaclysm/wasm";
import { load, Profile } from "cadaclysm/cadaclysm_blacksmith.js";
import { View } from "cadaclysm/cadaclysm_view.js";

// ---- 1. The kernel and the View ------------------------------------------

// No license is needed: the kernel and the View run in full without one.
await load({ backend: "wasm", wasm });

const view = await View.create(document.getElementById("view"));
view.standard("top");       // look straight down on the XY plane
view.setOrthographic(true); // no perspective: a flat drawing

// ---- 2. The state ---------------------------------------------------------

// Names the formulas can use, and their values.
const parameters = [
  { name: "r", value: 10 },
  { name: "a", value: 3 },
  { name: "b", value: 2 },
  { name: "n", value: 5 },
];

// Each curve: the formulas x(t) and y(t), the range of t, and a colour.
// Angles are in radians, so one turn is t from 0 to 2*pi. The range is text,
// so it can be written as a multiple of pi (see bound() below).
const curves = [
  // A rose with n petals (2n when n is even).
  { x: "r*cos(n*t)*cos(t)", y: "r*cos(n*t)*sin(t)", t0: "0", t1: "2*pi", colour: "#d1495b" },
  // A Lissajous figure.
  { x: "r*sin(a*t + pi/2)", y: "r*sin(b*t)", t0: "0", t1: "2*pi", colour: "#00798c" },
  // An Archimedean spiral: three turns, the radius growing with t.
  { x: "2*t/pi*cos(t)", y: "2*t/pi*sin(t)", t0: "0", t1: "6*pi", colour: "#edae49" },
  // A graph y = f(x): just let x be t.
  { x: "t", y: "2*sin(pi*t/5)", t0: "-15", t1: "15", colour: "#30638e" },
];

// ---- 3. Drawing -----------------------------------------------------------

let shown = [];      // the View's items for the current curves
let framed = false;  // the camera frames the drawing once, the first time

function draw() {
  // Take the old drawing away.
  for (const item of shown) item.remove();
  shown = [];

  // The parameters as { name: value }, skipping half-typed rows.
  const params = {};
  for (const p of parameters) {
    if (p.name.trim() !== "" && Number.isFinite(p.value)) params[p.name.trim()] = p.value;
  }

  curves.forEach((curve, index) => {
    // A half-typed range is not an error, just not drawn yet.
    const t0 = bound(curve.t0), t1 = bound(curve.t1);
    if (!Number.isFinite(t0) || !Number.isFinite(t1)) {
      showError(index, "");
      return;
    }
    try {
      // The kernel fits a curve to the formulas; the second value it returns
      // (the fit's largest deviation) is not needed here.
      const [profile] = Profile.equation(curve.x, curve.y, { t: [t0, t1], params });
      shown.push(view.showProfiles(profile, curve.colour));
      showError(index, "");
    } catch (error) {
      showError(index, error.message);
    }
  });

  if (!framed && shown.length > 0) {
    view.frame();
    framed = true;
  }
}

// One end of a t range, from its text: a number ("15", "-1.5"), or a number
// times pi ("pi", "2*pi", "-pi", "0.5*pi"). Anything else is NaN.
function bound(text) {
  const s = text.trim();
  if (!s.endsWith("pi")) return s === "" ? NaN : Number(s);
  const k = s.slice(0, -2).replace(/\*$/, "").trim(); // what multiplies pi
  if (k === "") return Math.PI;
  if (k === "-") return -Math.PI;
  return Number(k) * Math.PI;
}

// Redraw a moment after the last keystroke, not on every one.
let timer = 0;
function redrawSoon() {
  clearTimeout(timer);
  timer = setTimeout(draw, 150);
}

// Each curve's error message goes under its row, empty when the curve draws.
function showError(index, message) {
  const row = document.querySelectorAll("#curves .curve")[index];
  if (row) row.querySelector(".error").textContent = message;
}

document.getElementById("frame").addEventListener("click", () => view.frame());
// The kernel is loaded: clear the loading text.
document.getElementById("status").textContent = "";

// ---- 4. The sidebar -------------------------------------------------------

// A text or number box that writes back into the state and redraws.
function field(value, label, onInput, type = "text") {
  const input = document.createElement("input");
  input.type = type;
  input.value = value;
  input.placeholder = input.ariaLabel = label;
  input.addEventListener("input", () => {
    // A blank number box is NaN, not 0, so half-typed numbers are skipped.
    const number = input.value === "" ? NaN : Number(input.value);
    onInput(type === "number" ? number : input.value);
    redrawSoon();
  });
  return input;
}

function removeButton(onClick) {
  const button = document.createElement("button");
  button.textContent = "×";
  button.title = "Remove";
  button.addEventListener("click", () => { onClick(); renderSidebar(); draw(); });
  return button;
}

function labelled(text, ...inputs) {
  const row = document.createElement("div");
  row.className = "row";
  const label = document.createElement("label");
  label.textContent = text;
  row.append(label, ...inputs);
  return row;
}

function parameterRow(p) {
  const row = document.createElement("div");
  row.className = "row";
  row.append(
    field(p.name, "name", (v) => { p.name = v; }),
    field(p.value, "value", (v) => { p.value = v; }, "number"),
    removeButton(() => parameters.splice(parameters.indexOf(p), 1)),
  );
  return row;
}

function curveRow(c) {
  const box = document.createElement("div");
  box.className = "curve";
  const error = document.createElement("p");
  error.className = "error";
  box.append(
    labelled("x", field(c.x, "x(t)", (v) => { c.x = v; })),
    labelled("y", field(c.y, "y(t)", (v) => { c.y = v; })),
    labelled("t",
      field(c.t0, "t from", (v) => { c.t0 = v; }),
      field(c.t1, "t to", (v) => { c.t1 = v; }),
      field(c.colour, "colour", (v) => { c.colour = v; }, "color"),
      removeButton(() => curves.splice(curves.indexOf(c), 1)),
    ),
    error,
  );
  return box;
}

function renderSidebar() {
  document.getElementById("parameters").replaceChildren(...parameters.map(parameterRow));
  document.getElementById("curves").replaceChildren(...curves.map(curveRow));
}

document.getElementById("add-parameter").addEventListener("click", () => {
  parameters.push({ name: "k", value: 1 });
  renderSidebar();
  draw();
});

document.getElementById("add-curve").addEventListener("click", () => {
  curves.push({ x: "r*cos(t)", y: "r*sin(t)", t0: "0", t1: "2*pi", colour: "#6a4c93" });
  renderSidebar();
  draw();
});

renderSidebar();
draw();
