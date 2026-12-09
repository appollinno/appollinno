/**
 * Food menu, transcribed from the menu pages of restaurantemrfaife.com.
 *
 * `price` is in meticais (MZN). `price: null` means the printed menu says
 * "Por Kg" — priced by weight.
 *
 * `review` marks an entry whose price is contradictory in the source menu
 * (the same dish is printed twice at two different prices). The value kept
 * here is the one from the detailed list; the alternative is recorded in the
 * note so the restaurant can settle it. See NOTES.md.
 */

export type Dish = {
  name: string;
  desc?: string;
  price: number | null;
  priceNote?: string;
  img?: string;
  review?: string;
};

export type Category = {
  slug: string;
  name: string;
  blurb: string;
  hero: string;
  groups: { title?: string; items: Dish[] }[];
};

const IMG = "/img/";

export const categories: Category[] = [
  {
    slug: "entradas-e-tapas",
    name: "Entradas & Tapas",
    blurb: "Para abrir a mesa e partilhar: bruschetas, picanhas de petisco, sopas e tapas da casa.",
    hero: IMG + "b7587ee8f938f7b782e88913fd6e27b2.webp",
    groups: [
      {
        items: [
          { name: "Torradas Portuguesas", desc: "Pão torrado c/ manteiga no forno.", price: 50, img: IMG + "8996b26992f0110505c7a244b0dcd39e.webp" },
          { name: "Sopa de Vegetais", desc: "Uma seleção de vegetais frescos.", price: 200 },
          { name: "Azeitonas Temperadas", desc: "Bálsamo, azeitonas verdes & pretas.", price: 250, img: IMG + "47b2db3d8cb7cff2ed968b96d6ac4b13.webp" },
          { name: "Pão de Alho", desc: "Pão, manteiga, alho & queijo mussarela.", price: 250, img: IMG + "071ad2b1ae91e69e6ce690c03a06d920.webp" },
          { name: "Bruschetas de Carne", desc: "3 torradas, picadinho de alcatra, cebola roxa, orégano, vinagre balsâmico, pimenta & queijo cremoso.", price: 290 },
          { name: "Caldo Verde", desc: "C/ ou sem chouriço de vaca.", price: 290, img: IMG + "8da72443a5f757eae7e61cd96402abca.webp" },
          { name: "Chamussas", desc: "4 unidades | peixe ou frango.", price: 350, img: IMG + "b7587ee8f938f7b782e88913fd6e27b2.webp" },
          { name: "Cabeça de Peixe", price: 350 },
          { name: "Bruschetas de Frango", desc: "3 torradas, frango, cebola roxa, orégano, vinagre balsâmico, pimenta & queijo cremoso.", price: 350 },
          { name: "Bruschetas de Polvo", desc: "3 torradas, polvo, cebola roxa, orégano, vinagre balsâmico, pimenta & queijo cremoso.", price: 395 },
          { name: "Revoada", price: 395, img: IMG + "911dcdf123a0d84c52be6ffaba890992.webp" },
          { name: "Bifana de Porco", desc: "Pão, febras de porco, alho, azeite, vinho branco, servido c/ batata frita.", price: 395 },
          { name: "Tacos de Frango", desc: "4 pedaços de apas tostadas, alcatra, tomate, cebola, pimenta, mussarela e iogurte natural.", price: 480, img: IMG + "e4e001c896f258b15db511a159dcc5ed.webp" },
          { name: "Rabada", price: 495 },
          { name: "Asinhas", desc: "Asinhas grelhadas, marinadas ao molho da casa, servidas com batata chips.", price: 495 },
          { name: "Prego no Pão", desc: "Pão, alcatra, molho especial, servido c/ batata frita.", price: 495 },
          { name: "Tacos de Carne", desc: "4 pedaços de apas tostadas, alcatra, tomate, cebola, pimenta, mussarela e iogurte natural.", price: 495 },
          { name: "Pica Pau de Porco", desc: "Salteados c/ azeite, alho, cerveja, manteiga, limão & duas torradas | 200g.", price: 495, img: IMG + "ceb7b4f4cb6c28e5e9d0f6235649435d.webp", review: "O menu actual imprime este prato a 200 MZN na grelha de fotos e a 495 MZN na lista." },
          { name: "Pica Pau de Vitela", desc: "Salteados c/ azeite, alho, cerveja, manteiga, limão & duas torradas | 200g.", price: 550 },
          { name: "Tacos de Polvo", desc: "4 pedaços de apas tostadas, polvo, tomate, cebola, pimenta, mussarela e iogurte natural.", price: 550 },
          { name: "Cabeças de Lulas Panadas", desc: "C/ molho tártaro.", price: 550 },
          { name: "Camarão Alhinho", desc: "C/ molho de alho, manteiga & limão.", price: 595 },
          { name: "Pende Inteiro", price: 650 },
          { name: "Hambúrguer à Mr. Faife", desc: "200g (duplo) de hambúrguer, bacon, cebola caramelizada, queijo, alface & molho rosa.", price: 650 },
          { name: "Chouriço Assado", desc: "Chouriço de vaca servido c/ batata chips.", price: 750, img: IMG + "4902e15a77aa574fc19d568847381011.webp" },
          { name: "Misto de Cabeças de Lulas e Camarão", desc: "C/ molho de alho, manteiga & limão.", price: 950, img: IMG + "50abd95aaea3dac1d6549bd99930c31a.webp", review: "O menu actual imprime este prato a 200 MZN na grelha de fotos e a 950 MZN na lista." },
        ],
      },
    ],
  },
  {
    slug: "pastas-e-pizzas",
    name: "Pastas & Pizzas",
    blurb: "Pizzas de massa fina saídas do forno e massas frescas com molhos da casa.",
    hero: IMG + "e68e3029dfd22442d53110d71590c49d.webp",
    groups: [
      {
        title: "Pizzas",
        items: [
          { name: "Margherita", desc: "Massa, queijo mussarela & orégano.", price: 650, img: IMG + "e68e3029dfd22442d53110d71590c49d.webp" },
          { name: "Vegetariana", desc: "Massa, cogumelos, pimentos & azeitonas.", price: 750 },
          { name: "Rústica", desc: "Massa, frango, carne de vaca & queijo mussarela.", price: 850, img: IMG + "be93b32cd6919ee70cbea9fb4b126390.webp" },
          { name: "Regina", desc: "Massa, fiambre, cogumelos & queijo mussarela.", price: 850, img: IMG + "42d0caa5d7713ee03fd93703c6ff3a92.webp" },
          { name: "Atum", desc: "Massa, queijo mussarela, molho de tomate & atum.", price: 850 },
          { name: "Mexicana", desc: "Massa, queijo mussarela, molho de tomate & carne moída.", price: 870, img: IMG + "49d2b3d42e5c7b10b0fd7584a7bc2d0e.webp" },
          { name: "Frango c/ Cogumelos", desc: "Massa, queijo mussarela, molho de tomate, peito de frango & cogumelos.", price: 950 },
          { name: "Chouriço", desc: "Massa, queijo mussarela, molho de tomate, pimento verde, azeitonas & chouriço.", price: 995, img: IMG + "6100b00aaf34992cf86bcad1b2fbb675.webp" },
          { name: "Mr. Faife", desc: "Uma seleção de vegetais frescos.", price: 1100 },
          { name: "Marisco", desc: "Massa, queijo mussarela, lulas & camarão.", price: 1250 },
        ],
      },
      {
        title: "Pastas",
        items: [
          { name: "Bolonhesa", desc: "Carne moída, massa penne & queijo parmesão.", price: 650 },
          { name: "Alfredo", desc: "Massa tagliatelle, bacon & cogumelos.", price: 850 },
          { name: "Frango", desc: "Massa, bifinhos de frango, molho branco & queijo mussarela.", price: 850 },
          { name: "Tagliatelle de Gambas", desc: "Massa tagliatelle & gambas/camarão.", price: 950 },
          { name: "Lasanha de Frango", desc: "Massa, bifinhos de frango, molho branco & queijo mussarela.", price: 950 },
          { name: "Mariscos", desc: "Massa tagliatelle c/ cabeça de lulas & camarão.", price: 995 },
          { name: "Lasanha de Carne", desc: "Massa, carne moída, molho branco & queijo mussarela.", price: 1100 },
        ],
      },
    ],
  },
  {
    slug: "carnes",
    name: "Carnes",
    blurb: "O coração da casa: picanha, prime rib, tomahawk e tábuas para partilhar, tudo na brasa.",
    hero: IMG + "a9dea37f5d0aac98fe0b52a4bd2e3cc2.webp",
    groups: [
      {
        title: "Grelhados",
        items: [
          { name: "Meio Frango", desc: "Meio frango marinado ao molho da casa c/ batatas fritas & salada.", price: 595 },
          { name: "Bitoque", desc: "Alcatra, ovo estrelado servido c/ batata frita & salada.", price: 750 },
          { name: "Entremeadas Grelhadas", desc: "300g de entremeadas servidas c/ batata frita & salada.", price: 800, img: IMG + "dd8262399a484cda71bc52fb8daef450.webp" },
          { name: "Febras de Porco", desc: "300g de febras servidas c/ batata frita & salada.", price: 800 },
          { name: "Frango Inteiro", desc: "Frango marinado ao molho da casa c/ batatas fritas & salada.", price: 950 },
          { name: "Alcatra Grelhada", desc: "300g de alcatra servido c/ vegetais & batata doce ou batata frita.", price: 950 },
          { name: "Picanha na Tábua", desc: "Servido c/ batata chips & fruta.", price: 995, img: IMG + "3ec07d918212613216c060ad858d2e17.webp" },
          { name: "Lombinho", desc: "300g de lombinho servido c/ puré de batata.", price: 1000 },
          { name: "Espetada de Carne", desc: "300g de alcatra, cebola roxa, pimentos à cores, servido c/ batata frita & salada.", price: 1050, img: IMG + "57361b3649ea7c4aec7d9d1ed693b89f.webp" },
          { name: "Prato Cheio", desc: "150g de picanha, 2 asinhas de frango, chouriço, 150g de entremeadas de porco, couve, feijão preto & arroz.", price: 1100, img: IMG + "4e9436cccfb046137657a8ebbe71484f.webp" },
          { name: "Porco à Alentejana", desc: "Barriga de porco, chouriço, amêijoas, batata em cubos & picles.", price: 1100 },
          { name: "Picanha Brasileira", desc: "300g de picanha, banana frita, batata chips, arroz branco & couve salteada.", price: 1300 },
          { name: "T-Bone", desc: "Servido c/ batata frita & salada.", price: 1300, img: IMG + "da41fb7ba18fe903b53921e03119de56.webp" },
          { name: "Filete de Vaca", desc: "300g de filete de vaca servido c/ vegetais & batata frita.", price: 1350, img: IMG + "579577cac9f8d9f49e8b29f5c4c3d831.webp" },
          { name: "Ribs / Entrecosto", desc: "Ribs grelhado c/ molho especial, batata chips & fruta.", price: 1450 },
          { name: "Prime Rib", desc: "Servido c/ batata frita, babalaze & fruta.", price: 1450 },
          { name: "Tornedó", desc: "Filé mignon salteado c/ azeite, molho de cogumelos, batatas fritas & legumes salteados.", price: 1495 },
          { name: "Nacos de Vitela", desc: "300g de nacos c/ arroz de feijão.", price: 1495, img: IMG + "6606b1e2edc3bd3cd16260aae136413b.webp" },
          { name: "Ribeye", desc: "Servido c/ batata frita & salada.", price: 1550, img: IMG + "a9dea37f5d0aac98fe0b52a4bd2e3cc2.webp" },
          { name: "Bife na Pedra", desc: "400g de filete de vaca, servido c/ salada, batata frita & 3 molhos.", price: 1595, img: IMG + "7cad186aeab412be5d273922e3543959.webp" },
          { name: "Tomahawk", desc: "Servido c/ batata frita & salada.", price: 1750, img: IMG + "9580770716460fb947f1f43b9f9c1af3.webp" },
        ],
      },
      {
        title: "Para partilhar",
        items: [
          { name: "Combo de Camarão, Peixe & Lula | P2P", desc: "Para 2 pessoas.", price: 3100 },
          { name: "Tábua de Carnes", desc: "300g de alcatra, 300g de picanha, 300g de entremeadas de porco, meio frango trinchado & 200g de babalaza.", price: 3650 },
          { name: "Mista de Carne de Vitela", desc: "250g de chouriço inteiro, 300g de alcatra, 300g de picanha, 500g de prime rib.", price: 3750 },
          { name: "Grelhada Mista de Mariscos | P4P", desc: "Lulas, peixe, camarão, caranguejo, amêijoas & lagostas, servido c/ batata cozida & legumes.", price: 4350 },
        ],
      },
      {
        title: "Saladas",
        items: [
          { name: "Grega", price: 450 },
          { name: "Frango", price: 550 },
          { name: "Polvo", price: 595 },
          { name: "Mariscos", price: 850 },
        ],
      },
    ],
  },
  {
    slug: "mariscos",
    name: "Mariscos",
    blurb: "Camarão, lagosta, polvo e peixe do dia — grelhados na brasa ou em arroz de marisco.",
    hero: IMG + "a43aafab5cb3d0ad7c0ac0a243b7a0a4.webp",
    groups: [
      {
        title: "Grelhados",
        items: [
          { name: "Camarão Grelhado", desc: "C/ batata frita, salada & molho de manteiga.", price: null, priceNote: "Por kg" },
          { name: "Peixe Inteiro", desc: "Grelhado ou à vapor, c/ batata cozida, vegetais & algas.", price: null, priceNote: "Por kg" },
          { name: "Filete de Vermelhão", desc: "300g de filete de peixe vermelho, batata ao murro, vegetais & molho de manteiga.", price: 900 },
          { name: "Pende Inteiro Grelhado", desc: "Peixe inteiro grelhado c/ batata cozida & vegetais.", price: 950, img: IMG + "87509d42672aa7124cc362f5a21ce103.webp" },
          { name: "Lulas Grelhadas", desc: "Lulas grelhadas c/ batata cozida & legumes salteados.", price: 950 },
          { name: "Filete de Garoupa", desc: "Filete grelhado c/ batata cozida & vegetais.", price: 950 },
          { name: "Peixe Vermelhão", desc: "Peixe grelhado c/ batata cozida & vegetais.", price: 950 },
          { name: "Polvo à Lagareiro", desc: "Servido c/ batatas a murro, alho & azeite extra virgem.", price: 1200 },
          { name: "Camarão Grelhado Q (300g)", desc: "300g de camarão queen c/ batata frita, salada & molho de manteiga.", price: 1295 },
          { name: "Filete de Salmão", desc: "Filete grelhado, puré de batata doce & legumes salteados.", price: 1495, img: IMG + "258efae94c4a41002e629405cef4b183.webp" },
          { name: "Bacalhau à Lagareiro", desc: "Posta de bacalhau c/ batata ao murro & 3 pimentos, regado c/ azeite quente.", price: 1595, img: IMG + "9181bb61d55d3f729fe6c92f52f53b17.webp" },
          { name: "Lagosta Grelhada", desc: "Lagosta grelhada c/ batata frita, salada & molho de manteiga.", price: 1595 },
          { name: "Salmão c/ Massa Preta", desc: "250g de salmão, massa preta, algas & picles.", price: 1595, img: IMG + "8f96b40c0cc73f1c2b29a398a4ed96a7.webp" },
          { name: "Camarão Grelhado K (300g)", desc: "300g de camarão king c/ batata frita, salada & molho de manteiga.", price: 1695 },
        ],
      },
      {
        title: "Arroz & caris",
        items: [
          { name: "Caril de Camarão", desc: "Camarão cozido em molho cremoso de coco servido c/ arroz branco.", price: 795 },
          { name: "Arroz de Polvo c/ Gambas", desc: "Polvo, gambas, vinho branco & tabasco.", price: 850 },
          { name: "Caranguejo Desfiado", desc: "Caranguejo desfiado em molho cremoso de coco servido c/ arroz branco.", price: 850 },
          { name: "Sardinhas Grelhadas", desc: "Servidas c/ batata cozida.", price: 900 },
          { name: "Arroz de Garoupa c/ Gambas (P1P)", desc: "Garoupa, gambas, vinho branco & tabasco.", price: 995 },
          { name: "Arroz de Marisco (P1P)", desc: "Gambas, lulas, caranguejo, amêijoas e lagosta.", price: 1100 },
          { name: "Arroz de Garoupa c/ Gambas (P2P)", desc: "Garoupa, gambas, vinho branco & tabasco.", price: 1500 },
          { name: "Arroz de Marisco (P2P)", desc: "Mariscos, vinho branco & tabasco.", price: 2100 },
        ],
      },
    ],
  },
  {
    slug: "sobremesas",
    name: "Sobremesas",
    blurb: "Para fechar: tarte de caju, petit gateau e gelados da casa.",
    hero: IMG + "sobremesa.jpg",
    groups: [
      {
        items: [
          { name: "Bola de Sorvete c/ Decorações", price: 225 },
          { name: "Pudim de Ovo", price: 250 },
          { name: "Salada de Fruta c/ Sorvete", price: 300 },
          { name: "Tarte de Caju c/ Sorvete", price: 350, img: IMG + "sobremesa.jpg" },
          { name: "Petit Gateau c/ Sorvete", price: 495 },
        ],
      },
    ],
  },
];

export const findCategory = (slug: string) =>
  categories.find((c) => c.slug === slug);

export const formatPrice = (d: Pick<Dish, "price" | "priceNote">) =>
  d.price === null ? (d.priceNote ?? "—") : `${d.price.toLocaleString("pt-PT")} MZN`;
