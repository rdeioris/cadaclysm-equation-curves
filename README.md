# Equation curves

Type a formula for x(t) and y(t) and see the curve. The curves are fitted and drawn by the cadaclysm kernel and View, running in your browser.

![Four curves: a rose, a Lissajous figure, a spiral and a sine graph](screenshots/curves.png)

## Try it

Open the live page: https://rdeioris.github.io/cadaclysm-equation-curves/

Use a recent Chrome, Edge or Firefox. No license key is needed: the kernel and the View run in full without one.

## Run it locally

A module page needs a web server. A file opened from disk will not work.

```
python -m http.server 8000
```

Then open http://localhost:8000.

There is no install and no build step. `index.html` loads `cadaclysm` and `@cadaclysm/wasm` (0.17.0-dev.3) from jsDelivr through an import map.

## Using it

The sidebar has two lists.

- Parameters are names with a value, such as `n = 5`. Change a value and the curves redraw.
- Curves each have a formula for `x` and for `y`, a range for `t` ("t from" and "t to") and a colour.

Here `n` is set to 8 and `a` to 5. The rose now has 16 petals.

![The rose with n = 8 and a = 5](screenshots/editing.png)

If a formula is wrong, the kernel's message shows under that curve. The other curves still draw.

![An error message under the Lissajous curve, which has a missing bracket](screenshots/error.png)

## Formulas

- A curve is `x(t)` and `y(t)`. The value `t` runs from "t from" to "t to".
- Angles are in radians, so one turn is `t` from 0 to `2*pi`.
- A fixed angle can be written in degrees: `cos(30 deg)` or `cos(deg(30))`. `t` itself is a plain number, so add radians to it: `cos(t + pi/6)`.
- "t from" and "t to" take a number (`15`, `-1.5`) or a number times pi (`pi`, `2*pi`, `-pi`, `0.5*pi`).
- Use a parameter by its name, for example `r*cos(n*t)`.
- A graph `y = f(x)` is a curve with x = `t`.
- Operators: `+ - * / ^` (`^` is power), and parentheses.
- Constant: `pi`.
- Functions: `sin cos tan asin acos atan atan2 deg sqrt abs min max clamp round floor ceil`.
- `if(condition, a, b)`, with the comparisons `< <= == != >= >`.

## How it works

`main.js` has four parts. Each is marked by a comment.

1. Load the kernel and make the View. The View looks straight down on the XY plane, with no perspective.
2. The state: a `parameters` array and a `curves` array.
3. Drawing: each curve becomes a kernel profile, and the View shows it. The old items are removed first. A redraw waits 150 ms after the last keystroke. If a formula fails, the kernel's message goes under that curve's row.
4. The sidebar, built from the state.

Three calls do the work:

```js
// 1. Load the kernel (WebAssembly), then make the View on a canvas.
await load({ backend: "wasm", wasm });
const view = await View.create(canvas);

// 3. Fit a curve to the formulas, and show it in a colour.
const [profile] = Profile.equation(x, y, { t: [t0, t1], params });
const item = view.showProfiles(profile, colour);
```

## Packages

- `cadaclysm` on npm: https://www.npmjs.com/package/cadaclysm
- The SDK: https://github.com/rdeioris/cadaclysm-sdk

## License

This demo is MIT licensed, see `LICENSE`. For the cadaclysm packages, see the package.
