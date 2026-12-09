# Notas de revisão — conteúdo a confirmar antes do lançamento

Todo o conteúdo deste site foi transcrito do site actual
(`restaurantemrfaife.com`), que é uma página do Canva Sites. Essa página é uma
tela de posições fixas: não existe qualquer ligação estrutural entre o nome de
um prato e o preço desenhado ao lado dele. Por isso os preços foram lidos
visualmente, prato a prato, a partir de capturas de ecrã das seis páginas de
menu — e não extraídos do HTML, que não permite essa leitura com segurança.

**Nada aqui é inventado.** Onde o menu original não dá um preço, o site não
mostra um preço. Mas a lista abaixo tem de ser confirmada pelo restaurante
antes de o site ir para o ar, porque um preço errado num site é um preço que o
cliente vai cobrar à chegada.

## 1. Contradições no menu actual

O menu original imprime estes dois pratos com **dois preços diferentes**: um na
grelha de fotografias e outro na lista de texto. Mantivemos o preço da lista,
que é o mais detalhado, e registámos o conflito no campo `review` de
`data/menu.ts`.

| Prato | Preço na grelha de fotos | Preço na lista | Usado no site |
|---|---|---|---|
| Pica Pau de Porco | 200 MZN | 495 MZN | **495 MZN** |
| Misto de Cabeças de Lulas e Camarão | 200 MZN | 950 MZN | **950 MZN** |

**Acção:** confirmar qual é o preço correcto de cada um e corrigir em
`data/menu.ts`. Se o preço de 200 MZN for uma dose de tapas mais pequena, então
são dois pratos distintos e devem aparecer os dois.

## 2. Pratos vendidos ao peso

Estes não têm preço fixo. No site aparecem como **"Por kg"**, sem valor:

- Camarão Grelhado (`data/menu.ts`, Mariscos)
- Peixe Inteiro (`data/menu.ts`, Mariscos)

**Acção:** se existir um preço por quilo, acrescentar em `price` e retirar
`priceNote`. Se o preço varia com o mercado, deixar como está — é a opção
honesta.

## 3. Bebidas sem preço no menu original

Quatro linhas da carta de cognacs e whiskeys premium não têm preço impresso.
No site aparecem como **"Sob consulta"**:

- Twenty XXO
- Rémy Martin 1738
- Bumbu Original
- JW Black Label, JW Double Black, JW Gold Label Reserva, JW Green Label

**Acção:** pedir os preços ao bar e preencher em `data/bar.ts`.

## 4. Fotografias e pratos

As fotografias de pratos vieram do site actual e estão em `public/img/`. As que
têm nome legível (`fachada.png`, `chefs.png`, `esplanada.jpg`, `sushi.jpg`,
`pizza-hero.png`, …) foram identificadas com segurança. As restantes mantêm o
nome original em hash e estão associadas a pratos a partir da posição que
ocupavam no menu do Canva.

**Essa associação é a parte menos certa de toda a transcrição.** Numa tela de
posições fixas, uma fotografia pode estar ao lado de um prato sem lhe
pertencer.

**Acção:** percorrer as páginas `/menu` e `/bar` com o restaurante e confirmar
que cada fotografia corresponde ao prato certo. É mais rápido de verificar no
ecrã do que no código.

## 5. Dados de contacto e horário

Transcritos do site actual e usados também no JSON-LD (schema.org
`Restaurant`), que é o que o Google lê:

- Telefone: `+258 86 188 7788`
- Endereço: Av. Patrice Lumumba, Fomento, Matola
- Terça a Quinta: 10:00–22:00
- Sexta a Domingo: 10:00–02:00
- Segunda: encerrado

**Acção:** confirmar, sobretudo o horário. Marcação errada no JSON-LD aparece
directamente nos resultados de pesquisa do Google e na ficha do Maps.

## 6. O que falta decidir

- **Domínio.** O site actual está em `restaurantemrfaife.com`. O
  `metadataBase` em `app/layout.tsx` e `app/sitemap.ts` aponta para lá. Se o
  domínio mudar, mudar nos dois sítios.
- **Reservas.** Os botões de reserva abrem o WhatsApp com uma mensagem já
  escrita (`whatsappLink` em `data/restaurant.ts`). Não existe formulário de
  reservas. Se o restaurante quiser um, é trabalho a mais: precisa de
  backend e de alguém que responda.
- **Fotografia nova.** As fotografias actuais são utilizáveis mas desiguais em
  qualidade e iluminação. Uma sessão de fotos é o investimento com maior
  retorno visível neste site.
