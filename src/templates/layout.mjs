import { icon, paw, sticker, underline } from './art.mjs';
import { marca } from './pendencias.mjs';
import { contato, linkContato } from '../js/contato.js';
export const SOS = 'EMERGÊNCIA: preciso de atendimento veterinário agora.';
export const oi = site => `Oi, ${site.marca}! Tenho uma dúvida sobre o meu pet.`;
export const linkQR = site => linkContato(site, 'plantao', 'whatsapp', oi(site));
export const nome = (k, v) => v.nome + marca(k, 'vets-nomes');
export const vet = (k, v) => `${v.titulo} · ${v.crmv || 'CRMV' + marca(k, 'paula-crmv')}`;
export const retrato = (k, v) => v.foto ? k.img(v.foto, '', '64px') : paw();
const quem = k => { const v = k.site.veterinarios[0]; return `${v.nome} · ${v.crmv}`; };
const rt = k => `Responsável técnico: ${k.site.responsavelTecnico ? esc(k.site.responsavelTecnico) : marca(k, 'responsavel-tecnico')}`;
export const cap = s => s[0].toUpperCase() + s.slice(1);
export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/** Utilitários por página: caminhos relativos e imagens responsivas. */
export function kit(ctx, root) {
  const img = (name, alt, sizes = '100vw', { cls = '', eager = false, style = '', prio = false } = {}) => {
    const m = ctx.images[name]; if (!m) throw new Error('imagem ausente: ' + name);
    const src = w => `${root}assets/img/${name}-${w}.webp`, mid = m.widths[Math.min(1, m.widths.length - 1)];
    return `<img src="${src(mid)}" srcset="${m.widths.map(w => `${src(w)} ${w}w`).join(', ')}" sizes="${sizes}" width="${m.w}" height="${m.h}" alt="${esc(alt)}"${cls ? ` class="${cls}"` : ''}${style ? ` style="${style}"` : ''}${eager ? '' : ' loading="lazy"'}${prio ? ' fetchpriority="high"' : ''} decoding="async">`;
  };
  return { root, img, ...ctx, btn: (href, t, cls = '', ic = 'arrow') => `<a class="btn ${cls}" href="${root}${href}"><span>${t}</span>${icon(ic)}</a>` };
}
/** Botão ou link de contato. Sem número confirmado, só explica que é demonstração. */
export function acao(k, { tipo = 'plantao', canal = 'whatsapp', texto = '', lugar, cls = '', aria = '', dentro }) {
  const l = linkContato(k.site, tipo, canal, texto);
  return `<a${cls ? ` class="${cls}"` : ''} data-m="${canal}" data-lugar="${lugar}"${aria ? ` aria-label="${esc(aria)}"` : ''} ${l ? `href="${esc(l)}"${canal === 'whatsapp' ? ' target="_blank" rel="noopener"' : ''}` : `href="${k.root}emergencia/#demonstracao" data-demo="${canal}" data-msg="${esc(texto)}"`}>${dentro}</a>`;
}
const NAV = [['', 'Início', 'home'], ['loja/', 'Loja', 'loja'], ['#agendar', 'Agendar', 'agendar'], ['sobre/', 'A clínica', 'sobre'], ['contato/', 'Contato', 'contato']];
const iconBtn = (act, label, ic, extra = '', cls = '') => `<button type="button" class="ibtn ${cls}" data-act="${act}" aria-label="${label}">${ic}${extra}</button>`;

export function header(k, page) {
  const { root, site } = k;
  const link = ([h, t, id]) => `<a href="${h[0] === '#' ? (page === 'home' ? h : root + h) : root + (h || './')}"${page === id ? ' aria-current="page"' : ''}>${t}</a>`;
  return `<header class="header" id="topo">
  <a class="logo" href="${root || './'}" aria-label="${site.marca}, página inicial"><img src="${root}assets/marca/logo-240.webp" srcset="${root}assets/marca/logo-240.webp 240w, ${root}assets/marca/logo-480.webp 480w" sizes="110px" width="240" height="131" alt=""><span hidden>${paw()}</span></a>
  <nav class="nav" aria-label="Principal">${NAV.map(link).join('')}</nav>
  <div class="header__acts">
    ${page === 'home' ? iconBtn('search', 'Buscar', icon('search'), '', 'ibtn--search') : ''}
    ${iconBtn('wish', 'Favoritos', icon('star'), '<span class="badge" data-wish-count hidden></span>', 'ibtn--hot')}
    ${iconBtn('cart', 'Abrir carrinho', icon('cart'), '<span class="badge" data-cart-count hidden></span>')}
    <div class="acct"><button type="button" class="ibtn ibtn--user" data-act="account" aria-label="Sua conta" aria-expanded="false" aria-controls="acct-menu">${paw()}</button>
      <div class="acct__menu" id="acct-menu" hidden><div class="acct__top"><span class="acct__av">${paw()}</span><p><b data-acct-name>Oi, tudo bem?</b><small data-acct-sub>Você está como visitante</small></p></div>
      <a class="acct__cta" href="${root}conta/"><span data-acct-cta>Entrar ou criar conta</span>${icon('arrow')}</a><a href="${root}conta/#pedidos">${icon('truck')}Seus pedidos</a><button type="button" data-act="wish">${icon('star')}Favoritos</button><button type="button" data-act="cart">${icon('cart')}Carrinho</button></div></div>
    ${iconBtn('menu', 'Abrir menu', icon('menu'), '', 'ibtn--menu')}
  </div></header>`;
}

export function dialogs(k) {
  const { root, site } = k;
  const head = (t, id) => `<div class="drawer__head"><h2 id="${id}">${t}</h2><button type="button" class="ibtn" data-close aria-label="Fechar">${icon('x')}</button></div>`;
  return `<dialog class="drawer" id="cart" aria-labelledby="cart-t">${head('seu carrinho', 'cart-t')}<div class="drawer__body" data-cart-body data-lenis-prevent></div><div class="drawer__foot" data-cart-foot></div></dialog>
<dialog class="drawer" id="wish" aria-labelledby="wish-t">${head('seus favoritos', 'wish-t')}<div class="drawer__body" data-wish-body data-lenis-prevent></div></dialog>
<dialog class="searchbox" id="search" aria-label="Buscar na loja"><form action="${root}loja/" method="get" role="search">${icon('search')}<input type="search" name="q" placeholder="Buscar ração, petiscos, brinquedos..." aria-label="O que você procura?" autocomplete="off"><button class="btn btn--sm" type="submit">Buscar</button></form><div class="searchbox__res" data-search-res aria-live="polite"></div></dialog>
<dialog class="mmenu" id="menu" aria-label="Menu"><button type="button" class="ibtn" data-close aria-label="Fechar menu">${icon('x')}</button><nav aria-label="Menu do celular">${NAV.map(([h, t]) => `<a href="${root}${h || './'}">${t}</a>`).join('')}<a href="${root}emergencia/">Emergência</a></nav>${acao(k, { canal: 'ligar', lugar: 'menu', cls: 'btn btn--sos', dentro: `<span>Ligar para o plantão</span>${icon('tel')}` })}<button type="button" class="mmenu__search" data-act="search">${icon('search')} Buscar na loja</button>${acao(k, { tipo: 'loja', texto: oi(site), lugar: 'menu', cls: 'btn btn--lime', dentro: `<span>Chamar no WhatsApp</span>${icon('whatsapp')}` })}${sticker('smiley')}</dialog>
<dialog class="demo-d" id="demo" aria-labelledby="demo-t"><h2 id="demo-t">isto é uma demonstração</h2><p data-demo-txt></p><blockquote data-demo-msg hidden></blockquote><button type="button" class="btn" data-close><span>entendi</span></button></dialog>
<div class="toasts" role="status" aria-live="polite"></div>`;
}
const soc = s => `<div class="social">${[['instagram', 'Instagram'], ['linkedin', 'LinkedIn'], ['tiktok', 'TikTok'], ['facebook', 'Facebook']].filter(([i]) => s.redes[i]).map(([i, l]) => `<a href="${s.redes[i]}" aria-label="${l}">${icon(i)}</a>`).join('')}</div>`;
export const maps = s => `https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(`${s.endereco.rua}, ${s.endereco.bairro}, ${s.endereco.cidade} - ${s.endereco.uf}, ${s.endereco.cep}`)}${s.endereco.googleId ? `&amp;query_place_id=${s.endereco.googleId}` : ''}`;

export function footer(k) {
  const { root, site } = k, col = (t, l) => `<div><h2 class="tag">${t}</h2><ul>${l.map(([h, n]) => `<li><a href="${root}${h || './'}">${n}</a></li>`).join('')}</ul></div>`;
  return `<footer class="foot"><div class="foot__grid"><div class="foot__brand"><p class="foot__logo"><img src="${root}assets/marca/logo-480.webp" width="240" height="131" alt="${site.marca}" loading="lazy"></p><p>${site.slogan}</p></div>
${col('loja', [['loja/', 'Todos os produtos'], ['loja/?categoria=petiscos', 'Ração e petiscos'], ['loja/?categoria=brinquedos', 'Brinquedos'], ['loja/?categoria=camas', 'Caminhas']])}
${col('a casa', [['emergencia/', 'Emergência'], ['sobre/', 'A clínica'], ['#agendar', 'Agendar'], ['contato/', 'Contato'], ['carrinho/', 'Seu carrinho'], ['', 'Página inicial']])}
<div><h2 class="tag">fale com a gente</h2><p>${acao(k, { tipo: 'loja', texto: oi(site), lugar: 'rodape', dentro: `WhatsApp ${contato(site, 'loja').exibir}` })}<br><b>Plantão 24h todos os dias</b></p><p>${site.endereco.rua}<br>${site.endereco.bairro}</p>${soc(site)}</div></div>
<div class="foot__end"><span>© ${k.year} ${site.marca}.${site.demo ? ' Loja de demonstração.' : ''}</span><span>${quem(k)}<br>${rt(k)}</span></div></footer>`;
}
export function footerHome(k) {
  const { root, site } = k;
  const link = (h, t, ext) => `<a class="bf__link" href="${h}"${ext ? ' target="_blank" rel="noopener"' : ''}><span>${t}</span>${underline}</a>`;
  return `<footer class="bigfoot"><div class="bigfoot__in"><div class="bigfoot__cols">
<div><p class="bf__tag">plantão 24h</p><h2 data-wiggle="1">bicho passou mal?</h2>${acao(k, { canal: 'ligar', lugar: 'rodape', cls: 'bf__link', dentro: `<span>ligar para o plantão</span>${underline}` })}${link(root + 'emergencia/', 'quando correr para cá')}</div>
<div><p class="bf__tag">a loja</p><h2 class="bf__ad">${site.endereco.rua}<br>${site.endereco.bairro}, ${site.endereco.cidade}</h2>${link(maps(site), 'Google Maps', 1)}</div>
<div><p class="bf__tag">contato</p><h2>${acao(k, { tipo: 'loja', texto: oi(site), lugar: 'rodape', cls: 'bf__mail', dentro: contato(site, 'loja').exibir }).replace('<a', '<a data-wiggle="1"')}<a data-wiggle="1" href="${site.redes.instagram}" target="_blank" rel="noopener">@casadasracoescpa</a></h2><p class="bigfoot__note">Loja e banho de segunda a sábado, das 8h às 18h. Plantão veterinário todos os dias, 24 horas.${marca(k, 'horarios')}</p><p class="bigfoot__note">${quem(k)}<br>${rt(k)}</p>${soc(site)}</div></div>
<div class="bigfoot__logo"><div class="bf__fs" aria-hidden="true">${['boom', 'smiley', 'heartc', 'cem', 'hands', 'camera'].map((s, i) => `<span class="fs fs--${i}">${sticker(s)}</span>`).join('')}</div><p aria-hidden="true">${paw()}<span>${site.marca}</span></p></div>
<p class="bf__end">© ${k.year} ${site.marca}.${site.demo ? ' Site de demonstração.' : ''}</p></div></footer>`;
}

export function shell(k, { page, title, desc, path, body, foot = footer(k), css = [], js = [], libs = [], ld = [], og = 'home_flowers', noindex = false, preload = '' }) {
  const { root, site, v } = k, abs = site.url + path, ogm = k.images[og]; noindex = noindex || site.demo;
  return `<!doctype html>
<html lang="pt-BR" data-root="${root}" data-page="${page}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${abs}">`}
<meta property="og:type" content="website"><meta property="og:locale" content="pt_BR"><meta property="og:site_name" content="${site.marca}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${abs}"><meta property="og:image" content="${site.url}assets/img/${og}-${ogm.widths.at(-1)}.webp"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="${page === 'home' ? '#fbf6ea' : '#f8f2e2'}"><link rel="icon" href="${root}assets/marca/icone-512.png" type="image/png"><link rel="apple-touch-icon" href="${root}assets/marca/icone-512.png">
<link rel="preload" href="${root}assets/fonts/nunito.woff2" as="font" type="font/woff2" crossorigin>${preload}
${['base', ...css].map(c => `<link rel="stylesheet" href="${root}assets/css/${c}.css?v=${v}">`).join('')}
<script>document.documentElement.classList.add('js')</script>
${libs.map(l => `<script defer fetchpriority="low" src="${root}assets/lib/${l}.js"></script>`).join('')}
${['core', ...js].map(j => `<script type="module" fetchpriority="low" src="${root}assets/js/${j}.js?v=${v}"></script>`).join('')}
${ld.map(o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`).join('')}
</head>
<body><a class="skip" href="#conteudo">Pular para o conteúdo</a><div class="progress" aria-hidden="true"></div>
${header(k, page)}
<main id="conteudo" tabindex="-1">${body}</main>
${foot}
${page === 'carrinho' || page === 'emergencia' ? '' : `<a class="sos" href="${root}emergencia/"><span class="sos__dot" aria-hidden="true"></span>${icon('tel')}<span>Emergência <b>24h</b></span></a>`}
${page === 'carrinho' ? '' : `<nav class="barra" aria-label="Contato rápido">${acao(k, { canal: 'ligar', lugar: 'barra', cls: 'barra__l', dentro: `${icon('tel')}<span>Ligar</span>` })}${acao(k, { texto: SOS, lugar: 'barra', dentro: `${icon('whatsapp')}<span>WhatsApp</span>` })}<a href="${page === 'home' ? '' : root}#agendar">${icon('cal')}<span>Agendar</span></a></nav>`}
${dialogs(k)}
</body></html>`;
}
