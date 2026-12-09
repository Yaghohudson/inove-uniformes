/**
 * CONFIGURAÇÃO CENTRAL E CATÁLOGO BASE — INOVE Confecção e Estamparia
 * Uniformes Escolares e Corporativos (Volta às Aulas + Pedidos de Empresas)
 */
window.STORE_CONFIG = {
  brandName: 'INOVE',
  tagline: 'Confecção e Estamparia',
  logoUrl: 'assets/images/logo-inove.jpg',
  whatsappNumber: '5511999999999',
  metaPixelId: 'SEU_PIXEL_ID_AQUI',
  instagramHandle: '@inoveconfeccao',
  email: 'contato@inoveconfeccao.com.br',
  pixCnpj: '24.362.125/0001-20',
  announcements: [
    'Volta às Aulas: Garanta o uniforme escolar direto da confecção sem filas',
    'Empresas: Uniformes corporativos com logo estampada ou bordada (CNPJ)',
    'Pagamento facilitado via Pix CNPJ ou até 6x no cartão',
    'Grade completa do Infantil (2 ao 16) ao Adulto Plus (PP ao G3)'
  ],
  landingHero: {
    badge: 'Volta às Aulas & Empresas • Direto da Fábrica',
    title: 'Uniformes Escolares e Corporativos com Entrega Garantida',
    subtitle:
      'Fabricação própria com estamparia profissional, reforço nas costuras e tabela completa do 2 ao G3. Peça online para seu filho ou solicite orçamento para sua escola/empresa no WhatsApp.',
    image: 'assets/images/uni-grupo.jpg'
  },
  heroSlides: [
    {
      tag: 'KIT VOLTA ÀS AULAS',
      title: '3 Peças Escolares',
      priceLabel: 'POR R$',
      priceInt: '149',
      priceCents: ',90',
      subtitle: 'Camisetas, polos e moletons direto da fábrica com tabela completa do 2 ao G3.',
      marginNote: '*CONFECÇÃO PRÓPRIA E ESTAMPARIA',
      ctaText: 'VER UNIFORMES',
      ctaHref: 'landing.html',
      image: 'assets/images/hero-avvi-escolar-desktop.jpg',
      mobileImage: 'assets/images/hero-avvi-escolar-mobile.jpg'
    },
    {
      tag: 'EMPRESAS & COLÉGIOS',
      title: 'Kits de Uniformes',
      priceLabel: 'A PARTIR DE R$',
      priceInt: '149',
      priceCents: ',90',
      subtitle: 'Polos piquet, dry-fit operacional e agasalhos personalizados com sua logomarca.',
      marginNote: '*ATENDIMENTO ESCOLAR E CNPJ',
      ctaText: 'ORÇAMENTO RÁPIDO',
      ctaHref: 'catalogo.html?cat=Uniforme%20Corporativo',
      image: 'assets/images/hero-avvi-empresa-desktop.jpg',
      mobileImage: 'assets/images/hero-avvi-empresa-mobile.jpg'
    }
  ],
  editorialBanner: {
    badge: 'Estamparia & Confecção Própria',
    title: 'Qualidade que aguenta o ano inteiro na escola e no trabalho',
    subtitle:
      'Produzimos com malha anti-pilling que não dá bolinha, helanca encorpada e estamparia de alta definição. Atendemos desde 1 peça para pais até lotes para escolas e empresas.',
    image: 'assets/images/uni-grupo.jpg'
  },
  categoryBanners: [
    {
      title: 'Uniformes Escolares',
      href: 'catalogo.html?esp=lancamentos',
      image: 'assets/images/uni-moletom-escolar.jpg'
    },
    {
      title: 'Uniformes Corporativos',
      href: 'catalogo.html?cat=Uniforme%20Corporativo',
      image: 'assets/images/uni-grupo.jpg'
    }
  ],
  instagramPhotos: [
    { image: 'assets/images/uni-moletom-escolar.jpg', href: 'produto.html?id=agasalho-moletom-escolar', alt: 'Agasalho Moletom Escolar' },
    { image: 'assets/images/uni-grupo.jpg', href: 'landing.html', alt: 'Linha Escolar e Corporativa INOVE' },
    { image: 'assets/images/uni-polo.svg', href: 'produto.html?id=camisa-polo-corporativa', alt: 'Camisa Polo Piquet' },
    { image: 'assets/images/uni-camiseta.svg', href: 'produto.html?id=camiseta-escolar-algodao', alt: 'Camiseta Escolar Algodão' },
    { image: 'assets/images/uni-kit.svg', href: 'conjuntos.html', alt: 'Kit Volta às Aulas' }
  ]
};

window.STORE_COMBOS = [
  {
    kicker: 'Mais Pedido Volta às Aulas',
    name: 'Kit 3 Camisetas + 1 Calça',
    price: 'Kit por R$ 179,90',
    tone: 'tone-lilac',
    targetHref: 'produto.html?id=kit-volta-aulas-4p'
  },
  {
    kicker: 'Inverno Escolar',
    name: 'Agasalho Moletom + Calça',
    price: 'Conjunto por R$ 189,90',
    tone: 'tone-rose',
    targetHref: 'conjuntos.html'
  },
  {
    kicker: 'Para Empresas (CNPJ)',
    name: 'Kit 5 Polos Personalizadas',
    price: 'A partir de R$ 245,00',
    tone: 'tone-sage',
    targetHref: 'landing.html?perfil=empresa'
  },
  {
    kicker: 'Dia a Dia Escolar',
    name: 'Camisetas Algodão / PV',
    price: 'A partir de R$ 38,90',
    tone: 'tone-sand',
    targetHref: 'catalogo.html?cat=Camisetas'
  },
  {
    kicker: 'Linha Operacional',
    name: 'Dry-Fit & Brim Reforçado',
    price: 'Consulte lote na hora',
    tone: 'tone-lilac',
    targetHref: 'catalogo.html?cat=Uniforme%20Corporativo'
  },
  {
    kicker: 'Economia em Lote',
    name: 'Kits Prontos Escolares',
    price: 'Até 15% OFF no Pix',
    tone: 'tone-rose',
    targetHref: 'catalogo.html?esp=outlet'
  }
];

window.STORE_PRODUCTS = [
  {
    id: 'camiseta-escolar-algodao',
    sku: 'INV101.Escolar',
    name: 'Camiseta Escolar Manga Curta (Algodão / PV)',
    category: 'Camisetas',
    collection: 'Escolar Tradicional',
    sections: ['lancamentos', 'mais-vendidos'],
    pricePix: 38.90,
    priceCard: 42.90,
    oldPrice: null,
    cashback: 3.89,
    badges: [{ text: 'volta às aulas', tone: 'lilac' }],
    image: 'assets/images/uni-camiseta.svg',
    backImage: 'assets/images/uni-camiseta-costas.svg',
    sizes: ['2', '4', '6', '8', '10', '12', '14', '16', 'PP', 'P', 'M', 'G', 'G1'],
    colors: [
      { name: 'Branco / Marinho', hex: '#1E3A8A', images: ['assets/images/uni-camiseta.svg', 'assets/images/uni-camiseta-costas.svg', 'assets/images/uni-grupo.jpg'] },
      { name: 'Grafite / Dourado', hex: '#454549', images: ['assets/images/uni-polo.svg', 'assets/images/uni-polo-costas.svg'] }
    ],
    description:
      'Camiseta escolar confortável em malha fria PV anti-pilling ou 100% algodão penteado, com ribana reforçada na gola e estamparia personalizada do brasão da escola.',
    specs: [
      'Malha resistente que não dá bolinha e não encolhe',
      'Gola com reforço ombro a ombro para aguentar o uso diário',
      'Estampa em serigrafia ou DTF de alta durabilidade',
      'Grade completa infantil (2 ao 16) e juvenil/adulto'
    ],
    modelInfo: 'Consulte a Tabela de Medidas por altura/peso ou informe a escola no pedido.',
    care: [
      'Lavar normalmente com sabão neutro',
      'Evitar passar ferro diretamente sobre a estampa'
    ],
    lookPairIds: ['calca-helanca-escolar', 'agasalho-moletom-escolar']
  },
  {
    id: 'agasalho-moletom-escolar',
    sku: 'INV204.Moletom',
    name: 'Agasalho Moletom Escolar com Zíper e Capuz',
    category: 'Agasalhos',
    collection: 'Inverno & Moletons',
    sections: ['lancamentos', 'mais-vendidos'],
    pricePix: 119.90,
    priceCard: 132.00,
    oldPrice: null,
    cashback: 11.99,
    badges: [{ text: 'mais pedido', tone: 'lilac' }],
    image: 'assets/images/uni-moletom-escolar.jpg',
    backImage: 'assets/images/uni-moletom-costas.svg',
    sizes: ['2', '4', '6', '8', '10', '12', '14', '16', 'PP', 'P', 'M', 'G', 'G1'],
    colors: [
      { name: 'Azul Marinho', hex: '#1E293B', images: ['assets/images/uni-moletom-escolar.jpg', 'assets/images/uni-moletom-costas.svg', 'assets/images/uni-grupo.jpg'] },
      { name: 'Grafite', hex: '#454549', images: ['assets/images/uni-grupo.jpg', 'assets/images/uni-moletom-costas.svg'] }
    ],
    description:
      'Blusa de moletom flanelado 3 cabos quentinha e resistente, com zíper reforçado, capuz forrado e bolsos frontais. Ideal para manhãs frias na escola ou empresa.',
    specs: [
      'Moletom flanelado macio de alta gramatura',
      'Zíper reforçado e punhos que não laceiam',
      'Disponível com brasão bordado ou estampado'
    ],
    modelInfo: 'Modelo escolar veste tamanho 12.',
    care: [
      'Lavar do avesso com zíper fechado',
      'Secar à sombra'
    ],
    lookPairIds: ['calca-helanca-escolar', 'camiseta-escolar-algodao']
  },
  {
    id: 'camisa-polo-corporativa',
    sku: 'INV302.Polo',
    name: 'Camisa Polo Piquet Escolar & Corporativa',
    category: 'Camisas Polo',
    collection: 'Corporativo & Empresas',
    sections: ['lancamentos', 'mais-vendidos'],
    pricePix: 49.90,
    priceCard: 54.90,
    oldPrice: null,
    cashback: 4.99,
    badges: [
      { text: 'empresas & escolas', tone: 'lilac' },
      { text: 'bordado ou estampa', tone: 'rose' }
    ],
    image: 'assets/images/uni-polo.svg',
    backImage: 'assets/images/uni-polo-costas.svg',
    sizes: ['PP', 'P', 'M', 'G', 'G1', 'G2', 'G3'],
    colors: [
      { name: 'Grafite INOVE', hex: '#454549', images: ['assets/images/uni-polo.svg', 'assets/images/uni-polo-costas.svg', 'assets/images/uni-grupo.jpg'] },
      { name: 'Azul Marinho', hex: '#1E3A8A', images: ['assets/images/uni-grupo.jpg', 'assets/images/uni-polo-costas.svg'] }
    ],
    description:
      'Camisa polo em malha piquet 50% algodão / 50% poliéster que une aparência alinhada, conforto térmico e excelente caimento para equipes e alunos.',
    specs: [
      'Não amassa fácil e mantém a cor após várias lavagens',
      'Peitilho reforçado com botões resistentes',
      'Personalização com logotipo da sua empresa no peito e costas'
    ],
    modelInfo: 'Modelagem unissex e baby look feminina disponíveis.',
    care: ['Lavar à máquina no modo normal', 'Passar em temperatura média'],
    lookPairIds: ['calca-helanca-escolar', 'kit-5-polos-empresa']
  },
  {
    id: 'calca-helanca-escolar',
    sku: 'INV401.Calca',
    name: 'Calça Helanca Escolar / Operacional Reforçada',
    category: 'Calças e Bermudas',
    collection: 'Escolar Tradicional',
    sections: ['lancamentos', 'mais-vendidos'],
    pricePix: 74.90,
    priceCard: 82.90,
    oldPrice: null,
    cashback: 7.49,
    badges: [{ text: 'costura reforçada', tone: 'rose' }],
    image: 'assets/images/uni-calca.svg',
    backImage: 'assets/images/uni-calca-costas.svg',
    sizes: ['2', '4', '6', '8', '10', '12', '14', '16', 'PP', 'P', 'M', 'G', 'G1', 'G2'],
    colors: [
      { name: 'Marinho', hex: '#1E293B', images: ['assets/images/uni-calca.svg', 'assets/images/uni-calca-costas.svg', 'assets/images/uni-grupo.jpg'] },
      { name: 'Grafite', hex: '#454549', images: ['assets/images/uni-calca.svg', 'assets/images/uni-calca-costas.svg'] }
    ],
    description:
      'Calça em helanca colegial encorpada que não faz joelho, não rasga fácil nas brincadeiras e seca rápido. Também produzida em brim para empresas.',
    specs: [
      'Helanca colegial 100% poliéster de alta resistência',
      'Cós com elástico embutido e cordão de ajuste',
      'Bolsos laterais práticos e opção de friso nas cores da escola'
    ],
    modelInfo: 'Escolha conforme altura do aluno ou tabela padrão adulto.',
    care: ['Secagem rápida em varal', 'Não necessita passar ferro'],
    lookPairIds: ['camiseta-escolar-algodao', 'agasalho-moletom-escolar']
  },
  {
    id: 'bermuda-helanca-escolar',
    sku: 'INV408.Bermuda',
    name: 'Bermuda Escolar Helanca / Tactel',
    category: 'Calças e Bermudas',
    collection: 'Dry-Fit Esportivo',
    sections: ['mais-vendidos', 'outlet'],
    pricePix: 49.90,
    priceCard: 54.90,
    oldPrice: 59.90,
    cashback: 4.99,
    badges: [{ text: '16% off', tone: 'rose' }],
    image: 'assets/images/uni-bermuda.svg',
    backImage: 'assets/images/uni-bermuda-costas.svg',
    sizes: ['2', '4', '6', '8', '10', '12', '14', '16', 'PP', 'P', 'M', 'G'],
    colors: [
      { name: 'Grafite', hex: '#454549', images: ['assets/images/uni-bermuda.svg', 'assets/images/uni-bermuda-costas.svg'] },
      { name: 'Marinho', hex: '#1E293B', images: ['assets/images/uni-bermuda.svg', 'assets/images/uni-bermuda-costas.svg'] }
    ],
    description:
      'Bermuda leve para educação física e dias quentes, com elástico confortável na cintura e acabamento resistente.',
    specs: [
      'Tecido leve com liberdade de movimento',
      'Bolsos laterais profundos',
      'Costura dupla no gancho'
    ],
    modelInfo: 'Disponível na modelagem tradicional e short-saia escolar.',
    care: ['Lavar normalmente', 'Secagem rápida'],
    lookPairIds: ['camiseta-escolar-algodao', 'kit-volta-aulas-4p']
  },
  {
    id: 'kit-volta-aulas-4p',
    sku: 'INV501.Kit4',
    name: 'Kit Volta às Aulas (3 Camisetas + 1 Calça)',
    category: 'Kits Escolares',
    collection: 'Escolar Tradicional',
    sections: ['lancamentos', 'outlet', 'combos'],
    pricePix: 179.90,
    priceCard: 198.00,
    oldPrice: 204.60,
    cashback: 17.99,
    badges: [
      { text: 'kit econômico', tone: 'lilac' },
      { text: 'economize R$ 24', tone: 'rose' }
    ],
    image: 'assets/images/uni-kit.svg',
    backImage: 'assets/images/uni-kit-costas.svg',
    sizes: ['2', '4', '6', '8', '10', '12', '14', '16', 'PP', 'P', 'M', 'G'],
    colors: [
      { name: 'Padrão da Escola', hex: '#1E3A8A', images: ['assets/images/uni-kit.svg', 'assets/images/uni-kit-costas.svg', 'assets/images/uni-camiseta.svg', 'assets/images/uni-calca.svg'] }
    ],
    description:
      'O kit mais procurado pelos pais no início do ano: resolve a semana inteira de aulas com economia imediata em relação às peças avulsas.',
    specs: [
      'Contém 3 Camisetas Manga Curta + 1 Calça Helanca',
      'Informe o nome da escola no WhatsApp ou checkout',
      'Entrega programada ou retirada rápida na confecção'
    ],
    modelInfo: 'Pode combinar tamanhos diferentes entre camiseta e calça informando nas observações.',
    care: ['Seguir instruções das etiquetas internas'],
    lookPairIds: ['agasalho-moletom-escolar', 'bermuda-helanca-escolar']
  },
  {
    id: 'kit-5-polos-empresa',
    sku: 'INV601.Emp',
    name: 'Kit 5 Camisas Polo Corporativas Personalizadas',
    category: 'Uniforme Corporativo',
    collection: 'Corporativo & Empresas',
    sections: ['mais-vendidos', 'combos', 'outlet'],
    pricePix: 245.00,
    priceCard: 269.50,
    oldPrice: 294.50,
    cashback: 24.50,
    badges: [
      { text: 'empresas / cnpj', tone: 'lilac' },
      { text: 'logo inclusa', tone: 'rose' }
    ],
    image: 'assets/images/uni-grupo.jpg',
    backImage: 'assets/images/uni-polo-costas.svg',
    sizes: ['PP', 'P', 'M', 'G', 'G1', 'G2', 'G3'],
    colors: [
      { name: 'Grafite / Marinho', hex: '#454549', images: ['assets/images/uni-grupo.jpg', 'assets/images/uni-polo-costas.svg', 'assets/images/uni-polo.svg'] },
      { name: 'Preto Corporativo', hex: '#27272A', images: ['assets/images/uni-polo.svg', 'assets/images/uni-polo-costas.svg'] }
    ],
    description:
      'Pacote corporativo ideal para pequenas e médias empresas padronizarem a equipe com visual profissional, estamparia ou bordado do logotipo.',
    specs: [
      '5 Camisas Polo Piquet ou Camisetas Dry-Fit',
      'Aplicação da sua logomarca inclusa (peito)',
      'Emitimos nota fiscal para empresa (CNPJ)'
    ],
    modelInfo: 'Tamanhos variados dentro do mesmo kit conforme sua equipe.',
    care: ['Lavar normalmente sem alvejante'],
    lookPairIds: ['calca-helanca-escolar', 'camisa-polo-corporativa']
  },
  {
    id: 'camiseta-dryfit-empresa',
    sku: 'INV608.Dry',
    name: 'Camiseta Operacional Dry-Fit Personalizada',
    category: 'Uniforme Corporativo',
    collection: 'Estamparia Personalizada',
    sections: ['lancamentos', 'mais-vendidos'],
    pricePix: 42.90,
    priceCard: 47.90,
    oldPrice: null,
    cashback: 4.29,
    badges: [{ text: 'secagem rápida', tone: 'lilac' }],
    image: 'assets/images/uni-grupo.jpg',
    backImage: 'assets/images/uni-camiseta-costas.svg',
    sizes: ['PP', 'P', 'M', 'G', 'G1', 'G2', 'G3'],
    colors: [
      { name: 'Marinho / Grafite', hex: '#454549', images: ['assets/images/uni-grupo.jpg', 'assets/images/uni-camiseta-costas.svg', 'assets/images/uni-camiseta.svg'] }
    ],
    description:
      'Camiseta tecnológica leve e respirável para equipes de logística, entregas, oficinas, eventos, academias e obras.',
    specs: [
      'Tecido Dry-Fit com proteção UV e toque fresco',
      'Não precisa passar ferro e seca rápido',
      'Estamparia de alta definição frente e costas'
    ],
    modelInfo: 'Pedido avulso ou em lotes para equipes.',
    care: ['Não usar ferro quente e não usar amaciante'],
    lookPairIds: ['calca-helanca-escolar', 'kit-5-polos-empresa']
  }
];
