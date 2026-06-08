/* FOUNDRY-BUILT · Background Remover — shared core engine (pure, zero dependencies).
   Edge flood-fill: seed from the border, clear (alpha 0) connected pixels within a color
   tolerance of the sampled background. Works great on solid/near-solid backgrounds.
   UMD: window.BgCore / require. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.BgCore = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  function dist2(d, i, r, g, b) { const dr = d[i] - r, dg = d[i + 1] - g, db = d[i + 2] - b; return dr * dr + dg * dg + db * db; }

  // tolerance 0..100 (% of max color distance). Returns new RGBA array.
  function removeBackground(data, w, h, tolerance) {
    const out = new Uint8ClampedArray(data); // copy
    // seed = average of the 4 corners
    const corners = [0, (w - 1) * 4, (h - 1) * w * 4, (h * w - 1) * 4];
    let r = 0, g = 0, b = 0; for (const c of corners) { r += data[c]; g += data[c + 1]; b += data[c + 2]; }
    r /= 4; g /= 4; b /= 4;
    const tol = (tolerance == null ? 12 : tolerance) / 100; const thresh = tol * tol * (255 * 255 * 3);

    const visited = new Uint8Array(w * h);
    const stack = [];
    const pushEdge = p => { if (!visited[p]) stack.push(p); };
    for (let x = 0; x < w; x++) { pushEdge(x); pushEdge((h - 1) * w + x); }
    for (let y = 0; y < h; y++) { pushEdge(y * w); pushEdge(y * w + w - 1); }

    while (stack.length) {
      const p = stack.pop();
      if (visited[p]) continue; visited[p] = 1;
      const i = p * 4;
      if (dist2(data, i, r, g, b) > thresh) continue; // not background — stop
      out[i + 3] = 0; // clear
      const x = p % w, y = (p / w) | 0;
      if (x > 0) stack.push(p - 1);
      if (x < w - 1) stack.push(p + 1);
      if (y > 0) stack.push(p - w);
      if (y < h - 1) stack.push(p + w);
    }
    return out;
  }

  return { removeBackground };
});
