// Regras puras da loja (sem DOM). Dinheiro sempre em centavos inteiros.
const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
export const money = c => brl.format(c / 100).replace(/\u00a0/g, ' ');
export const clampQty = (q, max = 99) => Math.max(0, Math.min(Math.trunc(Number(q)) || 0, max));

/** Remove itens inexistentes ou corrompidos e respeita o estoque. */
export function cleanCart(lines, products) {
  if (!Array.isArray(lines)) return [];
  const seen = new Set();
  return lines.flatMap(l => {
    const p = products.find(p => p.id === l?.id);
    const qty = p ? clampQty(l.qty, p.estoque) : 0;
    if (!qty || seen.has(p.id)) return [];
    seen.add(p.id);
    return [{ id: p.id, qty }];
  });
}

export function totals(lines, products, entrega, retirada = false) {
  const subtotal = lines.reduce((s, l) => s + (products.find(p => p.id === l.id)?.preco ?? 0) * l.qty, 0);
  const gratis = retirada || subtotal >= entrega.gratisAcimaDe;
  const frete = !subtotal || gratis ? 0 : entrega.frete;
  return { subtotal, frete, total: subtotal + frete, falta: Math.max(0, entrega.gratisAcimaDe - subtotal), progresso: Math.min(1, subtotal / entrega.gratisAcimaDe) };
}

const plain = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
export function filterProducts(products, { q = '', cat = '', sort = 'destaques' } = {}) {
  const terms = plain(q).split(/\s+/).filter(Boolean);
  const out = products.filter(p => (!cat || p.cat === cat) && terms.every(t => plain(` ${p.nome} ${p.catNome ?? ''} ${p.desc}`).split(/[^a-z0-9]+/).some(w => w.startsWith(t))));
  const by = { menor: (a, b) => a.preco - b.preco, maior: (a, b) => b.preco - a.preco, nome: (a, b) => a.nome.localeCompare(b.nome, 'pt-BR') }[sort];
  return by ? out.sort(by) : out;
}

export const validators = {
  nome: v => v.trim().length >= 2 ? '' : 'Conta pra gente o seu nome.',
  email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Esse e-mail parece incompleto. Exemplo: voce@email.com',
  telefone: v => /^\d{10,11}$/.test(v.replace(/\D/g, '')) ? '' : 'Informe o telefone com DDD.',
  cep: v => /^\d{8}$/.test(v.replace(/\D/g, '')) ? '' : 'O CEP tem 8 números.',
  endereco: v => v.trim().length >= 5 ? '' : 'Informe a rua e o número.',
  cidade: v => v.trim().length >= 2 ? '' : 'Informe a cidade.',
  pedido: v => /^c[pr]-?\d{4,}$/i.test(v.trim()) ? '' : 'O número começa com CR, como CR-12345.',
  mensagem: v => v.trim().length >= 10 ? '' : 'Escreva um pouquinho mais (pelo menos 10 letras).'
};
export const maskCep = v => v.replace(/\D/g, '').slice(0, 8).replace(/^(\d{5})(\d)/, '$1-$2');
export const maskPhone = v => {
  const d = v.replace(/\D/g, '').slice(0, 11);
  if (d.length <= 2) return d;
  const cut = d.length > 10 ? 7 : 6;
  return `(${d.slice(0, 2)}) ${d.slice(2, cut)}${d.length > cut ? '-' + d.slice(cut) : ''}`;
};

/** Aberto agora, no fuso da loja e não no do visitante. */
export function isOpen(h, now = new Date()) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: h.fuso, weekday: 'short', hour: 'numeric', hourCycle: 'h23' }).formatToParts(now).map(p => [p.type, p.value]));
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(parts.weekday);
  return h.dias.includes(day) && +parts.hour >= h.abre && +parts.hour < h.fecha;
}

export const waLink = (phone, text) => `https://wa.me/${String(phone).replace(/\D/g, '')}?text=${encodeURIComponent(text)}`;
export function orderText(o, marca) {
  return [`Oi, ${marca}! Fiz um pedido pelo site.`, `Pedido ${o.numero}`, '', ...o.itens.map(i => `${i.qty}x ${i.nome}: ${money(i.preco * i.qty)}`), '',
    `Frete: ${o.frete ? money(o.frete) : 'grátis'}`, `Total: ${money(o.total)}`, `Pagamento: ${o.pagamento}`,
    o.retirada ? 'Retirada na loja' : `Entrega: ${o.endereco}, ${o.cidade}, CEP ${o.cep}`, `Nome: ${o.nome}`, ...(o.telefone ? [`WhatsApp: ${o.telefone}`] : [])].join('\n');
}
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/** Data daqui a `n` dias úteis (pula sábado e domingo). */
export function workdays(from, n) { const d = new Date(from); while (n > 0) { d.setDate(d.getDate() + 1); if (d.getDay() % 6) n--; } return d; }
const dia = d => d.toLocaleDateString('pt-BR', { weekday: 'short', day: 'numeric', month: 'short' }).replace(/[.,]|de /g, '').trim();
/** "qua 23 dez e sex 25 dez": prazo de 2 a 4 dias úteis. */
export const deliveryWindow = from => `${dia(workdays(from, 2))} e ${dia(workdays(from, 4))}`;

/** Mensagem de agendamento que chega pronta no WhatsApp. `dia` vem do input date (aaaa-mm-dd). */
export function agendaText(a, marca) {
  const [y, m, d] = String(a.dia).split('-').map(Number), dt = new Date(y, m - 1, d);
  const dia = `${dt.toLocaleDateString('pt-BR', { weekday: 'long' })}, ${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}`;
  return [`Olá, ${marca}! Quero agendar pelo site.`, '', `Serviço: ${a.servico}`, `Bicho: ${a.pet} (${a.especie.toLowerCase()}, porte ${a.porte.toLowerCase()})`, `Dia: ${dia}, de ${a.periodo}`,
    ...(a.busca ? ['Quero que busquem em casa'] : []), `Meu nome: ${a.tutor}`, '', 'Pode confirmar o horário?'].join('\n');
}
export const isoDay = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** Banho só em dia de loja aberta. `dia` em aaaa-mm-dd; devolve o aviso ou ''. */
export function avisoDia(servico, dia, h) {
  if (!dia || !/^banho/i.test(servico)) return '';
  const [y, m, d] = dia.split('-').map(Number), n = new Date(y, m - 1, d).getDay();
  return h.dias.includes(n) ? '' : `${['Aos domingos', 'Às segundas', 'Às terças', 'Às quartas', 'Às quintas', 'Às sextas', 'Aos sábados'][n]} a loja fecha. Escolha outro dia para o banho.`;
}
