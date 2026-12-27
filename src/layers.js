// Who's in front of whom. The company is made of flat card, and two cards at the same depth cut through each other and flash.
// So anybody who overlaps is kept a clear gap apart, and nobody changes places in the queue while they're touching.

/** units: { x, hw, z, thick?, max?, last?, on? }. x is the middle, hw half the width, z where they'd like to stand, max the nearest wall,
 *  last for a cat, who is always underfoot.
 *  The list runs from the back of the stage to the front. step() fills in d, the depth they really get. */
export function makeLayers(gap = .16) {
  const U = [], L = { units: U, gap }, HEAD = .4, AHEAD = .2; let dt = 1 / 60, snap = 0; // room to leave when standing, and seconds of warning when somebody's running
  const apart = (a, b) => Math.abs(a.x - b.x) - a.hw - b.hw, closing = (a, b) => Math.max(0, Math.abs((a.px ?? a.x) - (b.px ?? b.x)) - Math.abs(a.x - b.x)) / dt;
  const both = (a, b) => a.on !== false && b.on !== false, near = (a, b) => both(a, b) && apart(a, b) < HEAD + AHEAD * closing(a, b);
  const room = (a) => (a.thick ?? 0) + gap; // from a to the next one in front
  function aim() {
    U.forEach((u, i) => { u.t = u.z; for (let j = 0; j < i; j++) if (near(u, U[j])) u.t = Math.max(u.t, U[j].t + room(U[j])); });
    for (let i = U.length - 1; i >= 0; i--) { const u = U[i]; u.t = Math.min(u.t, u.max ?? Infinity); for (let j = i + 1; j < U.length; j++) if (near(u, U[j])) u.t = Math.min(u.t, U[j].t - room(u)); }
  }
  L.add = (u) => { u.d ??= u.z; L.front(u); return u; };
  L.remove = (u) => { const i = U.indexOf(u); if (i >= 0) U.splice(i, 1); };
  /** step out in front of everybody, touching or not: once, for somebody who's about to be looked at */
  L.front = (u) => { L.remove(u); let i = U.length; while (i && U[i - 1].last && !u.last) i--; U.splice(i, 0, u); snap = 1; };
  /** everybody was just picked up and put down somewhere else */
  L.settle = () => { U.sort((a, b) => a.z - b.z); U.forEach((u) => { u.px = u.x; }); aim(); U.forEach((u) => { u.d = u.t; }); };
  L.step = (h) => {
    if (!(h > 0)) return; dt = h;
    for (let k = 0; k < U.length; k++) for (let i = 0; i + 1 < U.length; i++) { const a = U[i], b = U[i + 1]; if (a.z > b.z + .02 && (!both(a, b) || apart(a, b) > .04 + AHEAD * closing(a, b))) { U[i] = b; U[i + 1] = a; } }
    aim(); const k = snap ? 1 : 1 - Math.exp(-h * 18); snap = 0; U.forEach((u) => { u.d += (u.t - u.d) * k; u.px = u.x; });
  };
  return L;
}
