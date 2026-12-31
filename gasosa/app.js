'use strict';
// ---------- dados ----------
const ORDEM = ['butia', 'jabuticaba', 'maracuja', 'pitanga'];
const SAB = {
  butia: { nome: 'Butiá', partes: ['BU', 'TIÁ'], gosto: 'Azedinho e doce ao mesmo tempo.', detalhe: 'Dá em palmeira, o butiazeiro. Madura, vai do amarelo ao vermelho-escuro.',
    // frutas: [arquivo, largura, x%, y%, giro]
    m: [['butia', 84, 14, 30, -12], ['butia', 60, 23, 43, 30], ['butia', 96, 87, 62, 18], ['butia', 52, 79, 80, -30], ['folha', 66, 83, 30, 160]],
    p: [['butia', 150, 33.5, 85, -14], ['butia', 104, 39, 77, 24], ['butia', 120, 63.5, 20, 30], ['butia', 84, 57.8, 14, -20], ['butia', 130, 97.5, 55, 12]] },
  jabuticaba: { nome: 'Jabuticaba', partes: ['JABU', 'TICABA'], gosto: 'Doce, com o travo leve que lembra a casca.', detalhe: 'A fruta nasce grudada no tronco e nos galhos grossos.',
    m: [['jabuticaba', 74, 12, 26, 0], ['jabuticaba', 58, 25, 35, 60], ['jabuticaba', 46, 12, 43, -40], ['jabuticaba', 88, 88, 58, 20], ['jabuticaba', 50, 78, 71, -50], ['jabuticaba', 40, 91, 74, 90]],
    p: [['jabuticaba', 120, 34, 84, 0], ['jabuticaba', 90, 39.5, 75, 70], ['jabuticaba', 74, 40, 90, -40], ['jabuticaba', 104, 63, 20, 30], ['jabuticaba', 70, 58, 13, -30], ['jabuticaba', 104, 97.5, 55, 90]] },
  maracuja: { nome: 'Maracujá', partes: ['MARA', 'CUJÁ'], gosto: 'A mais ácida das quatro.', detalhe: 'O Brasil é o maior produtor de maracujá do mundo.',
    m: [['maracuja', 118, 11, 36, -14], ['maracuja', 132, 91, 64, 24], ['folha', 74, 83, 24, 160], ['folha', 70, 20, 86, -20]],
    p: [['maracuja', 190, 36, 84, -14], ['maracuja', 150, 63.5, 17, 30], ['folha', 120, 58, 82, 150], ['maracuja', 170, 98.5, 57, 20]] },
  pitanga: { nome: 'Pitanga', partes: ['PITAN', 'GA'], gosto: 'Doce e azeda, com um amarguinho no final.', detalhe: 'O nome vem do tupi e quer dizer vermelho.',
    m: [['pitanga', 92, 13, 32, -10], ['pitanga', 62, 24, 47, 40], ['pitanga', 104, 88, 64, 24], ['folha', 70, 80, 22, 160], ['pitanga', 50, 80, 83, -40]],
    p: [['pitanga', 150, 34, 84, -10], ['pitanga', 98, 40, 74, 40], ['pitanga', 116, 63.5, 19, 24], ['folha', 110, 57.5, 12, 150], ['pitanga', 130, 97.5, 56, 70]] },
};
const TAM = 6, PRECO_CAIXA = 48, QUADROS = 18;

// ---------- estado único: sabor e caixa. Total, rótulos e mensagem saem de derivar() ----------
const est = { sabor: 0, caixa: [] };
function derivar(caixa) {
  const n = caixa.length, falta = TAM - n, q = Object.fromEntries(ORDEM.map((s) => [s, caixa.filter((x) => x === s).length]));
  const itens = ORDEM.filter((s) => q[s]).map((s) => q[s] + ' de ' + SAB[s].nome.toLowerCase());
  return {
    n, q, falta, cheia: !falta,
    rotulo: !n ? 'Montar caixa' : falta ? `Caixa ${n}/${TAM}` : 'Pedir caixa',
    situacao: !n ? 'Sua caixa está vazia. Comece por qualquer sabor.' : !falta ? 'Caixa completa: 6 garrafas.' : falta === 1 ? 'Falta 1 garrafa.' : `Faltam ${falta} garrafas.`,
    total: falta ? `Caixa com 6: R$\u00a0${PRECO_CAIXA}` : `Total: R$\u00a0${PRECO_CAIXA}`,
    desenho: n ? 'Caixa com ' + itens.join(', ') : 'Caixa vazia',
    mensagem: falta ? null : `Oi! Quero uma caixa Saíra com 6 garrafas:\n${itens.join('\n')}\nTotal: R$ ${PRECO_CAIXA} (sem a entrega)\nMeu bairro é:`,
  };
}

// ---------- tela ----------
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const trilho = $('#trilho'), palco = $('#palco'), real = $('.real', palco), cena = $('.cena', real);
const calmo = matchMedia('(prefers-reduced-motion: reduce)'), deitado = matchMedia('(max-height: 499px) and (orientation: landscape)');
const grande = matchMedia('(min-width: 600px) and (min-height: 600px)'), largo = matchMedia('(min-width: 900px) and (min-height: 500px)');
const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), suave = (v) => v * v * (3 - 2 * v);
const solto = () => calmo.matches || deitado.matches;

// parado: celular usa 900px, tela grande 1400px
const arqGarrafa = (s) => `img/g-${s}-${grande.matches ? 1400 : 900}.webp`;
const paradas = ORDEM.map((s, i) => {
  if (!i) { const img = $('.garrafa', cena); if (!img.src.endsWith(arqGarrafa(s))) img.src = arqGarrafa(s); img.classList.add('on'); return img; }
  const img = new Image(324, 900); img.className = 'garrafa'; img.alt = 'Garrafa de gasosa Saíra sabor ' + SAB[s].nome.toLowerCase(); img.decoding = 'async';
  cena.append(img); return img;
});
const tela = document.createElement('canvas'); tela.className = 'garrafa'; tela.width = 1; tela.height = 1; tela.setAttribute('aria-hidden', 'true'); cena.append(tela);
const pincel = tela.getContext('2d');
let paradasPedidas = false;
function pedirParadas() { paradasPedidas = true; paradas.forEach((img, i) => { const a = arqGarrafa(ORDEM[i]); if (!img.getAttribute('src')?.endsWith(a)) img.src = a; }); }

// uma camada por sabor: cópia da tela (só desenho) com fundo, nome e frutas
const camadas = ORDEM.map((s) => {
  const c = document.createElement('div'); c.className = 'camada'; c.dataset.s = s; c.setAttribute('aria-hidden', 'true'); c.inert = true;
  const t = real.cloneNode(true); t.classList.remove('real'); t.dataset.s = s;
  $('.cena', t).textContent = ''; $('[data-lido]', t).remove();
  // o h1 existe uma vez só
  const h = $('h1', t), p = document.createElement('p'); p.className = 'h1'; p.textContent = h.textContent; h.replaceWith(p);
  c.append(t); palco.insertBefore(c, real); return c;
});
function textos(t, i) {
  const s = SAB[ORDEM[i]];
  $('.gosto', t).textContent = s.gosto; $('.detalhe', t).textContent = s.detalhe;
  $$('[data-ir]', t).forEach((b) => b.setAttribute('aria-pressed', +b.dataset.ir === i));
}
camadas.forEach((c, i) => textos(c, i));

// o nome ocupa sempre a mesma largura: o que muda é o eixo de largura da letra
function cabe(el, alvo) {
  let a = 50, b = 150;
  el.style.cssText = 'display:inline-block;width:auto;flex:none';
  for (let i = 0; i < 12; i++) { const m = (a + b) / 2; el.style.fontStretch = m + '%'; el.getBoundingClientRect().width > alvo ? b = m : a = m; }
  el.style.fontStretch = a + '%';
  const w = el.getBoundingClientRect().width, sobra = alvo - w;
  if (sobra > 1) { // passou do limite do eixo: estica o resto (até 1,18)
    const k = Math.min(1.18, alvo / w); el.style.transform = `scaleX(${k})`; el.style.transformOrigin = '0 0'; el.style.marginRight = w * (k - 1) + 'px';
  }
}
function frutas(c, i) {
  const cn = $('.cena', c), pc = largo.matches, curto = palco.classList.contains('curto'), W = palco.clientWidth;
  const k = pc ? lim(Math.min(W / 1440, palco.clientHeight / 872), .7, 1.2) : deitado.matches ? .55 : curto ? .78 : grande.matches ? 1.4 : 1;
  const r = cn.getBoundingClientRect(), cx = r.width / 2, cy = r.height * .55;
  cn.innerHTML = SAB[ORDEM[i]][pc ? 'p' : 'm'].filter((f) => !(pc && innerWidth < 1280 && f[2] < 45 && f[3] > 60)).map(([nome, w, x, y, g]) => {
    if (!pc) { y = (y - 20) / 68 * 100; if (curto) y = 34 + y * .62; }
    const dx = cx - r.width * x / 100, dy = cy - r.height * y / 100;
    return `<img class="fr" alt="" decoding="async" width="360" height="360" data-src="img/f-${nome}.webp" style="--w:${Math.round(w * k)}px;--x:${x}%;--y:${y}%;--g:${g}deg;--dx:${dx.toFixed(0)}px;--dy:${dy.toFixed(0)}px">`;
  }).join('');
}
let carregado = false;
function mostrarFrutas(c) { $$('img[data-src]', c).forEach((f) => { f.src = f.dataset.src; delete f.dataset.src; }); }

let nomes = [], escrito = -1, topo = 0, curso = 1, raio = 0, modoSolto = null;
function arrumar() {
  const eraSolto = modoSolto; modoSolto = solto();
  trilho.classList.toggle('solto', modoSolto);
  if (eraSolto !== null && eraSolto !== modoSolto && scrollY < trilho.offsetTop + trilho.offsetHeight) scrollTo({ top: 0, behavior: 'instant' });
  const curto = !largo.matches && !deitado.matches && palco.clientHeight + 28 < 760;
  palco.classList.toggle('curto', curto);
  camadas.map((c) => c.firstElementChild).forEach((t, i) => {
    textos(t, i);
    const partes = SAB[ORDEM[i]].partes, nome = $('.nome', t);
    const inteiro = !largo.matches && !curto;
    nome.style.cssText = '';
    nome.innerHTML = (inteiro ? [partes.join('')] : partes).map((p) => `<span>${p}</span>`).join('');
    const m = parseFloat(getComputedStyle(nome).marginLeft), cw = nome.clientWidth;
    if (largo.matches) { const w = (palco.clientWidth - 2 * m - 300) / 2; $$('span', nome).forEach((e) => cabe(e, w)); }
    else if (curto) {
      const cn = $('.cena', t), H = cn.offsetHeight - 14, w = (palco.clientWidth - 2 * m - H * .16 - 16) / 2;
      nome.style.fontSize = Math.min(w * .44, H * .17) + 'px';
      $$('span', nome).forEach((e) => cabe(e, w));
      nome.style.top = cn.offsetTop + 6 + H * .155 - nome.offsetHeight / 2 + 'px';
    } else cabe(nome.firstChild, cw);
  });
  camadas.forEach((c, i) => { frutas(c, i); if (carregado || i === est.sabor) mostrarFrutas(c); });
  topo = trilho.offsetTop - 28; curso = Math.max(1, trilho.offsetHeight - palco.offsetHeight);
  raio = Math.hypot(palco.clientWidth, palco.clientHeight) / 2 / .965;
  nomes = camadas.map((c) => { const n = $('.nome', c); return [n.style.cssText, n.innerHTML]; });
  escrito = -1; chave = ''; desenhar();
}

// ---------- quadros do giro, carregados por passagem ----------
const passagens = [];
function pedirPassagem(k) {
  if (k < 0 || k > 2 || solto() || navigator.connection?.saveData) return;
  const pasta = grande.matches ? 'd' : 'c', id = pasta + k;
  if (passagens[id]) return;
  const lista = passagens[id] = [];
  // o quadro 000 das passagens 2 e 3 é igual ao último da anterior: não baixa
  for (let q = k ? 1 : 0; q < QUADROS; q++) {
    const img = new Image();
    img.onload = () => img.decode().catch(() => {}).then(() => { lista[q] = img; if (++lista.prontos === QUADROS - (k ? 1 : 0)) { chave = ''; acordar(); } });
    img.src = `img/${pasta}/${ORDEM[k]}-${ORDEM[k + 1]}/${String(q).padStart(3, '0')}.webp`;
  }
  lista.prontos = 0;
}

// recorte em forma de tampinha (22 dentes, 6 pontos por dente)
function tampinha(cx, cy, r) {
  let p = '';
  for (let i = 0; i < 132; i++) { const a = i / 132 * 2 * Math.PI, k = r * (1 + .035 * Math.cos(22 * a)); p += `${i ? ',' : ''}${(cx + k * Math.cos(a)).toFixed(1)}px ${(cy + k * Math.sin(a)).toFixed(1)}px`; }
  return `polygon(${p})`;
}

// a posição da rolagem manda em tudo
let chave = '', destino = null, ultimoQuadro = null;
function desenhar() {
  let i = est.sabor, t = 0;
  if (!modoSolto) {
    const u = lim((scrollY - topo) / curso) * 3;
    i = Math.min(2, Math.floor(u)); t = lim((u - i - .275) / .45);
    if (carregado) { pedirPassagem(i); if (u > .02) pedirPassagem(i + 1); }
  }
  const passando = t > 0 && t < 1, visto = modoSolto ? i : t < .5 ? i : i + 1;
  if (!modoSolto) est.sabor = destino ?? visto;
  const lista = passagens[(grande.matches ? 'd' : 'c') + i];
  const q = lista && lista.prontos === QUADROS - (i ? 1 : 0) ? lista[Math.max(i ? 1 : 0, Math.round(t * (QUADROS - 1)))] : null;
  const nova = [visto, i, passando ? t.toFixed(4) : 0, !!q, est.sabor].join();
  if (nova === chave) return;
  chave = nova;

  // o texto é um só (o do sabor visto) em todas as telas; cada camada apenas o pinta na própria cor.
  // Assim o recorte muda fundo e cor, nunca a palavra, e nome, texto e sabor marcado trocam juntos na metade
  if (visto !== escrito) {
    escrito = visto;
    real.dataset.s = palco.dataset.s = ORDEM[visto];
    $('[data-lido]', real).textContent = SAB[ORDEM[visto]].nome;
    [real, ...camadas.map((c) => c.firstElementChild)].forEach((t) => {
      textos(t, visto);
      const n = $('.nome', t); [n.style.cssText, n.innerHTML] = nomes[visto];
    });
  }

  palco.classList.toggle('passando', passando);
  const base = passando ? i : visto;
  camadas.forEach((c, j) => {
    const de = j === base, para = passando && j === i + 1;
    c.classList.toggle('de', de); c.classList.toggle('para', para); c.classList.toggle('passa', passando);
    c.style.clipPath = para ? tampinha(palco.clientWidth / 2, palco.clientHeight / 2, raio * suave(lim((t - .15) / .7))) : '';
    // as frutas novas saem de trás da garrafa; as antigas andam no máximo 40px
    const sai = para ? 1 - suave(lim((t - .3) / .7)) : 0;
    $$('.fr', c).forEach((f) => { f.style.setProperty('--sai', para ? sai : de && passando ? -Math.min(40 * t, 40) / Math.max(1, Math.hypot(parseFloat(f.style.getPropertyValue('--dx')), parseFloat(f.style.getPropertyValue('--dy')))) : 0); });
  });

  // garrafa: giro nos quadros; sem quadros, fica parada e troca no meio
  const giro = passando && q;
  if (giro) {
    if (tela.width !== q.naturalWidth) { tela.width = q.naturalWidth; tela.height = q.naturalHeight; ultimoQuadro = null; }
    if (ultimoQuadro !== q) { pincel.clearRect(0, 0, tela.width, tela.height); pincel.drawImage(q, 0, 0); ultimoQuadro = q; }
  }
  tela.classList.toggle('on', !!giro);
  // só mostra a parada do outro sabor quando ela já chegou
  const alvo = paradas[visto].complete && paradas[visto].naturalWidth ? visto : paradas.findIndex((p) => p.classList.contains('on'));
  paradas.forEach((p, j) => p.classList.toggle('on', !giro && j === alvo));
}
let pedido = 0;
function acordar() { if (!pedido) pedido = requestAnimationFrame(() => { pedido = 0; desenhar(); }); }

// ---------- toque e teclado no sabor ----------
let anima = 0;
function parar() { if (anima) { cancelAnimationFrame(anima); anima = 0; destino = null; acordar(); } }
function irPara(i) {
  parar();
  if (modoSolto) { est.sabor = i; chave = ''; desenhar(); return; }
  const de = scrollY, ate = topo + curso * i / 3, dur = Math.min(1200, 700 * Math.abs(ate - de) / (curso / 3));
  destino = est.sabor = i;
  let ini = null;
  const passo = (agora) => {
    ini ??= agora;
    const p = dur ? lim((agora - ini) / dur) : 1;
    scrollTo({ top: de + (ate - de) * (p < .5 ? 2 * p * p : 1 - 2 * (1 - p) ** 2), behavior: 'instant' });
    desenhar();
    if (p < 1) anima = requestAnimationFrame(passo); else { anima = 0; destino = null; acordar(); }
  };
  anima = requestAnimationFrame(passo);
}
// só a rolagem da própria pessoa cancela a ida; tocar num botão (ex.: "Pôr na caixa") não
let dedo = false, x0 = 0, y0 = 0, espera = 0, ultimoY = scrollY, sentido = 1;
// parou no meio da passagem: termina sozinho no sabor para onde a pessoa ia (voltar ao mais próximo
// prenderia quem rola aos poucos com a seta ou a roda do mouse)
function assentar() {
  if (dedo || anima || modoSolto) return;
  const u = (scrollY - topo) / curso * 3, f = u - Math.floor(u);
  if (u > 0 && u < 3 && f > .275 && f < .725) irPara(Math.floor(u) + (sentido > 0 ? 1 : 0));
}
function aguardar() { clearTimeout(espera); espera = setTimeout(assentar, 200); }
const ouvir = (n, f) => addEventListener(n, f, { passive: true });
ouvir('wheel', parar);
ouvir('touchstart', (e) => { dedo = true; ({ clientX: x0, clientY: y0 } = e.touches[0]); });
ouvir('touchmove', (e) => { const p = e.touches[0]; if (Math.hypot(p.clientX - x0, p.clientY - y0) > 10) parar(); });
['touchend', 'touchcancel'].forEach((n) => ouvir(n, (e) => { dedo = e.touches.length > 0; aguardar(); }));
// barra de rolagem arrastada com o mouse
ouvir('mousedown', (e) => { if (e.clientX >= document.documentElement.clientWidth) { dedo = true; parar(); } });
ouvir('mouseup', () => { dedo = false; aguardar(); });
ouvir('keydown', (e) => { if (/^(Arrow(Up|Down)|Page(Up|Down)|Home|End)$/.test(e.key) || (e.key === ' ' && !e.target.closest?.('button, a, summary, dialog'))) parar(); });

// ---------- caixa ----------
const voz = $('#voz'), erro = $('#erro'), papelao = $('#papelao'), fixo = $('#fixo'), zap = $('#zap');
const bt = document.createElement('button'); bt.type = 'button'; bt.className = 'bt'; bt.dataset.por = ''; $('[data-por]', real).replaceWith(bt);
function mostrarCaixa(mudou) {
  const d = derivar(est.caixa);
  $$('[data-rotulo]').forEach((a) => { a.textContent = d.rotulo; a.classList.remove('pulso'); if (mudou && a.getClientRects().length) { void a.offsetWidth; a.classList.add('pulso'); } });
  $$('[data-por]').forEach((b) => { b.textContent = d.cheia ? 'Ver caixa' : 'Pôr na caixa'; });
  palco.classList.toggle('tem-cheia', d.cheia);
  [...papelao.children].forEach((furo, i) => {
    const s = est.caixa[i] || '';
    if ((furo.dataset.s || '') === s) return;
    furo.dataset.s = s; furo.innerHTML = s ? `<span class="tampa" data-t="${s}" style="clip-path:${TAMPA}">${SAB[s].nome}</span>` : '';
  });
  papelao.setAttribute('aria-label', d.desenho);
  $$('.linhas li').forEach((li) => {
    const n = d.q[li.dataset.s];
    $('output', li).textContent = n; $('[data-tira]', li).setAttribute('aria-disabled', !n); $('[data-poe]', li).setAttribute('aria-disabled', d.cheia);
  });
  $('#situacao').textContent = d.situacao; $('#total').textContent = d.total;
  erro.hidden = true;
  return d;
}
let TAMPA = 'none';
{ let p = []; for (let i = 0; i < 132; i++) { const a = i / 132 * 2 * Math.PI, k = 48 * (1 + .035 * Math.cos(22 * a)); p.push(`${(50 + k * Math.cos(a)).toFixed(2)}% ${(50 + k * Math.sin(a)).toFixed(2)}%`); } TAMPA = `polygon(${p})`; }
function avisarErro(t) { erro.textContent = t; erro.hidden = false; voz.textContent = ''; }
function por(s) {
  if (est.caixa.length >= TAM) { avisarErro('A caixa já tem 6. Tire uma para trocar.'); return; }
  est.caixa.push(s);
  const d = mostrarCaixa(true); voz.textContent = `${SAB[s].nome} na caixa. ${d.situacao}`;
}
function abrirZap(msg) { $('#msg').textContent = msg; zap.showModal(); }
function irCaixa() { parar(); $('#caixa').scrollIntoView({ behavior: 'instant' }); history.replaceState(null, '', '#caixa'); }
function pedirCaixa() {
  const d = derivar(est.caixa);
  if (d.mensagem) abrirZap(d.mensagem); else avisarErro(`A caixa fecha com 6. Falta escolher ${d.falta}.`);
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('button, a');
  if (!b) return;
  if (b.dataset.ir) irPara(+b.dataset.ir);
  else if ('por' in b.dataset) { if (derivar(est.caixa).cheia) irCaixa(); else por(ORDEM[est.sabor]); }
  else if (b.dataset.poe) por(b.dataset.poe);
  else if (b.dataset.tira) {
    const i = est.caixa.lastIndexOf(b.dataset.tira);
    if (i >= 0) { est.caixa.splice(i, 1); voz.textContent = mostrarCaixa(true).situacao; }
  } else if (b.id === 'limpar') { est.caixa = []; voz.textContent = mostrarCaixa(true).situacao; }
  else if (b.id === 'pedir') pedirCaixa();
  else if (b.id === 'bairro') abrirZap('Oi! Vi o site da Saíra. Vocês entregam no meu bairro? Fica em:');
  else if ('rotulo' in b.dataset && derivar(est.caixa).cheia) { e.preventDefault(); pedirCaixa(); }
  else if (b.getAttribute('href') === '#caixa') {
    // link para a caixa funciona também no segundo toque (hash já é #caixa)
    e.preventDefault(); irCaixa();
  }
});

// botão fixo do celular: só depois do palco, e some quando cobriria a caixa ou o rodapé
const visiveis = new Map();
const olho = new IntersectionObserver((es) => {
  es.forEach((e) => visiveis.set(e.target, e.isIntersecting));
  fixo.hidden = [...visiveis.values()].some(Boolean);
}, { rootMargin: '-25% 0px 0px 0px' });
[trilho, $('#caixa'), $('.final'), $('.rodape')].forEach((e) => olho.observe(e));

['animationend', 'animationcancel'].forEach((n) => document.addEventListener(n, (e) => e.target.classList.remove('pulso')));

// ---------- partida ----------
mostrarCaixa();
ouvir('scroll', () => { if (!anima && scrollY !== ultimoY) sentido = scrollY > ultimoY ? 1 : -1; ultimoY = scrollY; aguardar(); acordar(); });
let medida = '';
new ResizeObserver(() => { const m = palco.clientWidth + 'x' + palco.clientHeight + solto(); if (m !== medida) { medida = m; arrumar(); } }).observe(palco);
calmo.addEventListener('change', () => { medida = ''; arrumar(); });
document.fonts.ready.then(arrumar);
arrumar();
// depois do conteúdo: só a 1ª passagem. O resto dos sabores espera o primeiro sinal de uso (poupa dados)
const sinais = ['scroll', 'pointerdown', 'keydown'];
function resto() {
  if (carregado) return;
  sinais.forEach((n) => removeEventListener(n, resto, true));
  carregado = true; pedirParadas(); camadas.forEach(mostrarFrutas); chave = ''; acordar();
}
function depois() {
  paradas.forEach((p) => { p.onload = () => { chave = ''; acordar(); }; });
  pedirPassagem(0);
  if (scrollY > 40) resto(); else sinais.forEach((n) => addEventListener(n, resto, true));
}
document.readyState === 'complete' ? depois() : addEventListener('load', depois);
