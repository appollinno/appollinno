# Restaurante Mr. Faife — site

Reconstrução do site do Restaurante Mr. Faife (Fomento, Matola, Moçambique) em
Next.js, para substituir a página actual em Canva Sites.

É uma aplicação **autónoma**: vive dentro deste repositório por conveniência,
mas tem o seu próprio `package.json`, `node_modules` e configuração. Pode ser
movida para um repositório próprio copiando a pasta `mr-faife/` inteira, sem
mudar nada.

```bash
cd mr-faife
npm install
npm run dev      # http://localhost:3000
npm run build && npm run start
```

## Porquê

A página actual é uma tela do Canva Sites de 900 px com um scroller interno.
Isso traz problemas que não se resolvem por dentro do Canva:

- **Nenhum título.** Zero elementos `<h1>`–`<h6>` em toda a página. Para o
  Google e para um leitor de ecrã, a página não tem estrutura nenhuma.
- **Nenhum texto alternativo.** 6 de 6 imagens sem `alt`.
- **`lang="pt-BR"`** num site em português de Moçambique.
- **Sem meta description**, logo sem controlo sobre o que aparece no Google.
- **1,7 MB de HTML** e 11 scripts para mostrar uma página de restaurante.
- **O vídeo do churrasco (2,9 MB) descarregava sempre**, incluindo em dados
  móveis.
- As "páginas" do menu eram rotas de hash (`#page-2` … `#page-8`): não são
  páginas, não são indexáveis e não se podem partilhar.

## O que mudou, medido

Medido com Playwright e Chromium, mesma máquina, mesma rede.

**Telemóvel (390 px de largura, primeiro carregamento):**

| | Original | Reconstrução |
|---|---|---|
| Peso | 21 566 KB | **959 KB** |
| Pedidos | 118 | **22** |
| Vídeo descarregado | 2 886 KB | **0 KB** |

**Desktop (1440 px):**

| | Original | Home | /menu |
|---|---|---|---|
| Peso | 16 695 KB | 1 418 KB | 1 262 KB |
| Pedidos | 89 | 28 | 31 |
| HTML | 1 735 754 car. | 70 560 car. | 243 591 car. |
| Nós do DOM | 475 | 246 | 893 |
| `<h1>` | 0 | 1 | 1 |
| Títulos | 0 | 20 | 115 |
| Imagens sem `alt` | 6 | 0 | 0 |

**Ressalva honesta:** a reconstrução foi medida em `localhost` e o original na
Internet, por isso os tempos (FCP 2000 ms → 120 ms, LCP 2560 ms → 120 ms) não
são uma comparação justa de rede — parte da diferença é só latência. **Os
números de peso, pedidos, HTML, nós do DOM e semântica são directamente
comparáveis**, porque não dependem da rede.

**Acessibilidade:** axe-core (WCAG 2.0 e 2.1, níveis A e AA) em `/`, `/menu` e
`/bar`, em desktop e telemóvel — **0 violações** nas seis combinações.
Sem erros de consola em nenhuma das três páginas.

## Estrutura

```
app/
  layout.tsx       tipos de letra, metadata, JSON-LD schema.org Restaurant
  page.tsx         home
  menu/page.tsx    menu completo, 99 pratos em 5 categorias
  bar/page.tsx     carta de bar, 229 bebidas em 20 secções
  globals.css      tokens da marca + contrastes verificados
  sitemap.ts robots.ts
components/
  SiteHeader.tsx       menu móvel em <details> nativo, zero JavaScript
  SiteFooter.tsx
  DishRow.tsx
  ChurrascoVideo.tsx   o portão do vídeo (ver abaixo)
data/
  restaurant.ts    contactos, horário, redes, promoções, testemunhos
  menu.ts          99 pratos
  bar.ts           229 bebidas
public/img/        fotografias do site original
```

## Decisões que vale a pena conhecer

**O vídeo só carrega quando faz sentido.** `ChurrascoVideo` só pede o MPEG-4
se as três condições se verificarem: ecrã de 768 px ou mais, o sistema não pedir
movimento reduzido, e o browser não estar em modo de poupança de dados. Só
então um `IntersectionObserver` espera que a secção se aproxime do ecrã. Em
telemóvel fica a fotografia — que é uma imagem real, por isso a secção parece
acabada de qualquer maneira e nada salta quando o vídeo chega.

**Contrastes calculados, não estimados.** Os valores estão escritos em
`app/globals.css`. O laranja da marca sobre fundo claro dá 2,51:1 e **falha**
AA, por isso existe um segundo tom (`--ember-ink`, 5,32:1) para texto laranja
em fundo claro. O token original continua a servir para fundos escuros
(6,72:1) e para elementos decorativos.

**`lang="pt-MZ"`.** O site é moçambicano.

**Menu em páginas reais.** `/menu` e `/bar` são rotas verdadeiras: indexáveis,
partilháveis, com a sua própria metadata.

**Tudo estático.** As seis rotas são pré-renderizadas no build. Não há servidor
a correr código por pedido, logo o alojamento é barato e nada falha em
runtime.

**Tailwind v4 via Turbopack.** A configuração usa a regra
`@tailwindcss/turbopack` em `next.config.ts`, não PostCSS — igual ao resto
deste repositório, onde já está provada.

## Antes de publicar

Ler **[NOTES.md](./NOTES.md)**. Lista o que tem de ser confirmado pelo
restaurante, em especial dois pratos que o menu actual imprime com dois preços
diferentes cada um, e a correspondência entre fotografias e pratos.
