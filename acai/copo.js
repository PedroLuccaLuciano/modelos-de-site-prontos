// Desenho do copo (estudo do designer). Só pinta o estado recebido; medidas em fração de W/H.
const TOM = { acai: { cor: '#4b1357', luz: '#7a2f86', sombra: '#2a0733' }, ninho: { cor: '#fbe9c6', luz: '#fffaf0', sombra: '#dcbc85' } };
const G = { x0: .245, x1: .755, af: .068, y0: .20, y1: .93, alt: .955 }; // boca, afunilado, altura útil
const sorte = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
function desenharCopo(cx, W, H, e, t) {
  if (!W || !H) return; // canvas sem tamanho (janela em transição)
  const total = e.camadas.reduce((s, c) => s + c.q, 0), Y0 = G.y0 * H, Y1 = G.y1 * H, h = (Y1 - Y0) * G.alt;
  const base = Y1 - H * .022;                                   // fundo grosso de vidro
  const nivelY = (q) => base - q * h;
  const meia = (y) => ((G.x1 - G.x0) / 2 - G.af * (y - Y0) / (Y1 - Y0)) * W; // meia largura do copo na altura y
  const ry = (y) => meia(y) * .13, C = W / 2;                    // achatamento da elipse: câmera um pouco acima
  const el = (y, k = 1) => { cx.beginPath(); cx.ellipse(C, y, meia(y) * k, ry(y) * k, 0, 0, 7); };
  const corpo = (ya, yb, k = 1) => { cx.beginPath(); cx.moveTo(C - meia(ya) * k, ya); cx.lineTo(C - meia(yb) * k, yb);
    cx.ellipse(C, yb, meia(yb) * k, ry(yb) * k, 0, Math.PI, 0, true); cx.lineTo(C + meia(ya) * k, ya); };
  cx.clearRect(0, 0, W, H);
  // 1 sombra de contato, não gira com o copo
  let g = cx.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, '#2a0b3066'); g.addColorStop(.55, '#2a0b3026'); g.addColorStop(1, '#2a0b3000');
  cx.save(); cx.translate(C + W * .05, Y1 + H * .012); cx.scale(W * .30, H * .042); cx.fillStyle = g; cx.beginPath(); cx.arc(0, 0, 1, 0, 7); cx.fill(); cx.restore();
  cx.save(); cx.translate(C, Y1); cx.rotate(e.ang * .35); cx.translate(-C, -Y1);
  // 2 parede de trás
  corpo(Y0, Y1); cx.fillStyle = '#ffffff2e'; cx.fill(); el(Y0); cx.fillStyle = '#ffffff24'; cx.fill();
  cx.strokeStyle = '#ffffffb0'; cx.lineWidth = W * .005; cx.beginPath(); cx.ellipse(C, Y0, meia(Y0), ry(Y0), 0, Math.PI, 0); cx.stroke();
  // 3 produto, de cima para baixo; cada camada cobre até o fundo
  let topo = total; const K = .955, incl = -e.ang * .6;
  cx.save(); cx.beginPath(); cx.rect(0, 0, W, H); 
  corpo(Y0 - H * .05, base, K); cx.closePath(); cx.clip();
  for (let i = e.camadas.length - 1; i >= 0; i--) {
    const c = e.camadas[i], T = TOM[c.tipo], y = nivelY(topo), m = meia(y) * K, primeiro = i === e.camadas.length - 1;
    const f = cx.createLinearGradient(C - m, 0, C + m, 0); // volume: sombra, cor, luz, cor, sombra
    f.addColorStop(0, T.sombra); f.addColorStop(.16, T.cor); f.addColorStop(.30, T.luz); f.addColorStop(.46, T.cor); f.addColorStop(.8, T.cor); f.addColorStop(1, T.sombra);
    cx.fillStyle = f; cx.beginPath(); cx.moveTo(C - m * 1.1, H);
    for (let k = 0; k <= 48; k++) { const u = k / 24 - 1, x = C + u * m * 1.02;
      const arco = Math.sqrt(Math.max(0, 1 - Math.min(1, u * u))) * ry(y);            // frente da elipse
      const mole = primeiro ? 0 : (Math.sin(u * 5 + i * 2.3) * .011 + Math.sin(u * 11 + i) * .005) * H; // creme grosso não assenta reto
      cx.lineTo(x, y + arco + mole + (x - C) * incl + Math.sin(u * 6 + t / 180 + i * 2) * e.onda * H); }
    cx.lineTo(C + m * 1.1, H); cx.fill();
    if (primeiro) { // superfície
      cx.save(); cx.translate(C, y); cx.rotate(Math.atan(incl)); const s = cx.createLinearGradient(0, -ry(y), 0, ry(y)); s.addColorStop(0, T.cor); s.addColorStop(1, T.luz);
      cx.fillStyle = s; cx.beginPath(); cx.ellipse(0, H * .003, m, ry(y) + H * .007, 0, 0, 7); cx.fill();
      cx.strokeStyle = T.luz; cx.globalAlpha = .75; cx.lineWidth = W * .004; for (const r of [.72, .42]) { cx.beginPath(); cx.ellipse(-m * .04, ry(y) * .05, m * r, ry(y) * r, 0, .5, 4.6); cx.stroke(); } cx.restore(); }
    topo -= c.q;
  }
  cx.restore();
  // 4 fio que cai, com monte na chegada
  if (e.servindo) { const T = TOM[e.servindo], y = nivelY(total), l = W * .021;
    const f = cx.createLinearGradient(C - l, 0, C + l, 0); f.addColorStop(0, T.sombra); f.addColorStop(.35, T.luz); f.addColorStop(1, T.cor); cx.fillStyle = f;
    cx.beginPath(); cx.moveTo(C - l * 1.25, 0); for (let k = 0; k <= 20; k++) cx.lineTo(C - l * (1.25 - .45 * k / 20) + Math.sin(k * .7 - t / 70) * l * .16, y * k / 20);
    for (let k = 20; k >= 0; k--) cx.lineTo(C + l * (1.25 - .45 * k / 20) + Math.sin(k * .7 - t / 70 + 1) * l * .16, y * k / 20); cx.fill();
    cx.beginPath(); cx.moveTo(C - l * 4, y + H * .004); cx.quadraticCurveTo(C - l, y, C - l * .8, y - H * .03); cx.lineTo(C + l * .8, y - H * .03); cx.quadraticCurveTo(C + l, y, C + l * 4, y + H * .004); cx.quadraticCurveTo(C, y + H * .022, C - l * 4, y + H * .004); cx.fill(); }
  // 5 coberturas, de trás para a frente, presas à superfície
  if (total > .03) { const y = nivelY(total); cx.save(); cx.translate(C, y); cx.rotate(Math.atan(incl)); cx.translate(-C, -y); coberturas(cx, W, H, C, y, meia(y) * .9, ry(y), e.cob || [], e.queda || {}); cx.restore(); }
  // 6 vidro da frente
  cx.save(); corpo(Y0, Y1); cx.closePath(); cx.clip();
  const x0 = C - meia(Y0), x1 = C + meia(Y0); g = cx.createLinearGradient(x0, 0, x1, 0);
  g.addColorStop(0, '#2a0b3055'); g.addColorStop(.05, '#ffffff40'); g.addColorStop(.09, '#ffffff00'); g.addColorStop(.9, '#ffffff00'); g.addColorStop(.96, '#ffffff33'); g.addColorStop(1, '#2a0b3055');
  cx.fillStyle = g; cx.fillRect(0, 0, W, H);
  const faixa = (u, l, a) => { const y = Y0 + ry(Y0) + H * .02, yb = Y1 - H * .07; cx.fillStyle = `rgba(255,255,255,${a})`; cx.beginPath();
    cx.moveTo(C + meia(y) * u, y); cx.lineTo(C + meia(y) * (u + l), y + H * .004); cx.lineTo(C + meia(yb) * (u + l * .8), yb); cx.lineTo(C + meia(yb) * u, yb - H * .01); cx.closePath(); cx.fill(); };
  faixa(-.80, .13, .42); faixa(-.62, .035, .30); faixa(.74, .06, .24);
  el(base + H * .004, .9); cx.strokeStyle = '#ffffff70'; cx.lineWidth = W * .004; cx.stroke();
  for (let i = 0; i < 34; i++) { const y = Y0 + H * (.10 + sorte(i + 200) * .56), x = C + (sorte(i + 300) * 1.8 - .9) * meia(y), d = W * (.002 + sorte(i + 500) ** 3 * .006); // gotas de gelado
    cx.fillStyle = '#2a0b3030'; cx.beginPath(); cx.ellipse(x, y + d * .5, d, d * 1.25, 0, 0, 7); cx.fill(); cx.fillStyle = '#ffffffa6'; cx.beginPath(); cx.ellipse(x, y, d, d * 1.2, 0, 0, 7); cx.fill(); }
  cx.restore();
  // 7 marcas de tamanho gravadas no vidro (0,40 e 0,75)
  for (const q of [.40, .75]) { const y = nivelY(q), m = meia(y); for (const [cor, d] of [['#2a0b3059', W * .003], ['#ffffffe6', 0]]) { cx.strokeStyle = cor; cx.lineWidth = W * .005; cx.beginPath(); cx.ellipse(C, y + d, m * .985, ry(y), 0, .50, 1.05); cx.stroke(); }
    const x = C + m * .80, letra = Math.max(W * .026, 14 * (e.esc || 1)), r = letra * .81 * (e.pulso?.[q < .5 ? 'M' : 'G'] || 1), yy = y + ry(y) * .72; cx.fillStyle = '#fffffff0'; cx.beginPath(); cx.arc(x, yy, r, 0, 7); cx.fill();
    cx.fillStyle = '#2a0b30'; cx.font = `700 ${letra}px Rubik, sans-serif`; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(q < .5 ? 'M' : 'G', x, yy + W * .001); }
  // 8 contorno e boca
  corpo(Y0, Y1); cx.strokeStyle = '#ffffffc0'; cx.lineWidth = W * .006; cx.stroke();
  cx.beginPath(); cx.ellipse(C, Y0, meia(Y0), ry(Y0), 0, 0, Math.PI); cx.lineWidth = W * .009; cx.strokeStyle = '#fffffff0'; cx.stroke();
  cx.beginPath(); cx.ellipse(C, Y0 + W * .007, meia(Y0) * .99, ry(Y0), 0, .1, Math.PI - .1); cx.lineWidth = W * .003; cx.strokeStyle = '#2a0b3040'; cx.stroke();
  cx.restore();
}
function coberturas(cx, W, H, C, y, m, r, lista, queda) {
  const P = []; lista.forEach((tipo, k) => { const n = { granola: 34, banana: 5 }[tipo] || 0;
    for (let i = 0; i < n; i++) { const a = sorte(i * 3.1 + k * 17 + 1) * 6.28, d = Math.sqrt(sorte(i * 7.7 + k * 5 + 2)) * .86, z = Math.sin(a) * d;
      P.push({ tipo, i, x: C + Math.cos(a) * d * m, z, y: y + z * r - (1 - d) * H * .055, giro: sorte(i + k * 9) * 6.28 }); } });
  P.sort((a, b) => a.z - b.z);
  for (const p of P) { const q = queda[p.tipo] ?? 1, u = W * .01; if (q <= 0) continue; cx.save(); cx.translate(p.x, p.y - (1 - q) * H * .25);
    if (p.tipo === 'granola') { const s = u * (1.5 + sorte(p.i + 50) * 1.4), cor = ['#c98a3c', '#a8662a', '#e0ad62', '#7d4620'][p.i % 4]; cx.rotate(p.giro); cx.fillStyle = '#2a0b3050'; cx.beginPath(); cx.ellipse(0, s * .35, s, s * .7, 0, 0, 7); cx.fill();
      cx.fillStyle = cor; cx.beginPath(); for (let k = 0; k < 7; k++) { const a = k / 7 * 6.28, d = s * (.72 + sorte(p.i * 9 + k) * .45); cx.lineTo(Math.cos(a) * d, Math.sin(a) * d * .75); } cx.closePath(); cx.lineJoin = 'round'; cx.lineWidth = u * .5; cx.strokeStyle = cor; cx.stroke(); cx.fill();
      cx.fillStyle = '#ffffff59'; cx.beginPath(); cx.ellipse(-s * .2, -s * .25, s * .35, s * .16, 0, 0, 7); cx.fill(); }
    if (p.tipo === 'banana') { const s = u * 5.2; cx.rotate((sorte(p.i + 3) - .5) * .7); cx.fillStyle = '#2a0b3045'; cx.beginPath(); cx.ellipse(u * .4, u * 2, s, s * .55, 0, 0, 7); cx.fill();
      cx.fillStyle = '#e2b64c'; cx.beginPath(); cx.ellipse(0, u * 1.2, s, s * .55, 0, 0, 7); cx.fill(); cx.fillStyle = '#fdeeb5'; cx.beginPath(); cx.ellipse(0, 0, s, s * .55, 0, 0, 7); cx.fill();
      cx.fillStyle = '#f3d98a'; cx.beginPath(); cx.ellipse(0, 0, s * .5, s * .27, 0, 0, 7); cx.fill(); cx.fillStyle = '#8a5a2a'; for (let k = 0; k < 6; k++) { const a = k * 1.047; cx.beginPath(); cx.ellipse(Math.cos(a) * s * .27, Math.sin(a) * s * .15, u * .32, u * .2, a, 0, 7); cx.fill(); } }
    cx.restore(); }
}
