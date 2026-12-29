// On-screen Hanifi Rohingya keyboard (Unicode U+10D00–U+10D3F).
// Letter order follows the Unicode code chart; RLC orthography review may reorder.
(function () {
  function buildKeyboard(target) {
    const kb = document.createElement("div");
    kb.className = "hanifi-keyboard";
    kb.dir = "rtl";
    for (let cp = 0x10D00; cp <= 0x10D3F; cp++) {
      const ch = String.fromCodePoint(cp);
      const b = document.createElement("button");
      b.type = "button"; b.textContent = ch; b.title = "U+" + cp.toString(16).toUpperCase();
      b.addEventListener("click", () => {
        const start = target.selectionStart ?? target.value.length;
        target.value = target.value.slice(0, start) + ch + target.value.slice(target.selectionEnd ?? start);
        target.focus();
        target.selectionStart = target.selectionEnd = start + ch.length;
        target.dispatchEvent(new Event("input", { bubbles: true }));
      });
      kb.appendChild(b);
    }
    const space = document.createElement("button");
    space.type = "button"; space.textContent = "␣";
    space.addEventListener("click", () => { target.value += " "; target.focus(); });
    kb.appendChild(space);
    const back = document.createElement("button");
    back.type = "button"; back.textContent = "⌫";
    back.addEventListener("click", () => {
      target.value = Array.from(target.value).slice(0, -1).join(""); target.focus();
    });
    kb.appendChild(back);
    return kb;
  }
  window.attachHanifiKeyboard = function (input) {
    if (!input || input.dataset.kb) return;
    input.dataset.kb = "1";
    const toggle = document.createElement("button");
    toggle.type = "button"; toggle.textContent = "⌨ Hanifi keyboard";
    toggle.className = "kb-toggle";
    let kb = null;
    toggle.addEventListener("click", () => {
      if (!kb) { kb = buildKeyboard(input); toggle.after(kb); }
      else kb.style.display = kb.style.display === "none" ? "flex" : "none";
    });
    input.after(toggle);
  };
  document.addEventListener("DOMContentLoaded", () => {
    ["searchInput", "hanifiWord", "hanifiMeaning", "hanifiExample"].forEach(id => {
      const el = document.getElementById(id);
      if (el) window.attachHanifiKeyboard(el);
    });
  });
})();
