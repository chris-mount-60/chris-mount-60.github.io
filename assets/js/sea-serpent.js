// A sea serpent made of sticky reflected Brownian motion. The path runs toward the boat; where it is at 0 or near
// 0 it is water, and where it rises above the threshold it is the serpent's body. If the path is above the threshold
// when it reaches the boat, the serpent shows its head and the sailor is lost.
(() => {
  const button = document.getElementById("sea-serpent");
  if (!button) return;
  const water = document.getElementById("serpent-water");
  const body = document.getElementById("serpent-body");
  const head = document.getElementById("serpent-head");
  const sailor = document.getElementById("sea-sailor");
  const status = document.getElementById("sea-serpent-status");
  const STEPS = 240, MU = 2.5, THRESHOLD = 0.15;          // stickiness, and the threshold as a share of the highest hump
  const X0 = 40, X1 = 242, LINE = 66, RELIEF = 40;        // where the path starts and stops, the waterline, the height
  let points = [], above = [], frame = null, started = 0;

  function gaussian() {
    return Math.sqrt(-2 * Math.log1p(-Math.random())) * Math.cos(2 * Math.PI * Math.random());
  }

  // One step of sticky reflected Brownian motion of length dt, drawn exactly (as on the Research page).
  function step(x, dt, mu) {
    const h = Math.abs(gaussian()), m = Math.sqrt(dt) * h;
    const exponential = -Math.log1p(-Math.random());
    if (m <= x) return x - 2 * m + Math.sqrt(m * m + 2 * dt * exponential);
    const gain = 2 * (m - x) * (m + x) /
      (2 * x + mu * h * h + h * Math.sqrt(mu * mu * h * h + 4 * (dt + mu * x)));
    const c = x + gain, t = (c / h) ** 2;
    if (Math.random() < mu * c / (mu * c + 2 * t)) return 0;
    return 2 * t * exponential / (Math.sqrt(c * c + 2 * t * exponential) + c);
  }

  function sample() {
    const y = [0];
    for (let i = 1; i <= STEPS; i++) y.push(step(y[i - 1], 1 / STEPS, MU));
    const peak = Math.max(1e-9, ...y);
    points = y.map((v, i) => [X0 + (X1 - X0) * i / STEPS, LINE - RELIEF * v / peak]);
    above = y.map(v => v > THRESHOLD * peak);
  }

  function draw(end) {
    const pt = i => points[i][0].toFixed(1) + "," + points[i][1].toFixed(1);
    let w = "M" + pt(0), b = "", open = false;
    for (let i = 1; i <= end; i++) {
      w += " L" + pt(i);
      if (above[i] || above[i - 1]) {   // a segment that touches the serpent's body
        if (!open) b += " M" + pt(i - 1);
        b += " L" + pt(i);
        open = true;
      } else {
        open = false;
      }
    }
    water.setAttribute("d", w);
    body.setAttribute("d", b);
  }

  function finish() {
    draw(STEPS);
    frame = null;
    if (above[STEPS]) {
      const [x, y] = points[STEPS];
      head.setAttribute("transform", `translate(${x.toFixed(1)},${y.toFixed(1)})`);
      head.setAttribute("visibility", "visible");
      sailor.classList.add("lost");
      status.textContent = "The serpent reached the boat.";
    } else {
      status.textContent = "The path went quiet before the boat. The sailor is safe.";
    }
    button.setAttribute("aria-label", "Release another sea serpent");
  }

  function advance(now) {
    const progress = (now - started) / 5000;
    if (progress >= 1) return finish();
    draw(Math.max(1, Math.floor(progress * STEPS)));
    frame = requestAnimationFrame(advance);
  }

  button.addEventListener("click", () => {
    if (frame !== null) {
      cancelAnimationFrame(frame);
      return finish();
    }
    head.setAttribute("visibility", "hidden");
    sailor.classList.remove("lost");
    status.textContent = "";
    sample();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return finish();
    button.setAttribute("aria-label", "Finish the sea serpent");
    started = performance.now();
    frame = requestAnimationFrame(advance);
  });
})();
