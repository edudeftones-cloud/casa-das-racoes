// Contagem de toques nos botões de contato. Sem cookies, sem dado pessoal e desligada na demonstração.
const ACOES = ['ligar', 'whatsapp', 'agendar', 'rota'];
export const evento = (el, pagina) => ACOES.includes(el?.dataset.m) ? { acao: el.dataset.m, pagina, lugar: el.dataset.lugar ?? '' } : null;
export function medir(site, { acao, pagina, lugar }, enviar = globalThis.navigator?.sendBeacon?.bind(navigator)) {
  if (site.demo || !site.medicao || !enviar) return false;
  try { return !!enviar(site.medicao, JSON.stringify({ acao, pagina, lugar })); } catch { return false; }
}
