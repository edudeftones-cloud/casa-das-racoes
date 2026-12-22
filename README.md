# Casa das Rações: site

Site de demonstração do pet shop e clínica veterinária Casa das Rações (Caiapônia-GO), feito a partir do tema CozyPaws. Emergência, agendamento e pedidos terminam numa conversa no WhatsApp da loja.

Enquanto `demo` for `true` em `src/data/site.json`, o site fica fora dos buscadores (produtos e preços ainda são de exemplo).

## Rodar

```
npm install
npm run build      # gera docs/
npm run dev        # http://localhost:4173/casa-das-racoes/
npm test           # regras de preço, frete, busca e horário
npm run test:e2e   # navegador: compra, acessibilidade, larguras (com o dev ligado)
NAVEGADOR=webkit npm run test:e2e   # também: firefox, msedge (padrão: chrome)
```

## Adaptar para um cliente

| O que mudar | Onde |
|---|---|
| Nome, contato, WhatsApp, endereço, horário, frete, redes | `src/data/site.json` |
| Produtos, preços (em centavos), estoque | `src/data/products.json` |
| Categorias e cores delas | `src/data/categories.json` |
| Fotos | `src/media/fotos/`, depois `npm run images` |
| Cores e fontes | início de `src/css/base.css` |
| Textos das páginas | `src/templates/` |

O nome da marca e o endereço também definem `url` e `basePath` em `site.json`. Com domínio próprio, use `"basePath": "/"`.

## Antes de entregar a um cliente

1. As três fotos do topo da home (`src/media/hero`) ficam no tema. A licença delas não foi confirmada: veja `CREDITOS.md`.
2. Preencha `whatsapp` (só números, com 55 e DDD) e `formEndpoint` (serviço que recebe os formulários em JSON).
3. Mude `demo` para `false`. Sem isso, nada é enviado e os avisos de demonstração aparecem.
4. Confira as descrições dos produtos com o cliente. Os textos atuais são fictícios.
5. Inclua política de privacidade e de trocas do cliente.

## Limites

O pedido chega por WhatsApp ou pelo `formEndpoint`; não há cobrança on-line nem estoque compartilhado. O preço é calculado no navegador, então a loja deve conferir o total antes de cobrar. Conta e histórico ficam só no navegador do visitante.
