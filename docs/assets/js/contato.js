// Contato da loja num lugar só: texto, ligação e WhatsApp saem do mesmo número (site.json > contato).
import { maskPhone, waLink } from './logic.js?v=4ccb6198';

/** tipo: 'plantao', 'loja' ou 'pedido'. Sem número próprio, a loja usa o do plantão. */
export function contato(site, tipo) {
  const c = tipo === 'plantao' ? site.contato.plantao : site.contato.loja ?? site.contato.plantao, numero = String(c.numero).replace(/\D/g, '');
  if (!/^55\d{10,11}$/.test(numero)) throw new Error(`contato "${tipo}": número inválido (${c.numero}). Use 55, DDD e telefone.`);
  // Os produtos da demonstração são fictícios: esse pedido não pode chegar à loja de verdade.
  return { numero, exibir: maskPhone(numero.slice(2)), ativo: c.confirmado === true && !(tipo === 'pedido' && site.demo) };
}
/** canal: 'ligar' ou 'whatsapp'. Devolve null quando o botão deve só mostrar o aviso. */
export function linkContato(site, tipo, canal, texto = '') {
  const c = contato(site, tipo);
  return !c.ativo ? null : canal === 'ligar' ? `tel:+${c.numero}` : waLink(c.numero, texto);
}
