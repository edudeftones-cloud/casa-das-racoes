// npm run perguntas: grava, fora do repositório, a lista do que falta perguntar ao dono.
import fs from 'node:fs';
const l = JSON.parse(fs.readFileSync('src/data/pendencias.json', 'utf8')).filter(p => !p.resolvido), f = '../levantamento/PERGUNTAS-PARA-O-DONO.md';
fs.writeFileSync(f, `# Casa das Rações: o que falta confirmar\n\nCada resposta tira uma etiqueta "a confirmar" do site.\n\n${l.map(p => `- [ ] ${p.pergunta}`).join('\n')}\n`);
console.log(l.length, 'perguntas em', f);
