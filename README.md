# Rumo

App de finanças para quem mistura as contas de casa com as da empresa. A ideia é responder rápido uma pergunta: **quanto dá para gastar hoje?**

![Telas do Rumo](docs/telas.png)

## Principais telas

- **Início:** saldo, entradas e saídas do mês e faturas dos cartões
- **Lançamento:** teclado próprio, categorias e compra parcelada
- **Planejar:** limite por categoria e o disponível por dia
- **Metas:** simulador de aporte mensal, com a data em que a meta chega
- **Fluxo de caixa:** seis meses de entradas, saídas e saldo acumulado
- **Relatórios:** exporta CSV ou um resumo em texto

O seletor no topo troca entre o perfil pessoal e o da empresa, e muda contas, cartões, categorias e metas.

## Rodando

```bash
npm install
npm run dev
```

## Sobre os cálculos

Nenhum número da tela é fixo, tudo sai dos lançamentos. Dois que valem explicar:

- **Fatura:** soma as compras entre o último fechamento e o próximo. As parcelas futuras não entram na fatura, mas entram no limite usado.
- **Disponível por dia:** (planejado − gasto) ÷ dias que faltam no mês.

Os dados de exemplo ficam em `src/data.ts` e o estado em `src/store.tsx`, salvo no `localStorage`. Não tem integração bancária.

React, TypeScript e Vite. Os gráficos são SVG, sem biblioteca.

---

Design e front-end por [Thiago Santos](https://thiago-santos-portfolio.vercel.app/#case-rumo). O processo completo está no estudo de caso.
