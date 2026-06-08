/* FOUNDRY-BUILT · Background Remover — Foundry Tools (web). Uses BgCore.
   Edge flood-fill removes solid/near-solid backgrounds to transparency. Adjustable
   tolerance, checkerboard preview, PNG export. Local only. */
(function () {
  "use strict";
  const { el, download, dropzone, readFile } = RW;
  const app = document.getElementById("app");
  let srcData = null, w = 0, h = 0;

  function render() {
    const dz = el("div.rw-drop", null, "Drop an image with a plain background, or click to choose.");
    dropzone(dz, load, { accept: "image/*" });
    app.replaceChildren(el("div.rw-card", null, dz,
      el("div.rw-row", { style: { marginTop: ".8rem" } },
        el("label.rw-label", { style: { margin: 0 } }, "Tolerance:"),
        el("input", { id: "tol", type: "range", min: "2", max: "50", value: "12", oninput: run }),
        el("b", { id: "tolv" }, "12"),
        el("button.rw-btn", { id: "dl", onclick: save, disabled: "" }, "Download PNG")),
      el("p.rw-note", null, "Tip: works best when the subject contrasts the background."),
      el("div", { id: "wrap", style: { textAlign: "center", margin: "1rem 0" } })));
    document.getElementById("rw-year").textContent = new Date().getFullYear();
    document.getElementById("wrap").replaceChildren(el("p.rw-note", null, "Add an image to start."));
  }

  async function load(files) {
    const url = await readFile(files[0], "url"); const im = new Image();
    await new Promise(r => { im.onload = r; im.src = im.src = url; });
    const max = 1000, scale = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight));
    w = Math.round(im.naturalWidth * scale); h = Math.round(im.naturalHeight * scale);
    const cv = document.createElement("canvas"); cv.width = w; cv.height = h; cv.getContext("2d").drawImage(im, 0, 0, w, h);
    srcData = cv.getContext("2d").getImageData(0, 0, w, h).data;
    document.getElementById("dl").disabled = false;
    run();
  }

  function run() {
    if (!srcData) return;
    const tol = +document.getElementById("tol").value; document.getElementById("tolv").textContent = tol;
    const out = BgCore.removeBackground(srcData, w, h, tol);
    const cv = el("canvas", { id: "cv", width: w, height: h, style: { maxWidth: "100%", height: "auto", borderRadius: "8px", border: "1px solid var(--rw-line)", background: "repeating-conear" } });
    // checkerboard background to show transparency
    cv.style.backgroundImage = "linear-gradient(45deg,#ccc 25%,transparent 25%),linear-gradient(-45deg,#ccc 25%,transparent 25%),linear-gradient(45deg,transparent 75%,#ccc 75%),linear-gradient(-45deg,transparent 75%,#ccc 75%)";
    cv.style.backgroundSize = "20px 20px"; cv.style.backgroundPosition = "0 0,0 10px,10px -10px,-10px 0";
    cv.getContext("2d").putImageData(new ImageData(out, w, h), 0, 0);
    document.getElementById("wrap").replaceChildren(cv);
  }
  function save() { const cv = document.getElementById("cv"); if (cv) cv.toBlob(b => download(b, "no-background.png"), "image/png"); }
  render();
})();
