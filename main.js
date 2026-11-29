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
// Angles are in degrees, so one turn is t from 0 to 360.
const curves = [
  // A rose with n petals (2n when n is even).
  { x: "r*cos(n*t)*cos(t)", y: "r*cos(n*t)*sin(t)", t0: 0, t1: 360, colour: "#d1495b" },
  // A Lissajous figure.
  { x: "r*sin(a*t + 90)", y: "r*sin(b*t)", t0: 0, t1: 360, colour: "#00798c" },
  // An Archimedean spiral: three turns, the radius growing with t.
  { x: "t/90*cos(t)", y: "t/90*sin(t)", t0: 0, t1: 1080, colour: "#edae49" },
  // A graph y = f(x): just let x be t.
  { x: "t", y: "2*sin(36*t)", t0: -15, t1: 15, colour: "#30638e" },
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
    try {
      // The kernel fits a curve to the formulas; the second value it returns
      // (the fit's largest deviation) is not needed here.
      const [profile] = Profile.equation(curve.x, curve.y, { t: [curve.t0, curve.t1], params });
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

// Redraw a moment after the last keystroke, not on every one.
let timer = 0;
function redrawSoon() {
  clearTimeout(timer);
  timer = setTimeout(draw, 150);
}

// Each curve's error message goes under its row (part 4 makes the rows).
function showError(index, message) {}

document.getElementById("frame").addEventListener("click", () => view.frame());
document.getElementById("status").textContent = "";
draw();
