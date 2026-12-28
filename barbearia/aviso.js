const msgs = {
  topo: 'Olá! Quero marcar um horário. Dia: ___ Horário: ___ Serviço: ___',
  precos: 'Olá! Quero marcar: (corte / barba / corte e barba / infantil). Dia: ___ Horário: ___'
};
const zap = document.getElementById('zap');
let quemAbriu;

document.querySelectorAll('[data-msg]').forEach(b => b.addEventListener('click', () => {
  quemAbriu = b;
  document.getElementById('zap-msg').textContent = msgs[b.dataset.msg];
  zap.showModal();
}));
zap.addEventListener('click', e => { if (e.target === zap && e.detail < 2) zap.close(); });
zap.addEventListener('close', () => quemAbriu.focus({ preventScroll: true }));

// Barra do celular: só depois que o botão do topo passou e antes de o botão final aparecer
const fixo = document.getElementById('fixo');
const topo = document.getElementById('marcar-topo');
const final = document.getElementById('marcar-final');
function barra() {
  if (zap.open) return;
  fixo.hidden = !(topo.getBoundingClientRect().bottom < 0 && final.getBoundingClientRect().top > innerHeight);
}
addEventListener('scroll', barra, { passive: true });
addEventListener('resize', barra);
barra();
