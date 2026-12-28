const $ = s => document.querySelector(s);
const parado = matchMedia("(prefers-reduced-motion: reduce)");

// aviso do WhatsApp
const zap = $("#zap");
let origem;
document.addEventListener("click", e => {
  const b = e.target.closest("[data-msg]");
  if (!b) return;
  origem = b;
  zap.querySelector(".msg").textContent = b.dataset.msg;
  zap.showModal();
});
zap.addEventListener("click", e => { if (e.target === zap && e.detail < 2) zap.close(); });
zap.addEventListener("close", () => origem?.focus({ preventScroll: true }));

// linha do cabeçalho
const cab = $(".cab");
const linha = () => cab.classList.toggle("rolou", scrollY > 40);
addEventListener("scroll", linha, { passive: true });
linha();

// entradas, uma vez
const entra = new IntersectionObserver(es => es.forEach(e => {
  if (e.intersectionRatio >= .25) { e.target.classList.add("visto"); entra.unobserve(e.target); }
}), { threshold: .25 });
document.querySelectorAll(".revela").forEach(el => entra.observe(el));

// comparador
const palco = $(".palco"), faixa = palco.querySelector("input");
let dica = 0, jaTocou = false;
function poe(v) {
  v = Math.max(0, Math.min(100, v));
  faixa.value = Math.round(v);
  palco.style.setProperty("--x", v + "%");
  faixa.setAttribute("aria-valuetext", `Desenho ${Math.round(v)}%, pronto ${100 - Math.round(v)}%`);
  palco.querySelector(".r-desenho").classList.toggle("some", v <= 18);
  palco.querySelector(".r-pronto").classList.toggle("some", v >= 82);
}
function cancelaDica() {
  jaTocou = true;
  if (dica) { cancelAnimationFrame(dica); dica = 0; }
}
faixa.addEventListener("input", () => poe(+faixa.value));
let antes = 50;
faixa.addEventListener("pointerdown", () => { antes = +faixa.value; cancelaDica(); palco.classList.add("suave"); });
// o range pula para o dedo já no toque; se virou rolagem vertical, desfaz
faixa.addEventListener("pointercancel", () => poe(antes));
faixa.addEventListener("pointermove", e => { if (e.buttons) palco.classList.remove("suave"); });
faixa.addEventListener("focus", cancelaDica);
faixa.addEventListener("keydown", e => {
  const passo = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5, PageUp: 20, PageDown: -20, Home: -100, End: 100 }[e.key];
  if (!passo) return;
  e.preventDefault();
  cancelaDica();
  palco.classList.add("suave");
  poe(+faixa.value + passo);
});
const olhaDica = new IntersectionObserver(([e]) => {
  if (e.intersectionRatio < .5) return;
  olhaDica.disconnect();
  if (jaTocou || parado.matches) return;
  let t0;
  dica = requestAnimationFrame(function anda(t) {
    t0 ??= t;
    const p = Math.min(1, (t - t0) / 1400);
    palco.classList.remove("suave");
    poe(50 + 12 * Math.sin(Math.PI * p) ** 2);
    dica = p < 1 ? requestAnimationFrame(anda) : 0;
  });
}, { threshold: .5 });
olhaDica.observe(palco);

// fio de prumo do "como funciona": só trabalha com a seção na tela
const trilho = $(".trilho"), cheio = trilho.querySelector("span");
let quadro = 0;
function desenhaFio() {
  quadro = 0;
  const r = trilho.getBoundingClientRect();
  const p = parado.matches ? 1 : Math.max(0, Math.min(1, (innerHeight / 2 - r.top) / r.height));
  cheio.style.transform = `scaleY(${p})`;
  trilho.style.setProperty("--y", p * r.height + "px");
}
const rola = () => { quadro ||= requestAnimationFrame(desenhaFio); };
new IntersectionObserver(([e]) => {
  if (e.isIntersecting) { addEventListener("scroll", rola, { passive: true }); addEventListener("resize", rola); }
  else { removeEventListener("scroll", rola); removeEventListener("resize", rola); }
  rola();
}).observe($("#como"));

// botão fixo do celular
const barra = $(".barra"), estado = { topo: true };
const vigia = new IntersectionObserver(es => {
  es.forEach(e => {
    if (e.target.id === "btn-topo") estado.topo = e.isIntersecting || e.boundingClientRect.top > 0;
    else if (e.target === palco) estado.comp = e.intersectionRatio > .5;
    else estado[e.target.tagName] = e.isIntersecting;
  });
  barra.classList.toggle("aparece", !estado.topo && !estado.comp && !estado.SECTION && !estado.FOOTER);
}, { threshold: Array.from({ length: 21 }, (_, i) => i / 20) });
[$("#btn-topo"), palco, $("#chamar"), $(".rodape")].forEach(el => vigia.observe(el));
