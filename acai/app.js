'use strict';
// ---------- 1. DADOS ----------
// Demonstração: nenhum botão abre número de WhatsApp; a mensagem aparece num <dialog>.
const reais = (v) => 'R$ ' + v.toFixed(2).replace('.', ',');
const MSG_CABECALHO = 'Olá! Quero pedir um açaí. Retirada ou entrega: ___';
const MSG_BAIRRO = 'Olá! Vocês entregam no bairro ___?';

// Única regra do produto: das quantidades e coberturas saem nome, tamanho, frase, preço, cor e item do pedido.
function derivar(camadas, cob = []) {
  const q = { acai: 0, ninho: 0 };
  for (const c of camadas) q[c.tipo] += c.q;
  const total = q.acai + q.ninho, p = total ? q.ninho / total : 0;
  const com = ['banana', 'granola'].filter((t) => cob.includes(t)).join(' e ');
  if (total < 0.03) return { total, nome: 'monte o seu', frase: 'Copo vazio. Segure o açaí ou o creme.', tamanho: '', preco: 0, item: '', com, clima: '#D8C4F2' };
  const [tamanho, preco] = total < 0.4 ? ['Pequeno', 12] : total < 0.75 ? ['Médio', 16] : ['Grande', 20];
  const r = p < 0.05 ? ['açaí puro', 'Só açaí, do jeito clássico.', '#A9D86E']
    : p < 0.35 ? ['com creme', 'Açaí com um toque de creme de leite em pó.', '#FFC247']
    : p < 0.65 ? ['meio a meio', 'Metade açaí, metade creme.', '#FF9E9A']
    : p < 0.95 ? ['bem cremoso', 'Mais creme do que açaí.', '#C9AEF2']
    : ['só creme', 'Só creme de leite em pó.', '#B596EC'];
  return { total, nome: r[0], frase: r[1] + (total > 0.999 ? ' Encheu!' : ''), tamanho, preco, com, clima: r[2],
    item: `Copo ${tamanho.toLowerCase()} ${r[0]}${com ? `, com ${com}` : ''}` };
}

// ---------- 2. ESTADO ÚNICO ----------
const est = { camadas: [], cob: [], queda: {}, servindo: null, pedido: {}, ang: 0, vel: 0, arrasto: null, onda: 0, pulso: {} };
const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const calmo = matchMedia('(prefers-reduced-motion: reduce)');
const cv = $('#copo'), cx = cv.getContext('2d'), nomeEl = $('#nome span');
const texto = (el, t) => { if (el.textContent !== t) el.textContent = t; };

// ---------- 3. TELA ----------
// Nome gigante: 94% da largura, escala igual nos dois eixos, sem passar da boca do copo.
function ajustarNome() {
  const p = $('#nome');
  nomeEl.style.fontSize = '100px';
  const largura = (p.clientWidth * 0.94 / nomeEl.offsetWidth) * 100;
  const boca = cv.offsetTop + cv.offsetHeight * 0.167 - p.offsetTop;
  const teto = innerHeight * (innerWidth >= 1000 ? 0.32 : 0.3);
  nomeEl.style.fontSize = Math.max(32, Math.min(largura, teto, boca / 0.74)) + 'px';
}
function mostrar() {
  const d = derivar(est.camadas, est.cob);
  if (d.nome !== nomeEl.textContent) {
    nomeEl.textContent = d.nome; ajustarNome();
    if (!calmo.matches) nomeEl.animate([{ transform: 'scale(1.04,.86)' }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.3,1.5,.5,1)' });
  }
  texto($('#frase'), d.frase);
  texto($('#tamanho'), d.preco ? `${d.tamanho}, ${reais(d.preco)}${d.com ? `, com ${d.com}` : ''}` : d.com ? `Vai com ${d.com}` : '');
  texto($('#por'), d.preco ? 'Pôr no pedido, ' + reais(d.preco) : 'Sirva primeiro');
  $('#por').disabled = !d.preco; $('#esvaziar').disabled = !d.preco && !est.cob.length;
  $$('.servir').forEach((b) => b.setAttribute('aria-disabled', d.total > 0.999));
  $$('.cob').forEach((b) => b.setAttribute('aria-pressed', est.cob.includes(b.dataset.cob)));
}
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
let climaTela = rgb('#D8C4F2');

// ---------- 4. LAÇO ÚNICO: só roda enquanto algo se mexe ----------
let rodando = false, antes = 0;
function acordar() { if (!rodando) { rodando = true; antes = performance.now(); requestAnimationFrame(quadro); } }
function quadro(t) {
  const dt = Math.min(0.05, Math.max(0, (t - antes) / 1000)); antes = t;
  if (est.servindo) servir(est.servindo, dt * 0.32);
  let mexe = !!(est.servindo || est.arrasto);
  const alvo = est.arrasto ? est.arrasto.ang : 0;
  if (calmo.matches) { est.ang = 0; est.vel = 0; est.onda = 0; }
  else {
    est.vel += ((alvo - est.ang) * 90 - est.vel * 5) * dt; est.ang += est.vel * dt;
    est.onda = est.servindo ? 0.006 : Math.max(Math.min(0.006, Math.abs(est.vel) * 0.01), est.onda - dt * 0.012);
    if (est.onda < 0.0004) est.onda = 0;
  }
  if (Math.abs(est.ang) + Math.abs(est.vel) > 0.004 || est.onda > 0) mexe = true;
  for (const tipo of est.cob) {
    est.queda[tipo] = calmo.matches ? 1 : Math.min(1, est.queda[tipo] + dt / 0.35);
    if (est.queda[tipo] < 1) mexe = true;
  }
  const pulso = {};
  for (const m in est.pulso) {
    const k = (t - est.pulso[m]) / 280;
    if (k >= 1) delete est.pulso[m]; else { pulso[m] = 1 + 0.35 * Math.sin(Math.PI * Math.max(0, k)); mexe = true; }
  }
  const c = rgb(derivar(est.camadas).clima); let dif = 0;
  climaTela = climaTela.map((v, i) => { const n = calmo.matches ? c[i] : v + (c[i] - v) * Math.min(1, dt * 8); dif += Math.abs(c[i] - n); return n; });
  $('#topo').style.backgroundColor = `rgb(${climaTela.map(Math.round)})`;
  if (dif > 2) mexe = true;
  desenharCopo(cx, cv.width, cv.height, { ...est, pulso }, t);
  if (mexe) requestAnimationFrame(quadro); else rodando = false;
}
function servir(tipo, q) {
  const total = est.camadas.reduce((s, c) => s + c.q, 0), livre = 1 - total;
  if (livre < 1e-6) { parar(); mostrar(); return; } // cheio
  q = Math.min(q, livre); if (!q) return; // primeiro quadro pode vir com tempo zero
  const u = est.camadas.at(-1);
  if (u && u.tipo === tipo) u.q += q; else est.camadas.push({ tipo, q });
  if (!calmo.matches) {
    for (const [m, v] of [['M', 0.4], ['G', 0.75]]) if (total < v && total + q >= v) est.pulso[m] = performance.now();
    if (livre - q < 1e-6) est.ang += 0.08; // encheu: pulinho
  }
  mostrar();
}
function parar() { est.servindo = null; $$('.servir').forEach((b) => delete b.dataset.on); }

// ---------- 5. ENTRADAS: dedo, mouse e teclado chegam no mesmo lugar ----------
$$('.servir').forEach((b) => {
  const ligar = () => { parar(); if (derivar(est.camadas).total > 0.999) return; est.servindo = b.dataset.serve; b.dataset.on = ''; acordar(); };
  b.addEventListener('pointerdown', (e) => { if (e.button) return; b.setPointerCapture(e.pointerId); ligar(); });
  // só para se for este botão que está servindo: o antigo perde o foco DEPOIS de o novo ligar
  const soltar = () => { if (est.servindo === b.dataset.serve) parar(); };
  ['pointerup', 'pointercancel', 'lostpointercapture', 'blur', 'keyup'].forEach((n) => b.addEventListener(n, soltar));
  b.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); ligar(); } });
  b.addEventListener('contextmenu', (e) => e.preventDefault());
  // leitor de tela manda só "click", sem segurar: serve uma dose
  b.addEventListener('click', (e) => { if (e.detail === 0 && !est.servindo) { servir(b.dataset.serve, 0.2); acordar(); } });
});
addEventListener('blur', parar);
document.addEventListener('visibilitychange', () => { if (document.hidden) parar(); });
$$('.cob').forEach((b) => b.addEventListener('click', () => {
  const t = b.dataset.cob;
  est.cob = est.cob.includes(t) ? est.cob.filter((x) => x !== t) : [...est.cob, t];
  est.queda[t] = 0; mostrar(); acordar();
}));
cv.addEventListener('pointerdown', (e) => { cv.setPointerCapture(e.pointerId); est.arrasto = { x: e.clientX, ang: 0 }; acordar(); });
cv.addEventListener('pointermove', (e) => {
  if (!est.arrasto) return;
  est.arrasto.ang = Math.max(-0.6, Math.min(0.6, (e.clientX - est.arrasto.x) / 180));
  if (Math.abs(est.arrasto.ang) > 0.2) $('#dica').style.visibility = 'hidden';
});
['pointerup', 'pointercancel', 'lostpointercapture'].forEach((n) => cv.addEventListener(n, () => { est.arrasto = null; }));
function esvaziar() { parar(); est.camadas = []; est.cob = []; est.pulso = {}; mostrar(); acordar(); }
$('#esvaziar').addEventListener('click', esvaziar);
function por() {
  const d = derivar(est.camadas, est.cob); if (!d.preco) return;
  (est.pedido[d.item] ||= { nome: d.item, preco: d.preco, n: 0 }).n++;
  if (!calmo.matches) trocarCopo();
  pedido(); esvaziar();
}
$('#por').addEventListener('click', por);
// o copo cheio desce e some (cópia parada); o vazio sobe no lugar
function trocarCopo() {
  const velho = cv.cloneNode(); velho.removeAttribute('id');
  velho.getContext('2d').drawImage(cv, 0, 0); cv.after(velho);
  velho.animate([{ opacity: 1, translate: '0 0' }, { opacity: 0, translate: '0 24px' }], { duration: 220, fill: 'forwards' }).onfinish = () => velho.remove();
  cv.animate([{ opacity: 0, translate: '0 24px' }, { opacity: 1, translate: '0 0' }], { duration: 260, delay: 220, fill: 'backwards' });
}

// ---------- 6. PEDIDO: barra, painel, contadores e mensagem saem de est.pedido ----------
const itens = () => Object.entries(est.pedido).filter(([, i]) => i.n);
const soma = () => itens().reduce((s, [, i]) => s + i.n * i.preco, 0);
const mensagem = () => 'Olá! Quero pedir:\n' + itens().map(([, i]) => `${i.n}x ${i.nome} (${reais(i.n * i.preco)})`).join('\n') +
  `\nTotal: ${reais(soma())}\nRetirada ou entrega:\nBairro (se for entrega):\nNome:`;
function muda(id, n, base) {
  const i = est.pedido[id] ||= { ...base, n: 0 };
  i.n = Math.max(0, i.n + n); pedido();
}
function botao(txt, rotulo, classe, acao) {
  const b = document.createElement('button');
  b.type = 'button'; b.textContent = txt; b.className = classe; b.setAttribute('aria-label', rotulo); b.addEventListener('click', acao);
  return b;
}
$$('[data-id]').forEach((el) => { // tigela, suco e água: nome e preço estão no HTML
  const { id, nome, preco } = el.dataset, q = document.createElement('div'), o = document.createElement('output');
  q.className = 'quantos'; o.textContent = '0';
  q.append(botao('−', 'Tirar ' + nome, 'mm', () => muda(id, -1, { nome, preco: +preco })), o, botao('+', 'Pôr ' + nome, 'mm', () => muda(id, 1, { nome, preco: +preco })));
  el.append(q);
});
function pedido() {
  const l = itens(), n = l.reduce((s, [, i]) => s + i.n, 0);
  $$('[data-id]').forEach((el) => { el.querySelector('output').textContent = est.pedido[el.dataset.id]?.n || 0; });
  $('#lista').replaceChildren(...l.map(([id, i]) => {
    const li = document.createElement('li'), a = document.createElement('span'), v = document.createElement('b');
    a.textContent = `${i.n}x ${i.nome}`; v.textContent = reais(i.n * i.preco);
    li.append(a, v, botao('×', 'Tirar ' + i.nome, 'tirar', () => { muda(id, -1); ($('#lista button') || $('#montar')).focus(); }));
    return li;
  }));
  $('#total').textContent = reais(soma());
  $('#cheio').hidden = !n; $('#vazio').hidden = !!n;
  $('#barra').hidden = !n; document.body.classList.toggle('tem-itens', !!n);
  $('#resumo').textContent = n ? `${n} ${n === 1 ? 'item' : 'itens'}, ${reais(soma())}` : '';
}
new IntersectionObserver(([e]) => $('#barra').classList.toggle('some', e.isIntersecting)).observe($('#seu-pedido'));

// ---------- 7. AVISO DO WHATSAPP ----------
const dlg = $('#aviso-zap');
$$('[data-zap]').forEach((b) => b.addEventListener('click', () => {
  parar();
  if (b.dataset.zap !== 'bairro') por(); // o copo montado na tela vai junto; o copo esvazia, então não duplica
  $('#msg').textContent = b.dataset.zap === 'bairro' ? MSG_BAIRRO : itens().length ? mensagem() : MSG_CABECALHO;
  dlg.showModal(); $('#fechar').focus();
}));
$('#fechar').addEventListener('click', () => dlg.close());
dlg.addEventListener('click', (e) => { if (e.target === dlg && e.detail < 2) dlg.close(); });

// ---------- 8. MEDIDAS ----------
new ResizeObserver(() => {
  const d = Math.min(devicePixelRatio || 1, 2);
  est.esc = d; // pontos do desenho por px da tela: a letra M/G nunca fica menor que 14px
  cv.width = cv.clientWidth * d; cv.height = cv.clientHeight * d;
  ajustarNome(); desenharCopo(cx, cv.width, cv.height, est, 0); coposParados(); acordar();
}).observe(cv);
// três copos parados da tabela de preços: mesmo copo, muda o nível
function coposParados() {
  $$('[data-nivel]').forEach((c) => {
    const n = +c.dataset.nivel;
    desenharCopo(c.getContext('2d'), c.width, c.height, { camadas: [['acai', 0.45], ['ninho', 0.2], ['acai', 0.35]].map(([tipo, q]) => ({ tipo, q: q * n })), ang: 0, onda: 0, esc: c.width / (c.clientWidth || c.width) }, 0);
  });
}
mostrar(); coposParados();
document.fonts.ready.then(() => { ajustarNome(); coposParados(); acordar(); });
