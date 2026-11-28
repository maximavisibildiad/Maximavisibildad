/* Calculadora flotante de Mi Compraventa.
 * Autocontenida: crea su botón, su hoja y su estilo. No usa eval.
 * Si al abrirla había una casilla de número activa, ofrece pasar el resultado a esa casilla.
 * Expone window.CalcFlotante.evaluar(tokens) para las pruebas. */
(function () {
  "use strict";
  const SIMB = { "+": "+", "-": "−", "*": "×", "/": "÷" };

  // ---------- lógica (pura) ----------
  // tokens: números (string, punto decimal) y operadores "+-*/"; un número puede terminar en "%".
  function aNumero(tok, izq, opPrevio) {
    if (tok.endsWith("%")) {
      const n = parseFloat(tok.slice(0, -1)) / 100;
      // 50.000 + 10 % = 55.000 (como las calculadoras de celular)
      return (opPrevio === "+" || opPrevio === "-") && izq != null ? izq * n : n;
    }
    return parseFloat(tok);
  }
  function evaluar(tokens) {
    const t = tokens.slice();
    while (t.length && "+-*/".includes(t[t.length - 1])) t.pop();
    if (!t.length) return null;
    // valores con precedencia: primero × y ÷ dentro de cada término, luego + y −
    let total = 0, termino = null, opSuma = "+", opMult = null;
    for (let i = 0; i < t.length; i++) {
      const x = t[i];
      if ("+-".includes(x) && x.length === 1) {
        total = opSuma === "+" ? total + termino : total - termino;
        opSuma = x; termino = null; opMult = null;
      } else if ("*/".includes(x) && x.length === 1) {
        opMult = x;
      } else {
        const izq = opMult ? null : total;
        const n = aNumero(x, izq, opMult ? null : opSuma);
        if (!isFinite(n)) return null;
        if (termino == null) termino = n;
        else if (opMult === "*") termino = termino * n;
        else if (opMult === "/") { if (n === 0) return NaN; termino = termino / n; }
      }
    }
    if (termino == null) return total;
    const r = opSuma === "+" ? total + termino : total - termino;
    return Math.round(r * 1e6) / 1e6;
  }

  // ---------- formato colombiano: 1.234.567,89 ----------
  function fmt(n) {
    if (n == null) return "";
    if (Number.isNaN(n)) return "No se puede dividir por 0";
    const neg = n < 0, a = Math.abs(n);
    const [ent, dec] = String(Math.round(a * 100) / 100).split(".");
    return (neg ? "−" : "") + ent.replace(/\B(?=(\d{3})+(?!\d))/g, ".") + (dec ? "," + dec : "");
  }
  function fmtTok(tok) {
    if (SIMB[tok]) return " " + SIMB[tok] + " ";
    const pc = tok.endsWith("%"), s = pc ? tok.slice(0, -1) : tok;
    const [ent, dec] = s.split(".");
    return (ent || "0").replace(/\B(?=(\d{3})+(?!\d))/g, ".") + (dec != null ? "," + dec : "") + (pc ? " %" : "");
  }

  if (typeof document === "undefined") { if (typeof module !== "undefined") module.exports = { evaluar, fmt }; return; }

  // ---------- interfaz ----------
  const css = `
.cf-fab{position:fixed;right:16px;bottom:calc(20px + env(safe-area-inset-bottom));z-index:15;width:68px;height:68px;min-height:0;padding:0;margin:0;border-radius:50%;background:var(--retro);color:var(--oro-vivo);box-shadow:0 10px 24px -8px rgba(11,26,92,.6);border:3px solid var(--oro-vivo)}
body[data-barra="1"] .cf-fab{bottom:calc(104px + env(safe-area-inset-bottom))}
body[data-pantalla="login"] .cf-fab,body[data-pantalla="cargando"] .cf-fab{display:none}
.cf-fab svg{width:32px;height:32px}
.cf-fondo{position:fixed;inset:0;z-index:30;background:rgba(11,15,20,.55);display:flex;align-items:flex-end;justify-content:center}
.cf-fondo[hidden]{display:none}
.cf-hoja{width:100%;max-width:520px;background:var(--retro);border-radius:28px 28px 0 0;padding:14px 14px calc(14px + env(safe-area-inset-bottom));box-shadow:0 -12px 30px -10px rgba(0,0,0,.5)}
.cf-arriba{display:flex;justify-content:space-between;align-items:center;color:#fff;font-weight:800;padding:0 4px 8px}
.cf-cerrar{width:52px;min-height:52px;padding:0;margin:0;border-radius:50%;background:rgba(255,255,255,.12);font-size:1.3rem}
.cf-pantalla{background:var(--tinta);border-radius:20px;padding:14px 16px;text-align:right;color:#fff;min-height:118px;display:flex;flex-direction:column;justify-content:flex-end;gap:4px}
.cf-expr{font-size:1.05rem;opacity:.75;overflow-wrap:anywhere;min-height:1.4em}
.cf-res{font-size:2.3rem;font-weight:800;color:var(--oro-vivo);overflow-wrap:anywhere;line-height:1.1}
.cf-teclas{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-top:12px}
.cf-teclas button{margin:0;min-height:66px;border-radius:18px;font-size:1.6rem;padding:0;background:rgba(255,255,255,.1)}
.cf-teclas button.op{background:var(--royal)}
.cf-teclas button.fn{background:rgba(255,255,255,.22);font-size:1.25rem}
.cf-teclas button.igual{background:var(--oro-vivo);color:var(--tinta)}
.cf-poner{margin:12px 0 0;min-height:60px;background:#fff;color:var(--retro);font-size:1.1rem}
.cf-poner[hidden]{display:none}
@media (max-height:640px){.cf-teclas button{min-height:54px}.cf-pantalla{min-height:96px}.cf-res{font-size:1.9rem}}
`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  const icono = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="2.5" width="16" height="19" rx="3"/><rect x="7" y="5.5" width="10" height="4" rx="1"/><path d="M8 13h.01M12 13h.01M16 13h.01M8 17h.01M12 17h.01M16 17h.01"/></svg>';
  const fab = document.createElement("button");
  fab.type = "button"; fab.className = "cf-fab"; fab.setAttribute("aria-label", "Abrir la calculadora"); fab.innerHTML = icono;

  const TECLAS = [["C", "fn"], ["⌫", "fn"], ["%", "fn"], ["/", "op"], ["7"], ["8"], ["9"], ["*", "op"], ["4"], ["5"], ["6"], ["-", "op"], ["1"], ["2"], ["3"], ["+", "op"], ["000"], ["0"], [","], ["=", "igual"]];
  const fondo = document.createElement("div");
  fondo.className = "cf-fondo"; fondo.hidden = true;
  fondo.innerHTML = '<div class="cf-hoja" role="dialog" aria-label="Calculadora"><div class="cf-arriba"><span>Calculadora</span><button type="button" class="cf-cerrar" data-cf="cerrar" aria-label="Cerrar la calculadora">✕</button></div>' +
    '<div class="cf-pantalla"><div class="cf-expr"></div><div class="cf-res">0</div></div>' +
    '<div class="cf-teclas">' + TECLAS.map((k) => '<button type="button" class="' + (k[1] || "") + '" data-cf="' + k[0] + '">' + (SIMB[k[0]] || k[0]) + "</button>").join("") + "</div>" +
    '<button type="button" class="cf-poner" data-cf="poner" hidden></button></div>';
  document.body.appendChild(fab); document.body.appendChild(fondo);
  const $expr = fondo.querySelector(".cf-expr"), $res = fondo.querySelector(".cf-res"), $poner = fondo.querySelector(".cf-poner");

  let tokens = [], recienIgual = false, destino = null;
  const ultimo = () => tokens[tokens.length - 1];
  const esOp = (x) => x != null && x.length === 1 && "+-*/".includes(x);

  function pintar() {
    $expr.textContent = recienIgual ? $expr.textContent : tokens.map(fmtTok).join("");
    const r = evaluar(tokens);
    $res.textContent = tokens.length ? fmt(r) : "0";
    const ok = destino && document.body.contains(destino) && r != null && !Number.isNaN(r) && r >= 0 && r < 1e15;
    $poner.hidden = !ok;
    if (ok) $poner.textContent = "Poner " + fmt(Math.round(r)) + " en «" + etiqueta(destino) + "»";
  }
  function etiqueta(inp) {
    const f = inp.closest(".f"), l = f && f.querySelector(".lbl, label");
    return (l ? l.textContent : "la casilla").trim().slice(0, 40);
  }
  function tecla(k) {
    if (k === "C") { tokens = []; recienIgual = false; $expr.textContent = ""; return pintar(); }
    if (k === "⌫") {
      recienIgual = false;
      const u = ultimo(); if (u == null) return pintar();
      if (esOp(u) || u.length === 1) tokens.pop(); else tokens[tokens.length - 1] = u.slice(0, -1);
      return pintar();
    }
    if (k === "=") {
      const r = evaluar(tokens);
      if (r == null || Number.isNaN(r)) return pintar();
      $expr.textContent = tokens.map(fmtTok).join("") + " =";
      tokens = [String(r)]; recienIgual = true;
      $res.textContent = fmt(r);
      return pintar();
    }
    if (esOp(k)) {
      recienIgual = false;
      if (!tokens.length) { if (k === "-") tokens.push("-"); return pintar(); }
      if (esOp(ultimo())) tokens[tokens.length - 1] = k; else tokens.push(k);
      return pintar();
    }
    if (k === "%") {
      const u = ultimo();
      if (u && !esOp(u) && !u.endsWith("%")) { tokens[tokens.length - 1] = u + "%"; recienIgual = false; }
      return pintar();
    }
    // dígitos, 000 y coma
    if (recienIgual) { tokens = []; recienIgual = false; }
    const u = ultimo();
    const enNumero = u != null && !esOp(u) && !u.endsWith("%");
    if (k === ",") {
      if (!enNumero) tokens.push("0.");
      else if (!u.includes(".")) tokens[tokens.length - 1] = u + ".";
      return pintar();
    }
    if (u === "-" && tokens.length === 1) { tokens[0] = "-" + (k === "000" ? "0" : k); return pintar(); }
    if (!enNumero) { tokens.push(k === "000" ? "0" : k); return pintar(); }
    const sinCeros = u === "0" ? "" : u === "-0" ? "-" : u;
    if (u.replace(/[^0-9]/g, "").length >= 15) return pintar();
    tokens[tokens.length - 1] = sinCeros + k || "0";
    pintar();
  }

  // Solo casillas de plata (las de cédula o teléfono no reciben resultados).
  const esCasilla = (a) => !!(a && a.tagName === "INPUT" && a.closest("#app") && a.dataset.num === "1");
  function abrir() {
    const a = document.activeElement;
    destino = esCasilla(a) ? a : null;
    fondo.hidden = false; pintar();
  }
  function cerrar() { fondo.hidden = true; fab.focus({ preventScroll: true }); }
  // Recordar la última casilla de número tocada (el toque en el botón le quita el foco).
  let ultimaCasilla = null;
  document.addEventListener("focusin", (e) => {
    const a = e.target;
    if (esCasilla(a)) ultimaCasilla = a;
  });
  fab.addEventListener("click", () => {
    abrir();
    if (!destino && ultimaCasilla && document.body.contains(ultimaCasilla)) { destino = ultimaCasilla; pintar(); }
  });
  fondo.addEventListener("click", (e) => {
    if (e.target === fondo) return cerrar();
    const b = e.target.closest("[data-cf]"); if (!b) return;
    const k = b.dataset.cf;
    if (k === "cerrar") return cerrar();
    if (k === "poner") {
      const r = evaluar(tokens);
      if (destino && r != null && !Number.isNaN(r)) {
        destino.value = String(Math.round(r));
        destino.dispatchEvent(new Event("input", { bubbles: true }));
        destino.dispatchEvent(new Event("change", { bubbles: true }));
      }
      return cerrar();
    }
    tecla(k === "," ? "," : k);
  });
  document.addEventListener("keydown", (e) => {
    if (fondo.hidden) return;
    const m = { Enter: "=", "=": "=", Escape: "cerrar", Backspace: "⌫", Delete: "C", ".": ",", ",": ",", x: "*", X: "*" };
    const k = m[e.key] || ("0123456789+-*/%".includes(e.key) ? e.key : null);
    if (!k) return;
    e.preventDefault();
    if (k === "cerrar") cerrar(); else tecla(k);
  });
  // La pantalla de entrar no lleva calculadora; con la barra de abajo, el botón sube.
  const marca = () => { const h = (location.hash || "").slice(1); document.body.dataset.pantalla = h || "cargando"; const b = document.getElementById("barra"); document.body.dataset.barra = b && !b.hidden ? "1" : "0"; };
  new MutationObserver(marca).observe(document.getElementById("app"), { childList: true });
  window.addEventListener("hashchange", marca); marca();

  window.CalcFlotante = { evaluar, fmt, abrir, cerrar };
})();
