# Equation curves

Type a formula and see the curve. The curves are fitted and drawn by the cadaclysm kernel and View, running in your browser.

Start with Minimal 2D: one curve in the plane in about thirty lines, to copy into your own page. The examples go from the plane to space, each one a self-contained HTML file, with a landing page (`index.html`) that links to them all:

- `minimal-2d.html`: the smallest page that draws one curve in the plane, as a kernel profile. Start here.
- `2d.html`: curves in the plane, `x(t)` and `y(t)`, as profiles.
- `svg-2d.html`: the 2D curves written as one SVG drawing by the kernel, with no View: download it or read its source.
- `audio-1d.html`: graphs `y(x)`, as profiles, each one playable as a sound.
- `minimal-3d.html`: the smallest page that draws one curve in space, as a NURBS curve.
- `3d.html`: curves in space, `x(t)`, `y(t)` and `z(t)`, as NURBS curves. Click a curve to read its `t` and its point.
- `animated-2d.html`: curves in the plane that move: every formula may use `time`.
- `morph-3d.html`: one curve in space turning into another, the in-betweens made by the kernel.
- `intersections-2d.html`: curves in the plane and every place two of them cross, touch or overlap, found by the kernel.
- `collisions-3d.html`: a ring sliding through a coil: the gap between two curves in space, and where they collide.
- `anatomy-3d.html`: a dot running along one curve in space, with its frame, curvature, torsion, osculating circle, curvature comb and inflections.

## Try it

Open the live pages:

- All the examples: https://rdeioris.github.io/cadaclysm-equation-curves/
- Minimal 2D: https://rdeioris.github.io/cadaclysm-equation-curves/minimal-2d.html
- 2D: https://rdeioris.github.io/cadaclysm-equation-curves/2d.html
- SVG 2D: https://rdeioris.github.io/cadaclysm-equation-curves/svg-2d.html
- Audio 1D: https://rdeioris.github.io/cadaclysm-equation-curves/audio-1d.html
- Minimal 3D: https://rdeioris.github.io/cadaclysm-equation-curves/minimal-3d.html
- 3D: https://rdeioris.github.io/cadaclysm-equation-curves/3d.html
- Animated 2D: https://rdeioris.github.io/cadaclysm-equation-curves/animated-2d.html
- Morph 3D: https://rdeioris.github.io/cadaclysm-equation-curves/morph-3d.html
- Intersections 2D: https://rdeioris.github.io/cadaclysm-equation-curves/intersections-2d.html
- Collisions 3D: https://rdeioris.github.io/cadaclysm-equation-curves/collisions-3d.html
- Anatomy 3D: https://rdeioris.github.io/cadaclysm-equation-curves/anatomy-3d.html

Use a recent Chrome, Edge or Firefox. No license key is needed: the kernel and the View run in full without one.

The grid is one unit per cell on every page with a View. It lies on the XY plane, centred on the origin, and is sized once per page to hold the starting curves (`view.setGrid({ step: 1, extent })`), so it never moves or rescales while the curves animate or change.

## Run it locally

A module page needs a web server. A file opened from disk will not work.

```
python -m http.server 8000
```

There is no install and no build step. Each page loads `cadaclysm` and `@cadaclysm/wasm` (0.17.0) from jsDelivr through an import map, and has its CSS and script inline.

The old address `1d.html` redirects to `audio-1d.html`.

## Minimal 2D

![A rose of three petals](screenshots/minimal-2d.png)

Start here. About thirty lines: the import map, a canvas, and a few calls. Copy the file and change the formulas.

```js
await load({ backend: "wasm", wasm });
const view = await View.create(document.getElementById("view"));
view.standard("top");
view.setOrthographic(true);
view.setGrid({ step: 1, extent: 2 }); // one unit per cell, over -2..2
const [profile] = Profile.equation("cos(3*t)*cos(t)", "cos(3*t)*sin(t)", { t: [0, Math.PI] });
view.showProfiles(profile, "#d1495b");
view.frame();
```

## 2D

![Four curves: a rose, a Lissajous figure, a spiral and a sine graph](screenshots/2d.png)

The sidebar has two lists.

- Parameters are names with a value, such as `n = 5`. Change a value and the curves redraw.
- Curves each have a formula for `x` and for `y`, a range for `t` ("t from" and "t to") and a colour.

Here `n` is set to 8 and `a` to 5. The rose now has 16 petals.

![The rose with n = 8 and a = 5](screenshots/editing.png)

If a formula is wrong, the kernel's message shows under that curve. The other curves still draw.

![An error message under the Lissajous curve, which has a missing bracket](screenshots/error.png)

The View looks straight down on the XY plane, with no perspective. Each curve becomes a kernel profile:

```js
const [profile] = Profile.equation(x, y, { t: [t0, t1], params });
const item = view.showProfiles(profile, colour);
```

## SVG 2D

![The 2D curves as an SVG drawing, written by the kernel](screenshots/svg-2d.png)

The 2D page's sidebar and curves, with no View and no canvas: the kernel writes every curve as one SVG drawing, a group per curve in its colour, and the page puts that text in place as it is. "Download SVG" saves the same text as `equation-curves.svg`; "Show source" shows it. An edit writes the drawing again; a curve whose formula fails is left out, its message under its row.

```js
const [profile] = Profile.equation(x, y, { t: [t0, t1], params });
profiles.push(profile.coloured(colour));

const svg = writeSvgText(profiles, { view: "top", background: "#ffffff" });
drawing.innerHTML = svg;
```

## Audio 1D

![Four waveforms: a sine, a square, a sawtooth and an organ tone, with the sine playing](screenshots/audio-1d.png)

Each curve is a graph `y(x)`, with a range for `x` and a colour. The range is one cycle of a sound, and Pitch (Hz) sets how many times a second it repeats.

- Play turns a curve into a sound, Stop ends it. The volume slider sets how loud it is.
- The starters are a sine, a square wave (its first four odd harmonics), a sawtooth and an organ tone, `sin(x) + a*sin(2*x) + b*sin(4*x)` with the parameters `a` and `b`.
- Change a formula, a parameter or the pitch while a curve plays, and you hear the change.
- Click a curve to read it, for example `curve 1, x = 1.387, y = 0.983`.

Each curve is a kernel profile, fitted with `x` itself as the variable, and drawn like the 2D page's. A click reads `x` and `y` from the point the pick hit. The sound uses the formula itself, not the fitted curve: the page evaluates `y` exactly with the kernel's expression language at one cycle of samples, removes the average, scales the loudest sample to 1, and loops the result:

```js
const [profile] = Profile.equation("x", y, { t: [x0, x1], params, var: "x" });
const item = view.showProfiles(profile, colour);

// One cycle: sampleRate / pitch samples across [x0, x1], y(x) evaluated exactly.
const formulas = new Document();
for (let i = 0; i < n; i++) samples[i] = formulas.eval(y, { ...params, x: x0 + (x1 - x0) * i / n });
```
## Minimal 3D

![One helix in the View](screenshots/minimal-3d.png)

The same thirty lines in space: a NURBS curve, fitted to `x(t)`, `y(t)` and `z(t)`, shown with `showNurbs`.

```js
await load({ backend: "wasm", wasm });
const view = await View.create(document.getElementById("view"));
view.setGrid({ step: 1, extent: 2 });
const curve = NurbsCurve.fromEquation("cos(t)", "sin(t)", "t/4", { t: [0, 4 * Math.PI] });
view.showNurbs(curve, "#d1495b");
view.frame();
```

## 3D

![A helix, a trefoil knot and a Viviani curve, with a clicked point on the helix](screenshots/3d.png)

The same sidebar, with a third formula, `z`. The starters are a helix, a trefoil knot and Viviani's curve, with the parameters `r`, `h` and `a`.

- Drag to orbit, right-drag or Shift-drag to pan, and use the wheel to zoom. "Frame" brings every curve back into view.
- Click a curve. The line under the "Frame" button names it (curve 1 is the top one), its `t` there and the point, for example `curve 1, t = 18.847, (3.000, -0.007, 5.999)`: the top end of the helix.
- A wrong formula shows its message under that curve, which draws nothing.

Each curve becomes a kernel NURBS curve, and a click asks the View what is under the pointer:

```js
const curve = NurbsCurve.fromEquation(x, y, z, { t: [t0, t1], params });
const item = view.showNurbs(curve, colour);

const hit = await view.pick(x, y);   // device pixels from the canvas's top left
// hit.item is item.id, hit.t the curve's parameter there, hit.point the point
```

## Animated 2D

![A turning rose, a drifting Lissajous figure, a breathing spiral and a spirograph drawing itself](screenshots/animated-2d.png)

The 2D page's sidebar, with a clock: every formula, and both ends of `t`, may use `time`, the seconds since Play. Play/Pause stops and starts the clock, Speed runs it from 0.1x to 3x.

- The starters are a rose that turns, `r*cos(n*t + time)*cos(t)`, a Lissajous figure that drifts, `r*sin(a*t + time)`, a spiral that breathes, `(1 + 0.3*sin(2*time))*t*cos(t)`, and a spirograph that draws itself in 4 s and starts again every 8 s: its "t to" is `max(0.01, 6*pi*min(1, mod(time, 8)/4))`. `mod(time, 8)` counts the seconds since the last restart, and the `max(0.01, ...)` keeps the end of `t` past its start.
- While paused, an edit redraws at the time shown.
- A wrong formula shows its message under its curve; the other curves keep moving.

Each animation frame fits every curve again at the new time and replaces its View item: the old item is removed and the new profile shown. A frame waits for the last one, so a slow fit drops frames instead of queueing them.

```js
params.time = time;
item.remove();
const [profile] = Profile.equation(x, y, { t: [t0, t1], params });
item = view.showProfiles(profile, colour);
```

## Morph 3D

![A circle halfway to a trefoil knot, the two ends drawn faintly](screenshots/morph-3d.png)

Two curves in space, "From" and "To", each `x(t)`, `y(t)` and `z(t)` with a range for `t`. The kernel makes the 60 curves in between, and the page plays all 62 back and forth, each frame in a colour between the two. The two ends stay in view, faint.

- Play/Pause, and the slider to pick a frame by hand: 0 is "From", 61 is "To".
- Blend: keeping lengths (`rigid`, the default), by matched points (`corresponded`), by control point (`matching`: the kernel first gives both curves the same degree and knots) or by arc length (`sampling`: points at the same fraction of each curve's length).
- Why `rigid` is the default: the kernel first searches "To" for the start point and the direction that best match "From", then turns and scales each piece of the in-betweens so they keep their length. The circle grows into the trefoil without pinching. `matching` and `sampling` blend the points as they come, so halfway through the circle -> trefoil morph a stretch of the curve collapses into a tight pinch; `corresponded` finds the same start and direction, then blends the points as they come, so its in-betweens still shrink by a third midway.
- Start: a circle into a trefoil knot, or Viviani's curve into a torus knot.
- A wrong formula, or a pair the kernel will not blend, shows its message and stops playback. For example, the kernel will not blend a closed curve with an open one.

The in-betweens are worked out once per edit, never per frame:

```js
const from = NurbsCurve.fromEquation(x0, y0, z0, { t: [a0, b0], params });
const to = NurbsCurve.fromEquation(x1, y1, z1, { t: [a1, b1], params });
// rigid, corresponded and sampling work through samples: 200 along each curve
const frames = [from, ...from.tween(to, 60, "rigid", 200), to];

item.remove();
item = view.showNurbs(frames[i], colour);
```

## Intersections 2D

![A circle, a Lissajous figure and a line, with their crossings in red and touches in orange](screenshots/intersections-2d.png)

The 2D page's sidebar, and a list of hits: for every two curves, the kernel finds where they meet. Each hit names the two curves (by number and colour), its kind, `t` on each curve and the point.

- Crossings are red dots, touches (where the curves are tangent) orange dots, and overlaps (where two curves run together) a thick yellow stroke along the shared stretch.
- The starters are a circle of radius `r`, a Lissajous figure `5*sin(3*t + phase)`, `4*sin(2*t)` that crosses it twelve times, and the line `y = r` along the top of the circle, which touches the circle and the Lissajous figure's tops.
- Drag the `phase` slider: the crossings slide round the circle, and meet and part where the Lissajous figure grazes it. The hits are found again as the slider moves, no more often than the last search took.
- Add a curve that runs along another, such as `r*cos(t)`, `r*sin(t)` with `t` from 1 to 3, to see an overlap.
- A wrong formula shows its message under that curve; the other pairs still show their hits.

Each curve is a kernel NURBS curve in the plane `z = 0`, and each pair asks the kernel where they meet. A curve is fitted again only when its formulas or a parameter it uses change, so dragging `phase` refits the Lissajous figure alone. Each curve is a fit, good to about 1e-4, so the page asks for hits within 1e-3: a line tangent to a fitted circle can miss it by the fit's error.

```js
const a = NurbsCurve.fromEquation(xa, ya, "0", { t: [t0, t1], params });
const b = NurbsCurve.fromEquation(xb, yb, "0", { t: [u0, u1], params });
for (const hit of a.curveHits(b, 1e-3)) {
  // hit.overlap, hit.touch, or a crossing; hit.a0 and hit.b0 are t on each curve,
  // hit.pointA0 the point; an overlap runs from a0 to a1 along a
  if (hit.overlap) view.showNurbs(a.trim(hit.a0, hit.a1), "#ffd60a"); // the shared stretch
}
```

## Collisions 3D

![A ring threading through the wall of a coil, the gap between them marked in red](screenshots/collisions-3d.png)

Two curves in space: a coil, four turns of radius `r`, and a ring of radius 1.5 standing in the XZ plane with its centre at `(d, 0, 6)`. Play sweeps `d` back and forth from -7 to 7, so the ring threads in and out through the coil's wall; the slider sets `d` by hand.

- Each step the kernel finds the nearest points of the two curves. The page draws the segment between them and labels it with the gap.
- The badge says the state: green "clear" while the gap is more than the clearance (0.5), orange "too close" within it, and red "collision" where the curves meet, to within "Touch within" (0.1), with every meeting point a red dot.
- The line beside the badge gives the gap and `t` on each curve at the nearest points.
- Drag to orbit. "Frame" frames the whole sweep, as the page does when it opens. Click a curve to read its `t` and its point.
- Only the ring moves, so only the ring is fitted again each step; the old one is closed.

Two curves in space almost never meet exactly: as `d` sweeps, the gap reaches 0 only for an instant. So the page counts a collision within a small distance, the "Touch within" value, which it passes to the kernel as the tolerance for the meeting points.

```js
const pair = coil.closestPoints(ring);
// pair.distance, pair.pointA and pair.tA on the coil, pair.pointB and pair.tB on the ring
const hits = coil.curveHits(ring, touch);
view.showLines([...pair.pointA, ...pair.pointB], colour);
view.showText(pair.distance.toFixed(3), middle, { colour: "#ffffff", box: colour });
```

## Anatomy 3D

![A torus knot with its curvature comb, and the frame and osculating circle at a dot on it](screenshots/anatomy-3d.png)

One curve in space, `x(t)`, `y(t)` and `z(t)`, and a dot that runs along it. At the dot the kernel gives the curve's frame and curvature:

- the tangent (red), the normal toward the bend (green) and the binormal (blue);
- the osculating circle (yellow), the circle that hugs the curve there, with a faint line to its centre. It hides where the curve is all but straight;
- in the sidebar: `t`, the point, the speed `|r'|`, the curvature, the radius of the circle, the torsion and the arc length from the start.

Over the whole curve:

- the curvature comb: a tooth every 1/200 of the range, square to the curve on the outside of the bend and as long as the curvature there, and the line through the tips. "Comb" sets the longest tooth as a fraction of the curve's size;
- the inflections, where the curve turns from bending one way to the other, as numbered orange dots and a list. A curve that twists in space usually has none.

Play runs the dot over the whole range of `t` in 8 seconds at 1x; the slider moves it by hand, and so does a click on the curve. Start: a (2,3) torus knot, a helix, Viviani's curve, or an S-curve in the plane with five inflections.

On the helix `r*cos(t)`, `r*sin(t)`, `c*t` the readout shows the textbook values: curvature `r/(r^2 + c^2)` and torsion `c/(r^2 + c^2)`, 0.300 and 0.100 for `r = 3`, `c = 1`. Curvature and torsion are second and third derivatives, so this page fits its curve tighter than the others, at degree 5 within 1e-6: the default fit is good to about 1e-4 in position, but only to about 1% in curvature.

```js
const curve = NurbsCurve.fromEquation(x, y, z, { t: [t0, t1], params, degree: 5, tolerance: 1e-6 });
const c = curve.curvature(u);        // c.kappa, c.tangent, c.normal, c.binormal, c.centre
const [p, d1, d2, d3] = curve.derivatives(u, 3);
const n = cross(d1, d2);
const torsion = dot(n, d3) / dot(n, n);
const s = curve.lengthBetween(t0, u).length;
const teeth = curve.comb(200, scale);  // [point, tip] pairs
const turns = curve.inflections();     // each with .point and .parameter
```

The dot, the arrows and the circle are made once, then moved each frame with `setPoints` and `setLines`. The comb and the inflections are drawn again only when the curve or the comb scale change.

## Formulas

- A curve is `x(t)`, `y(t)` and, on the 3D page, `z(t)`. The value `t` runs from "t from" to "t to". On the Audio 1D page the variable is `x` instead, from "x from" to "x to".
- Angles are in radians, so one turn is `t` from 0 to `2*pi`.
- A fixed angle can be written in degrees: `cos(30 deg)` or `cos(deg(30))`. `t` itself is a plain number, so add radians to it: `cos(t + pi/6)`.
- "t from" and "t to" take a formula without parameters: `15`, `-pi`, `pi/2`, `6*pi*2`, `360 deg`.
- Use a parameter by its name, for example `r*cos(n*t)`.
- A graph `y = f(x)` is a curve with x = `t`.
- On the Animated 2D page, `time` is the seconds since Play, and "t from" and "t to" may use it and the parameters.
- Operators: `+ - * / ^ %` (`^` is power, `%` the remainder), and parentheses.
- Constant: `pi`.
- Functions: `sin cos tan asin acos atan atan2 deg sqrt abs min max clamp round floor ceil mod`. `mod(a, b)` and `a % b` are the floored remainder, with the sign of `b`: `mod(-1, 8)` is 7.
- `if(condition, a, b)`, with the comparisons `< <= == != >= >`.

## How it works

The 2D, Audio 1D, 3D, Animated 2D, Morph 3D, Intersections 2D, Collisions 3D and Anatomy 3D pages' scripts are in parts, each marked by a comment.

1. Load the kernel and make the View, with its grid fixed at one unit per cell.
2. The state: a `parameters` array and a `curves` array.
3. Drawing: each curve is fitted by the kernel and shown in the View. The old items are removed first. A redraw waits 150 ms after the last keystroke. If a formula fails, the kernel's message goes under that curve's row.
4. On the Audio 1D page, the sound. On the Audio 1D, 3D, Collisions 3D and Anatomy 3D pages, clicking: a press and release in the same place asks the View for a pick. On the Animated 2D, Morph 3D, Collisions 3D and Anatomy 3D pages, the playback loop, one `requestAnimationFrame` loop for the page. On the Intersections 2D page, the hits of every pair of curves.
5. The sidebar, built from the state.

## Packages

- `cadaclysm` on npm: https://www.npmjs.com/package/cadaclysm
- The SDK: https://github.com/rdeioris/cadaclysm-sdk

## License

This demo is MIT licensed, see `LICENSE`. For the cadaclysm packages, see the package.
