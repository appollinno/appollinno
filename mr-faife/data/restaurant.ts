/**
 * Single source of truth for everything about the restaurant.
 *
 * All of it was transcribed from restaurantemrfaife.com (the Canva site this
 * rebuild replaces). Anything the owner changes should be changed here only.
 */

export const restaurant = {
  name: "Mr. Faife",
  legalName: "Restaurante Mr. Faife",
  tagline: "Grill & Tapas",
  description:
    "Restaurante de churrasco, grelhados e tapas no Fomento, Matola. " +
    "Carnes na brasa, mariscos frescos, pizzas, pastas e uma carta de bar " +
    "completa, num ambiente elegante e acolhedor.",

  // Contacts — exactly as published on the current site.
  phoneDisplay: "+258 86 188 7788",
  phoneE164: "+258861887788",
  whatsapp: "258861887788",
  instagram: "mr.faife_restaurante",
  instagramUrl:
    "https://www.instagram.com/mr.faife_restaurante?igsh=MTNuMWNtNTRvdGNmdw==",
  tiktokUrl:
    "https://www.tiktok.com/@mr.faife_restaurante?_r=1&_t=ZM-91kICzCZBmt",

  address: {
    street: "Av. Patrice Lumumba",
    district: "Fomento",
    city: "Matola",
    region: "Maputo",
    country: "MZ",
    full: "Av. Patrice Lumumba, Fomento, Matola",
  },

  // Terça a Quinta 10:00–22:00 · Sexta a Domingo 10:00–02:00 (fecha à segunda)
  hours: [
    { label: "Terça a Quinta", value: "10:00 – 22:00" },
    { label: "Sexta a Domingo", value: "10:00 – 02:00" },
    { label: "Segunda-feira", value: "Encerrado" },
  ],
  // schema.org openingHours — Fri/Sat/Sun run past midnight.
  openingHoursSpec: [
    { days: ["Tuesday", "Wednesday", "Thursday"], opens: "10:00", closes: "22:00" },
    { days: ["Friday", "Saturday", "Sunday"], opens: "10:00", closes: "02:00" },
  ],

  currency: "MZN",
  priceRange: "$$",
  servesCuisine: ["Churrasco", "Moçambicana", "Portuguesa", "Mariscos", "Pizza"],
} as const;

export const whatsappLink = (message: string) =>
  `https://wa.me/${restaurant.whatsapp}?text=${encodeURIComponent(message)}`;

export const reserveMessage =
  "Olá! Gostaria de reservar uma mesa no Mr. Faife.";

export const promos = [
  {
    day: "Quarta-feira",
    title: "Pizza ao Dobro",
    body: "Pague uma pizza e leve outra igual grátis. Dobre o sabor, sem pagar a mais.",
  },
  {
    day: "Terça a Sexta",
    title: "Happy Hour",
    body: "Cervejas 2M a preço especial durante o happy hour. O brinde perfeito para o fim do dia.",
  },
  {
    day: "Sábado",
    title: "Gin & Sushi",
    body: "Sabores que se encontram: gin selecionado + sushi fresco com preço especial.",
  },
] as const;

export const testimonials = [
  {
    name: "Ignesio Banze",
    quote:
      "O Mr. Faife é o lugar onde cada refeição se transforma numa experiência. " +
      "O sabor dos pratos, a atenção aos detalhes e o ambiente acolhedor fazem dele " +
      "um verdadeiro destaque gastronómico em Fomento, Matola.",
  },
  {
    name: "Juldio Faife",
    quote:
      "Se procura um restaurante que combine tradição moçambicana com sofisticação " +
      "e qualidade, o Mr. Faife é imperdível. Cada visita é uma descoberta de sabores " +
      "autênticos e serviço impecável.",
  },
  {
    name: "Ernesto Faife",
    quote:
      "Do churrasco suculento às sobremesas refinadas, o Mr. Faife eleva a gastronomia " +
      "local a outro nível. Um espaço perfeito para encontros, celebrações ou " +
      "simplesmente apreciar uma refeição memorável.",
  },
] as const;

export const chef = {
  name: "Ernesto Faife",
  headline: "Na arte, o óbvio é pecado. Aqui, a comida é a nossa arte.",
  bio:
    "Formado pelas melhores mãos da gastronomia e guiado pela sua paixão pelas raízes " +
    "moçambicanas, o Chef Ernesto Faife transforma o fogo em espetáculo e os ingredientes " +
    "em experiências inesquecíveis. Cada prato nasce da brasa, do tempero preciso e do " +
    "respeito pelo sabor autêntico.",
  quote:
    "Através do tempero alcançamos a simplicidade. Através do fogo despertamos a essência. " +
    "Criámos o nosso próprio caminho – intenso, verdadeiro e cheio de alma. Porque, muitas " +
    "vezes, a virtude de um homem é apenas o ‘pecado’ preferido de outro.",
} as const;
