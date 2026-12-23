import { shell, acao, maps, SOS, nome, vet, retrato } from './layout.mjs';
import { icon } from './art.mjs';
import { marca } from './pendencias.mjs';
import { contato } from '../js/contato.js';

export function emergencia(k) {
  const { site } = k, e = site.endereco, c = contato(site, 'plantao');
  const sinais = ['dificuldade para respirar', 'convulsão ou desmaio', 'sangramento que não para', 'atropelamento ou queda', 'suspeita de veneno', 'não consegue fazer xixi'];
  const antes = ['Ligue avisando que está a caminho.', 'Leve a embalagem do que ele comeu ou tomou.', 'Não provoque vômito nem dê leite, remédio ou receita caseira.'];
  const body = `<section class="emer wrap"><h1 class="h-xxl">bicho <em class="g">passou mal?</em></h1><p class="lead">Ligue agora. O plantão atende 24 horas.${marca(k, 'plantao-ligacao')}</p>
<p class="emer__a">${acao(k, { canal: 'ligar', lugar: 'emergencia', cls: 'btn btn--sos', dentro: `<span>Ligar agora</span>${icon('tel')}` })}${acao(k, { texto: SOS, lugar: 'emergencia', cls: 'btn btn--zap', dentro: `<span>WhatsApp</span>${icon('whatsapp')}` })}</p>
${c.ativo ? `<p class="emer__n">${c.exibir}</p>` : '<p class="emer__demo" id="demonstracao" tabindex="-1">Esta é uma demonstração. O número do plantão ainda será confirmado.</p>'}
<p class="emer__end">${e.rua}, ${e.bairro}, ${e.cidade} <a class="ulink" data-m="rota" data-lugar="emergencia" href="${maps(site)}" target="_blank" rel="noopener">como chegar</a></p></section>
<div class="emer__g wrap"><section class="panel"><h2>quando correr para cá${marca(k, 'textos-emergencia')}</h2><ul class="emer__s">${sinais.map(s => `<li>${s}</li>`).join('')}</ul><p><b>Na dúvida, ligue.</b></p></section>
<section class="panel"><h2>antes de sair${marca(k, 'textos-emergencia')}</h2><ol class="emer__o">${antes.map(s => `<li>${s}</li>`).join('')}</ol></section>
<section class="panel"><h2>o que acontece quando você chega${marca(k, 'atendimento')}</h2><p>A equipe vai descrever aqui a chegada, a avaliação e o atendimento.</p></section>
<section class="panel"><h2>quem atende</h2><ul class="vets">${site.veterinarios.map(v => `<li><span class="vets__av" aria-hidden="true">${retrato(k, v)}</span><span><b>${nome(k, v)}</b><small>${vet(k, v)}</small></span></li>`).join('')}</ul></section></div>`;
  return shell(k, { page: 'emergencia', path: 'emergencia/', title: `Emergência veterinária 24h em Caiapônia | ${site.marca}`, desc: `Bicho passou mal? Fale com o plantão veterinário 24 horas da ${site.marca}, em Caiapônia-GO, e veja o que fazer antes de sair de casa.`, body, css: ['pages'] });
}
