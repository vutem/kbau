/**
 * ============================================================
 *  K'BAU BURGUER — CONTEÚDO PADRÃO DO SITE
 *  O jeito normal de editar é pelo painel em /admin.
 *  Este arquivo só define o conteúdo inicial (usado enquanto
 *  nada foi salvo pelo painel) e os tipos dos dados.
 * ============================================================
 */

export type Layer =
  | "bun-top"
  | "bun-bottom"
  | "patty"
  | "cheese"
  | "cheddar-melt"
  | "bacon"
  | "lettuce"
  | "tomato"
  | "onion"
  | "egg"
  | "mayo";

export const LAYERS: { id: Layer; label: string }[] = [
  { id: "bun-bottom", label: "Pão (base)" },
  { id: "mayo", label: "Maionese" },
  { id: "lettuce", label: "Alface" },
  { id: "tomato", label: "Tomate" },
  { id: "onion", label: "Cebola" },
  { id: "patty", label: "Carne" },
  { id: "cheese", label: "Queijo" },
  { id: "cheddar-melt", label: "Cheddar" },
  { id: "bacon", label: "Bacon" },
  { id: "egg", label: "Ovo" },
  { id: "bun-top", label: "Pão (topo)" },
];

export type Category = string;

export type Addon = { id: string; name: string; price: number };

export type Product = {
  id: string;
  name: string;
  category: Category;
  description: string;
  price: number; // em reais
  badge?: string; // "Mais pedido", "Novo", "Da casa"... (vazio = sem selo)
  active?: boolean; // false = escondido do site
  signature?: boolean; // aparece no carrossel "Burgers assinatura"
  highlights?: string[]; // ingredientes em destaque (carrossel)
  layers?: Layer[]; // desenho do burger (de baixo para cima)
  image?: string; // foto enviada pelo painel (opcional — substitui a ilustração)
  addons?: string[]; // ids de adicionais disponíveis
  doneness?: boolean; // permite escolher o ponto da carne
};

export const brand = {
  name: "K'bau Burguer",
  logoUrl: "", // logo enviado pelo painel (vazio = logo em texto)
  shortName: "K'bau",
  instagram: "kbau_burguer",
  instagramUrl: "https://www.instagram.com/kbau_burguer/",
  whatsapp: "5551997444629", // DDI + DDD + número, só dígitos
  whatsappDisplay: "(51) 99744-4629",
  ifoodUrl: "", // CONFIRMAR: cole o link do iFood (deixe vazio para esconder)
  city: "Gravataí",
  state: "RS",
  address: "Av. Brasil, 280 — Barnabé",
  fullAddress: "Av. Brasil, 280 - Barnabé, Gravataí - RS",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=Av.+Brasil+280+Barnab%C3%A9+Gravata%C3%AD+RS",
  slogan: "Fogo alto. Maionese da casa. Zero pressa.",
  tagline: "A melhor maionese caseira de Gravataí",
  siteUrl: "https://kbauburguer.com.br", // CONFIRMAR: domínio final
  deliveryArea: "Barnabé, Centro, Parque dos Anjos, Morada do Vale e bairros vizinhos", // CONFIRMAR
  deliveryFee: 6, // CONFIRMAR: taxa de entrega em reais (0 para grátis)
};

/** Horário por dia da semana (0 = domingo). Fechamento depois da meia-noite é aceito. */
export const hours: { day: number; label: string; open: string; close: string; closed?: boolean }[] = [
  { day: 1, label: "Segunda", open: "19:00", close: "00:30" },
  { day: 2, label: "Terça", open: "19:00", close: "00:30" },
  { day: 3, label: "Quarta", open: "19:00", close: "00:30" },
  { day: 4, label: "Quinta", open: "19:00", close: "00:30" },
  { day: 5, label: "Sexta", open: "19:00", close: "00:30" },
  { day: 6, label: "Sábado", open: "19:00", close: "00:30" },
  { day: 0, label: "Domingo", open: "19:00", close: "00:30" },
];

/** Banner de promoção do dia. Deixe `active: false` para esconder. */
export const promo: { active: boolean; text: string; days: number[]; fallbackText: string } = {
  active: true,
  text: "Terça do Smash: o segundo K'bau Smash sai pela metade do preço", // CONFIRMAR
  days: [2] as number[], // dias em que aparece (vazio = todos os dias)
  fallbackText: "Maionese caseira à vontade em todo pedido — peça sem moderação", // aparece nos outros dias
};

export const categories: { id: Category; label: string }[] = [
  { id: "burgers", label: "Burgers" },
  { id: "xis", label: "Xis" },
  { id: "combos", label: "Combos" },
  { id: "porcoes", label: "Porções" },
  { id: "bebidas", label: "Bebidas" },
  { id: "sobremesas", label: "Sobremesas" },
];

export const addons: Addon[] = [
  { id: "bacon", name: "Bacon extra", price: 5 },
  { id: "cheddar", name: "Cheddar cremoso", price: 4 },
  { id: "blend", name: "Blend extra 150g", price: 10 },
  { id: "ovo", name: "Ovo", price: 3 },
  { id: "cebola", name: "Cebola caramelizada", price: 4 },
  { id: "maionese", name: "Pote extra de maionese da casa", price: 3 },
  { id: "barbecue", name: "Barbecue defumado", price: 3 },
];

const burgerAddons = ["bacon", "cheddar", "blend", "ovo", "cebola", "maionese", "barbecue"];

// CONFIRMAR: todos os nomes, descrições e preços abaixo são exemplos.
export const products: Product[] = [
  {
    id: "kbau-classico",
    name: "K'bau Clássico",
    category: "burgers",
    description: "Blend 150g na brasa, queijo prato derretido, alface americana, tomate e a maionese caseira que fez nossa fama.",
    price: 29.9,
    badge: "Mais pedido",
    signature: true,
    highlights: ["Blend 150g de costela e acém", "Pão brioche selado na manteiga", "Maionese caseira da casa"],
    layers: ["bun-bottom", "mayo", "lettuce", "tomato", "patty", "cheese", "bun-top"],
    addons: burgerAddons,
    doneness: true,
  },
  {
    id: "brasa-bacon",
    name: "Brasa Bacon",
    category: "burgers",
    description: "Dois blends de 120g, cheddar escorrendo, bacon crocante em tiras e barbecue defumado.",
    price: 36.9,
    badge: "Da casa",
    signature: true,
    highlights: ["Dois blends de 120g", "Bacon crocante em tiras", "Cheddar que escorre"],
    layers: ["bun-bottom", "mayo", "patty", "cheddar-melt", "bacon", "patty", "cheddar-melt", "bun-top"],
    addons: burgerAddons,
    doneness: true,
  },
  {
    id: "kbau-smash",
    name: "K'bau Smash",
    category: "burgers",
    description: "Duas carnes de 90g prensadas na chapa até a crosta, queijo americano e cebola na chapa.",
    price: 27.9,
    badge: "Novo",
    signature: true,
    highlights: ["Crosta selada na chapa quente", "Queijo americano duplo", "Cebola tostada"],
    layers: ["bun-bottom", "mayo", "onion", "patty", "cheese", "patty", "cheese", "bun-top"],
    addons: burgerAddons,
  },
  {
    id: "egg-burguer",
    name: "Egg K'bau",
    category: "burgers",
    description: "Blend 150g, ovo com gema mole, bacon, queijo prato e maionese caseira.",
    price: 33.9,
    signature: true,
    highlights: ["Ovo com gema mole", "Bacon e queijo prato", "Maionese caseira"],
    layers: ["bun-bottom", "mayo", "lettuce", "patty", "cheese", "bacon", "egg", "bun-top"],
    addons: burgerAddons,
    doneness: true,
  },
  {
    id: "cebola-defumada",
    name: "Defumado",
    category: "burgers",
    description: "Blend 150g, cheddar, cebola caramelizada no barbecue e farofa de bacon.",
    price: 34.9,
    layers: ["bun-bottom", "mayo", "patty", "cheddar-melt", "onion", "bacon", "bun-top"],
    addons: burgerAddons,
    doneness: true,
  },
  {
    id: "xis-kbau",
    name: "Xis K'bau",
    category: "xis",
    description: "No pão de xis prensado: carne, ovo, presunto, queijo, milho, ervilha, alface, tomate e maionese caseira.",
    price: 32.9,
    badge: "Mais pedido",
    layers: ["bun-bottom", "mayo", "lettuce", "tomato", "patty", "egg", "cheese", "bun-top"],
    addons: burgerAddons,
  },
  {
    id: "xis-bacon",
    name: "Xis Bacon",
    category: "xis",
    description: "O xis completo com muito bacon crocante e cheddar cremoso.",
    price: 35.9,
    layers: ["bun-bottom", "mayo", "lettuce", "patty", "bacon", "cheddar-melt", "bun-top"],
    addons: burgerAddons,
  },
  {
    id: "combo-classico",
    name: "Combo Clássico",
    category: "combos",
    description: "K'bau Clássico, batata frita média e refrigerante lata.",
    price: 42.9,
    badge: "Mais pedido",
    layers: ["bun-bottom", "mayo", "lettuce", "tomato", "patty", "cheese", "bun-top"],
    addons: burgerAddons,
    doneness: true,
  },
  {
    id: "combo-casal",
    name: "Combo a Dois",
    category: "combos",
    description: "Dois burgers à escolha da casa, batata grande com cheddar e bacon e dois refrigerantes lata.",
    price: 89.9,
    layers: ["bun-bottom", "mayo", "patty", "cheddar-melt", "bacon", "patty", "bun-top"],
    addons: burgerAddons,
  },
  {
    id: "batata",
    name: "Batata frita",
    category: "porcoes",
    description: "Crocante por fora, macia por dentro, com pote de maionese caseira.",
    price: 18.9,
  },
  {
    id: "batata-cheddar",
    name: "Batata cheddar e bacon",
    category: "porcoes",
    description: "Batata frita coberta com cheddar cremoso e bacon picado.",
    price: 28.9,
    badge: "Mais pedido",
  },
  {
    id: "onion-rings",
    name: "Onion rings",
    category: "porcoes",
    description: "Anéis de cebola empanados e dourados, com barbecue.",
    price: 22.9,
    badge: "Novo",
  },
  { id: "refri-lata", name: "Refrigerante lata", category: "bebidas", description: "Coca-Cola, Guaraná ou Sprite, 350ml.", price: 7 },
  { id: "refri-2l", name: "Refrigerante 2L", category: "bebidas", description: "Coca-Cola ou Guaraná, 2 litros.", price: 15 },
  { id: "agua", name: "Água mineral", category: "bebidas", description: "Com ou sem gás, 500ml.", price: 4.5 },
  { id: "brownie", name: "Brownie da casa", category: "sobremesas", description: "Brownie denso de chocolate meio amargo.", price: 12.9 },
  { id: "pote-nutella", name: "Pote de Nutella", category: "sobremesas", description: "Camadas de bolo, creme e Nutella.", price: 16.9, badge: "Novo" },
];

/** Etapas da seção "Do fogo ao prato". */
export const processSteps = [
  { title: "A carne", text: "Cortes selecionados, moídos na casa. Gordura na medida para suculência de verdade." },
  { title: "A bola", text: "Blend moldado na mão, sem prensa industrial e sem pressa." },
  { title: "O fogo", text: "Chapa em alta temperatura para a crosta caramelizada que segura o suco lá dentro." },
  { title: "A maionese", text: "Feita aqui todo dia, na receita que Gravataí já conhece." },
  { title: "A montagem", text: "Pão selado na manteiga, camada por camada, direto para a sua mão." },
];

/** Números exibidos na prova social. Use só números verdadeiros. */
export const stats: { value: number; suffix?: string; prefix?: string; label: string }[] = [
  { value: 7, label: "noites por semana de casa aberta" },
  { value: 100, suffix: "%", label: "da maionese feita na casa" },
  { value: 19, suffix: "h", label: "a chapa acende, todos os dias" },
];

/**
 * Depoimentos reais de clientes (Google, iFood, Instagram).
 * A seção só aparece quando houver pelo menos um.
 * Exemplo: { name: "Ana P.", source: "Google", text: "Melhor burger da cidade." }
 */
export const testimonials: { name: string; source: string; text: string }[] = [];

/**
 * Fotos do feed do Instagram (coloque os arquivos em /public/images/insta).
 * Enquanto vazio, o site mostra ilustrações dos burgers no lugar.
 */
export const instagramPhotos: { src: string; alt: string }[] = [];

export const paymentMethods = ["Pix", "Cartão de crédito", "Cartão de débito", "Dinheiro"];

/** Ingredientes revelados no hero 3D, de baixo para cima, conforme o scroll. */
export const heroIngredients = [
  { title: "Pão brioche", text: "Selado na manteiga até dourar" }, // CONFIRMAR
  { title: "Folhas e tomate", text: "Frescos, cortados no dia" },
  { title: "Blend 150g", text: "Costela e acém moídos na casa" }, // CONFIRMAR
  { title: "Queijo derretido", text: "Direto na chapa, sobre a carne" },
  { title: "Maionese caseira", text: "A receita que Gravataí conhece" },
];

export const theme = {
  flame: "#ff5a1f", // cor principal (botões, destaques)
  cheese: "#ffb321", // cor de apoio (preços, selos)
  ink: "#0b0b0b", // fundo
};

export const texts = {
  heroKicker: "Hamburgueria artesanal",
  heroText: "Burger na chapa quente, pão selado na manteiga e a melhor maionese caseira de Gravataí. Toda noite, das 19h à 00h30.",
  heroCta1: "Pedir agora",
  heroCta2: "Explorar o cardápio",
  heroOutro: "Monta. Morde. Repete.",
  manifesto:
    "Aqui ninguém tem pressa com a carne. A chapa esquenta às sete, a maionese é batida na casa e cada burger sai do jeito que a gente gostaria de comer. Fogo alto, ingrediente de verdade e nenhum atalho.",
  manifestoHighlights: "maionese, fogo, atalho",
  signatureKicker: "Burgers assinatura",
  signatureTitle: "Os que fizeram fama.",
  signatureText: "Os burgers que mais saem da nossa chapa. Arraste ou role para conhecer cada um.",
  menuTitle: "O cardápio",
  menuText: "Escolha, personalize e mande direto para o nosso WhatsApp. Sem app, sem taxa escondida.",
  menuNote: "Preços de exemplo, sujeitos a confirmação.",
  processKicker: "Do fogo ao prato",
  processTitle: "Cinco passos.",
  processSubtitle: "Nenhum atalho.",
  phrases: "Maionese da casa, Chapa quente, Pão brioche, Blend moído na casa, Feito em Gravataí, Todo dia às 19h, Xis de respeito",
  locationTitle: "Barnabé, Gravataí.",
  ctaTitle: "Bateu a",
  ctaHighlight: "fome?",
  ctaText: "A chapa já está quente. Seu pedido chega do jeito que saiu daqui.",
  ctaButton: "Fazer meu pedido",
  footerText: "Hamburgueria artesanal no Barnabé, Gravataí/RS.",
};

export type Brand = typeof brand;
export type Texts = typeof texts;
export type Theme = typeof theme;
export type Hours = typeof hours;
export type Stat = (typeof stats)[number];
export type Testimonial = { name: string; source: string; text: string };
export type InstaPhoto = { src: string; alt: string };
export type Step = { title: string; text: string };

export type SiteContent = {
  brand: Brand;
  theme: Theme;
  texts: Texts;
  hours: Hours;
  promo: typeof promo;
  categories: { id: Category; label: string }[];
  addons: Addon[];
  products: Product[];
  processSteps: Step[];
  stats: Stat[];
  testimonials: Testimonial[];
  instagramPhotos: InstaPhoto[];
  paymentMethods: string[];
  heroIngredients: Step[];
  updatedAt?: string;
};

export const defaultContent: SiteContent = {
  brand,
  theme,
  texts,
  hours,
  promo,
  categories,
  addons,
  products,
  processSteps,
  stats,
  testimonials,
  instagramPhotos,
  paymentMethods,
  heroIngredients,
};

/** Junta o conteúdo salvo com o padrão (campos novos ganham valor padrão). */
export function withDefaults(c: Partial<SiteContent> | null | undefined): SiteContent {
  if (!c) return defaultContent;
  return {
    ...defaultContent,
    ...c,
    brand: { ...defaultContent.brand, ...c.brand },
    theme: { ...defaultContent.theme, ...c.theme },
    texts: { ...defaultContent.texts, ...c.texts },
    promo: { ...defaultContent.promo, ...c.promo },
  };
}
