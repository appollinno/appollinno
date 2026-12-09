/**
 * Bar list, transcribed from the Bar page of restaurantemrfaife.com.
 *
 * Tuple form: [name, price in MZN] — a null price is printed on the current
 * menu with the currency but no figure, so it is shown as "Sob consulta"
 * rather than guessed. See NOTES.md.
 */

export type Drink = [name: string, price: number | null];

export type BarSection = {
  slug: string;
  title: string;
  note?: string;
  items: Drink[];
};

export const barSections: BarSection[] = [
  {
    slug: "assinatura",
    title: "Mr. Faife Signature",
    note: "Criações da casa pelos nossos bartenders.",
    items: [
      ["Cuba Libre", 450], ["Mr. Faife Strawberry", 500], ["Mr. Faife Passion Fruit", 500],
      ["Today Beefeater", 500], ["Beefeater Passion", 500], ["Bombay Dark", 600],
      ["Basil Smash", 650], ["Tanqueray Well Done", 650], ["Hendricks Revolution", 700],
    ],
  },
  {
    slug: "classicos",
    title: "Clássicos",
    items: [
      ["Negroni", 400], ["Tequila Sunrise", 450], ["Dry Martini", 450], ["Bikini Martini", 450],
      ["Mojito de Limão", 475], ["Mojito de Maracujá", 475], ["Mojito de Morango", 475],
      ["Whiskey Sour", 500], ["Irish Passion", 500], ["Strawberry Daiquiri", 500],
      ["Sex on the Beach", 550], ["Piña Colada", 550],
    ],
  },
  {
    slug: "premium",
    title: "Premium",
    items: [
      ["Blue Lagoon", 400], ["Expresso Martini", 400], ["Brutalita", 500], ["Savanarita", 500],
      ["Corona Sunrise", 500], ["Margarita Tradicional", 500], ["Margarita de Maracujá", 500],
      ["Dom Pedro", 600], ["Long Island Iced Tea", 650],
    ],
  },
  {
    slug: "caipirinhas",
    title: "Caipirinhas",
    items: [
      ["Limão", 350], ["Maracujá", 400], ["Kiwi", 400], ["Frutos Vermelhos", 450],
      ["Kiwi à Mr. Faife", 450], ["Morango à Mr. Faife", 450],
      ["Limão à Mr. Faife", 450], ["Maracujá à Mr. Faife", 450],
    ],
  },
  {
    slug: "caipiroscas",
    title: "Caipiroscas",
    items: [["Limão", 350], ["Maracujá", 400], ["Frutos Vermelhos", 400]],
  },
  {
    slug: "sem-alcool",
    title: "Sem Álcool",
    items: [
      ["Piña Colada", 300], ["Mojito de Limão", 300], ["Lemonada de Menta", 350],
      ["Strawberry Daiquiri", 350], ["Shirley Temple", 350],
      ["Mr. Faife Strawberry", 350], ["Mr. Faife Passion Fruit", 350],
    ],
  },
  {
    slug: "shots",
    title: "Shots & Drinks Especiais",
    items: [
      ["Ciroc Vodka", 200], ["Bacardi", 200], ["Captain Morgan Dark", 200],
      ["Captain Morgan Spice", 200], ["CRF Absolut", 300], ["Brain Hemorrhage", 300],
      ["Fraiteline Shoot", 300], ["Blow Job", 300], ["Bob Marley", 300], ["JägerBomb", 350],
    ],
  },
  {
    slug: "cervejas",
    title: "Cervejas & Cidras",
    items: [
      ["Impala Lata", 120], ["2M Txoti", 140], ["Preta Mini", 140], ["Castle Lite Mini", 140],
      ["2M Draught 300ml", 150], ["Heineken Draught 250ml", 150], ["Flying Fish", 150],
      ["Double Malt", 175], ["Stella Artois Copo 300ml", 180], ["Castle Lite", 180],
      ["Castle Lite Lata 410ml", 180], ["Stella Artois", 180], ["Hunter Dry", 180],
      ["Hunter Gold", 180], ["Heineken Mini", 190], ["Brutal", 190], ["Bernini", 190],
      ["2M Draught 500ml", 200], ["Heineken Draught 350ml", 200], ["Corona", 200],
      ["Heineken Lata Silver", 200], ["Breeze", 200], ["Black Crown", 200],
      ["Savana Dry", 200], ["Savana Lemon", 200], ["Heineken Draught 500ml", 250],
      ["Stella Caneca 500ml", 250],
    ],
  },
  {
    slug: "whiskeys",
    title: "Whiskeys",
    note: "Preços por dose simples.",
    items: [
      ["Jameson", 200], ["The Glenlivet 12y", 200], ["Glenfiddich 12y", 250],
      ["Jack Daniels", 250], ["JW Black Label", 250], ["Jameson Stout Edition", 300],
      ["Jameson IPA", 300], ["JW Double Black", 300], ["Deacon", 300],
      ["Glenfiddich 15y", 350], ["Jameson Black Barrel", 350], ["JW Gold Label", 400],
      ["Glenfiddich 18y", 600],
    ],
  },
  {
    slug: "gin",
    title: "Gin",
    items: [
      ["Gordon Gin", 300], ["Beafeater Dry", 300], ["Beefeater Pink", 300],
      ["Bombay Sapphire", 600], ["Tanqueray Dry", 600], ["Hendricks", 700],
    ],
  },
  {
    slug: "tequila",
    title: "Tequila",
    items: [
      ["Olmega Silver", 250], ["Olmega Gold", 250],
      ["José Cuervo Silva", 250], ["José Cuervo Gold", 250],
    ],
  },
  {
    slug: "cognacs",
    title: "Cognacs",
    items: [
      ["São Domingo", 150], ["Macieira", 200], ["1920", 200], ["Hennessy VS", 300],
      ["Martell VS", 400], ["Rémy Martin VSOP", 400], ["Hennessy VSOP", 500],
      ["Martell Blue Swift", 500], ["Hennessy XO", 1200],
    ],
  },
  {
    slug: "licores",
    title: "Licores",
    items: [
      ["Amarula", 150], ["Kahlua", 150], ["Malibu", 150], ["Porto Ferreira", 200],
      ["Beirão", 200], ["Martini Bianco", 200], ["Martini Rosso", 200],
      ["Sambuca Black", 200], ["Jägermeister", 250],
    ],
  },
  {
    slug: "garrafas",
    title: "Garrafas",
    note: "Garrafa inteira, servida à mesa.",
    items: [
      ["Gordon Gin Dry", 1350], ["Amarula", 2500], ["Martini Bianco / Rossi", 2500],
      ["Beefeater Dry", 3000], ["Beefeater Pink", 3300], ["Malibu", 3500],
      ["Jameson Irish", 3500], ["Bombay", 3600], ["Omega Silva", 3600],
      ["Omega Gold", 3600], ["Jack Daniel's", 3750], ["Tanqueray", 3800],
      ["José Cuervo Silva", 4000], ["José Cuervo Gold", 4200], ["Jameson IPA", 4800],
      ["Jameson Stout Edition", 4800], ["Hendrick", 5400], ["Bumbu XO", 5550],
      ["Hennessy VS", 6000], ["Glenfiddich 12y", 6000], ["Jameson Black Barrel", 6000],
      ["Rémy Martin VSOP", 7500], ["Martell VS", 8000], ["Glenfiddich 15y", 9000],
      ["JW Gold", 9000], ["Hennessy VSOP", 9500], ["Martell Blue Swift", 9500],
      ["Glenfiddich 18y", 13200], ["Hennessy XO", 25000],
      ["Twenty XXO", null], ["Rémy Martin 1738", null], ["Bumbu Original", null],
      ["JW Black Label", null], ["JW Double Black", null],
      ["JW Gold Label Reserva", null], ["JW Green Label", null],
    ],
  },
  {
    slug: "vinhos-tintos",
    title: "Vinhos Tintos",
    items: [
      ["Cabriz", 1500], ["Pe Tinto", 1500], ["Portada", 1500], ["Quinta da Bolota", 1500],
      ["Casal Catarino", 1900], ["Quinta da Bolota Prestígio", 1950],
      ["Fat Bastard Reserva", 2300], ["Silk & Spice", 2500], ["Groot Constantia", 2500],
      ["Casa da Insua", 2850], ["Ermelinda Reserva", 2950], ["Optima", 2950],
      ["Mucho Mas", 3200], ["Rupert & Rothschild", 3500], ["Primitive", 4500],
      ["Ilmo 750ml", 4950], ["Meerlust", 4950], ["Orpheus 42", 4950],
      ["Orpheus 7", 6950], ["Solar dos Dragos", 8950],
    ],
  },
  {
    slug: "vinhos-brancos",
    title: "Vinhos Brancos",
    items: [
      ["Cabriz Branco", 1500], ["João Pires", 1500], ["Casal Catarino", 1900],
      ["Segredos São Miguel", 2000], ["Boschendal Chardonnay", 2500],
      ["Groot Constantia", 2500], ["Planalto", 2500],
    ],
  },
  {
    slug: "vinhos-verdes",
    title: "Vinhos Verdes",
    items: [
      ["Casal Garcia", 1450], ["Gatão", 1450], ["Avelada", 1500], ["Avelada Alvarinho", 1500],
    ],
  },
  {
    slug: "sangrias",
    title: "Sangrias",
    items: [
      ["Sangria de Vinho Tinto — 1L", 1650], ["Sangria de Vinho Branco", 1650],
      ["Sangria de Espumante", 1950],
    ],
  },
  {
    slug: "champanhes",
    title: "Champanhes & Espumantes",
    items: [
      ["JC (lata)", 200], ["Annabelle Blanc", 1350], ["Annabelle Rosé", 1350],
      ["JC Le Domaine", 1450], ["JC Rosé", 1450], ["Tosti Moscato", 2000],
      ["Krone Brut", 2900], ["Krone Necta", 2900], ["Belaire Luxe", 5000],
      ["Belaire Rosé", 5000], ["Belaire Bleu", 5000], ["Moët Brut", 9500],
      ["Moët Necta", 9850], ["Veuve Clicquot Rich", 12500],
    ],
  },
  {
    slug: "aguas-e-sumos",
    title: "Águas & Sumos",
    items: [
      ["Água 500ml", 80], ["Refrescos", 100], ["Mixers", 100], ["Água 1,5L", 120],
      ["Cappy (lata)", 125], ["Água das Pedras", 150], ["Água das Pedras c/ Limão", 150],
      ["Pink Tónica — Fitch & Leeds", 150], ["Grapetiser", 150], ["Água de Vidro", 180],
      ["Red Bull", 180], ["Sumos Naturais", 350], ["Sumos Naturais (mix)", 350],
    ],
  },
  {
    slug: "cafe-e-cha",
    title: "Café & Chá",
    items: [
      ["Café Expresso", 100], ["Café Descafeinado", 100], ["Chá Diverso", 100],
      ["Café Latte / Galão", 120], ["Café Duplo", 150], ["Chocolate Quente", 200],
    ],
  },
];

export const formatDrinkPrice = (p: number | null) =>
  p === null ? "Sob consulta" : `${p.toLocaleString("pt-PT")} MZN`;
