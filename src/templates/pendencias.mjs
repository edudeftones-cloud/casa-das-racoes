// O que ainda falta o dono confirmar (src/data/pendencias.json).
/** Etiqueta "a confirmar": só na demonstração e só enquanto o item estiver aberto. */
export function marca(k, id) {
  const p = k.pendencias.find(p => p.id === id); if (!p) throw new Error('pendência desconhecida: ' + id);
  return k.site.demo && !p.resolvido ? ' <span class="aconfirmar">a confirmar</span>' : '';
}
/** Lista o que impede tirar o site da demonstração. */
export function checarLancamento(site, pendencias) {
  if (site.demo) return [];
  const c = site.contato, falta = [c.plantao, c.loja].some(x => x && x.confirmado !== true) ? ['contato: número sem confirmação'] : [];
  if (!site.responsavelTecnico) falta.push('responsavelTecnico: informe o responsável técnico');
  return [...falta, ...pendencias.filter(p => !p.resolvido).map(p => `${p.id}: ${p.pergunta}`)];
}
