# Casa das Rações: site

Site de demonstração do pet shop e clínica veterinária Casa das Rações (Caiapônia-GO), feito a partir do tema CozyPaws. Emergência, agendamento e pedidos terminam numa conversa no WhatsApp da loja.

Enquanto `demo` for `true` em `src/data/site.json`, o site fica fora dos buscadores (produtos e preços ainda são de exemplo).

## Rodar

```
npm install
npm run build      # gera docs/
npm run dev        # http://localhost:4173/casa-das-racoes/
npm test           # monta docs/ e .teste/ e confere regras e páginas
npm run perguntas  # gera a lista de perguntas para o dono
npm run test:e2e   # navegador: compra, acessibilidade, larguras (com o dev ligado)
NAVEGADOR=webkit npm run test:e2e   # também: firefox, msedge (padrão: chrome)
```

## Adaptar para um cliente

| O que mudar | Onde |
|---|---|
| Nome, contato, endereço, horário, frete, redes | `src/data/site.json` |
| Veterinários, CRMV e responsável técnico | `veterinarios` e `responsavelTecnico` em `site.json` |
| O que falta confirmar com o dono | `src/data/pendencias.json` |
| Produtos, preços (em centavos), estoque | `src/data/products.json` |
| Categorias e cores delas | `src/data/categories.json` |
| Fotos | `src/media/fotos/`, depois `npm run images` |
| Cores e fontes | início de `src/css/base.css` |
| Textos das páginas | `src/templates/` |

O nome da marca e o endereço também definem `url` e `basePath` em `site.json`. Com domínio próprio, use `"basePath": "/"`.

## Contato, pendências e contagem

- **Contato:** `contato.plantao` e `contato.loja` em `site.json`, cada um com `numero` (55, DDD e número) e `confirmado`. Com `loja: null`, vale o do plantão. Sem `confirmado: true`, os botões mostram um aviso e não abrem ligação nem WhatsApp. Pedidos da loja ficam no aviso enquanto `demo` for `true`.
- **Pendências:** cada item aberto aparece no site como "a confirmar" (menos `registro` e `fotos-turma`, que não têm afirmação no site). Com a resposta, ajuste o dado e marque `resolvido: true`. Com `demo: false` e algo pendente, a montagem para e mostra a lista.
- **Versão de teste:** `TESTE=1 npm run build` gera `.teste/`, o mesmo site com o número não confirmado.
- **Mapa:** `endereco.googleId` é a identificação da ficha no Google. Com ela, "como chegar" abre a ficha da loja.
- **Contagem de toques:** `medicao` recebe o endereço do serviço de contagem. Vazio ou com `demo: true`, nada é enviado. São enviados só a ação, a página e o lugar do botão, sem cookies.

## Antes de entregar a um cliente

1. As três fotos do topo da home (`src/media/hero`) ficam no tema. A licença delas não foi confirmada: veja `CREDITOS.md`.
2. Preencha `contato` e `formEndpoint` (serviço que recebe os formulários em JSON).
3. Mude `demo` para `false`. Sem isso, nada é enviado e os avisos de demonstração aparecem.
4. Confira as descrições dos produtos com o cliente. Os textos atuais são fictícios.
5. Inclua política de privacidade e de trocas do cliente.

## Limites

O pedido chega por WhatsApp ou pelo `formEndpoint`; não há cobrança on-line nem estoque compartilhado. O preço é calculado no navegador, então a loja deve conferir o total antes de cobrar. Conta e histórico ficam só no navegador do visitante.
