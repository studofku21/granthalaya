import type { Book, BookReview, DraftOrder, EditionOption, StoreSettings } from '../types.ts';

export const DEFAULT_EDITIONS: EditionOption[] = [
  {
    id: 'original-lokta',
    label: 'Original Lokta',
    swatchHex: '#E8E3D9',
    paperHex: '#F5F2EB',
    inkHex: '#181818',
  },
  {
    id: 'cobalt-folio',
    label: 'Cobalt Folio',
    swatchHex: '#3D5AFE',
    paperHex: '#F4F6FA',
    inkHex: '#111827',
  },
  {
    id: 'vermilion-seal',
    label: 'Vermilion Seal',
    swatchHex: '#EF4444',
    paperHex: '#FAF5F4',
    inkHex: '#1C1917',
  },
  {
    id: 'monastic-plum',
    label: 'Monastic Plum',
    swatchHex: '#4A2338',
    paperHex: '#F6F3F5',
    inkHex: '#1E141A',
  },
  {
    id: 'alpine-jade',
    label: 'Alpine Jade',
    swatchHex: '#22C55E',
    paperHex: '#F3F7F4',
    inkHex: '#121C15',
  },
];

export const INITIAL_SETTINGS: StoreSettings = {
  themePreset: 'monaco-chalk',
  fontPairing: 'archivo-jakarta',
  animationEnabled: true,
  floatIntensity: 'editorial',
  ambientAudioEnabled: true,
  ambientVolume: 0.25,
  paymentDraftMode: true,
  paymentDraftNotice: 'Draft Preview — Payment gateways (eSewa & Khalti) are paused while finalizing catalog.',
  esewaEnabled: false,
  khaltiEnabled: false,
  promoCodes: [
    { code: 'NEPAL10', discountPercent: 10, active: true },
    { code: 'GRANTH20', discountPercent: 20, active: true },
  ],
};

export const SEED_BOOKS: Book[] = [
  // NEPALI LITERATURE (4 books)
  {
    id: 'book-palpasa-cafe',
    title: 'Palpasa Café',
    titleDevanagari: 'पल्पसा क्याफे',
    author: 'Narayan Wagle',
    authorDevanagari: 'नारायण वाग्ले',
    category: 'literature',
    priceNpr: 420,
    year: '2005',
    pages: 244,
    language: 'Nepali / English Edition',
    coverImage: '/src/assets/images/cover_palpasa_cafe_1795863048332.jpg',
    coverVariant: 'lokta',
    synopsis:
      'Set against the hills of western Nepal and the quiet cafés of Kathmandu, Drishya, a painter, searches for Palpasa—a woman whose memory bridges art, love, and a restless decade.',
    tableOfContents: [
      '01. Thamel Rain & Charcoal Sketches',
      '02. Letters from the Western Hills',
      '03. The Studio Above the Courtyard',
      '04. Road to Palpa',
      '05. Unfinished Canvas',
    ],
    sampleChapters: [
      {
        chapterTitle: 'Chapter 1: Rain Over Thamel',
        chapterTitleDevanagari: 'अध्याय १: ठमेलको वर्षा',
        excerptDevanagari:
          'पहाडको कुहिरोले अझै बाटो ढाकेको थियो। दृश्यले आफ्नो स्केचबुक खोलेर सिसाकलमले क्षितिज कोर्न थाल्यो—जहाँ बादल र हरिया डाँडाहरू एउटै रेखामै मिसिएका थिए। पल्पसा क्याफेको कुनामा बसेर चियाको बाफसँगै उसले फेरि त्यही अधुरो मुहार सम्झियो।',
        excerptEnglish:
          'Mountain mist still draped the ridge road. Drishya opened his sketchbook and traced the horizon with graphite, where clouds and terraced hills dissolved into a single quiet line. From the corner table at Palpasa Café, rising tea steam carried him back to an unfinished portrait.',
      },
      {
        chapterTitle: 'Chapter 2: The Lokta Sketchbook',
        chapterTitleDevanagari: 'अध्याय २: लोक्ता कागजको डायरी',
        excerptDevanagari:
          'काठमाडौँको पुरानो गल्लीमा साँझ ओर्लँदै गर्दा भित्ताका ईँटाहरूले दिनभरिको घाम अझै साँचेका थिए। "कुनै दिन हामी त्यो डाँडाको टुप्पोमा चिया पसल खोल्नेछौँ," पल्पसाले हाँस्दै भनेकी थिइन्।',
        excerptEnglish:
          'As dusk settled into the narrow brick alleys of Kathmandu, the ancient walls still held the afternoon warmth. "One day we will open a tea house at the crest of that hill," Palpasa had smiled, turning the handmade lokta page.',
      },
    ],
    formats: ['EPUB', 'PDF', 'EPUB + PDF', 'AUDIO + TEXT'],
    editions: DEFAULT_EDITIONS,
    salesCount: 148,
    featuredOnLanding: true,
    createdAt: '2026-10-12T08:00:00.000Z',
  },
  {
    id: 'book-seto-dharti',
    title: 'Seto Dharti',
    titleDevanagari: 'सेतो धरती',
    author: 'Amar Neupane',
    authorDevanagari: 'अमर न्यौपाने',
    category: 'literature',
    priceNpr: 460,
    year: '2012',
    pages: 372,
    language: 'Nepali',
    coverImage: '/src/assets/images/cover_seto_dharti_1795863049611.jpg',
    coverVariant: 'slate',
    synopsis:
      'Madan Puraskar-winning portrait of Tara, tracing an entire century along the banks of the Kali Gandaki and Devghat with luminous tenderness and restraint.',
    tableOfContents: [
      '01. River Stones of Childhood',
      '02. The Ferry Across Kali Gandaki',
      '03. White Cloth, Quiet Dawn',
      '04. Devghat Ashram',
    ],
    sampleChapters: [
      {
        chapterTitle: 'Chapter 1: Kali Gandaki Dawn',
        chapterTitleDevanagari: 'अध्याय १: कालीगण्डकीको बिहानी',
        excerptDevanagari:
          'कालीगण्डकीको चिसो बगरमा सेता ढुङ्गाहरू बिहानीको घाम कुरिरहेका थिए। पानीको सुसाहटसँगै ताराको मनमा बाल्यकालका सम्झनाहरू छालझैँ उठिरहे।',
        excerptEnglish:
          'Along the cold shingle banks of the Kali Gandaki, pale river stones waited for the first slant of morning sun. With the steady murmur of the current, childhood memories rose like quiet ripples in Tara’s mind.',
      },
    ],
    formats: ['EPUB', 'PDF', 'EPUB + PDF', 'AUDIO + TEXT'],
    editions: DEFAULT_EDITIONS,
    salesCount: 132,
    featuredOnLanding: true,
    createdAt: '2026-10-14T08:00:00.000Z',
  },
  {
    id: 'book-shirishko-phool',
    title: 'Shirishko Phool',
    titleDevanagari: 'शिरीषको फूल',
    author: 'Parijat',
    authorDevanagari: 'पारिजात',
    category: 'literature',
    priceNpr: 340,
    year: '1965',
    pages: 128,
    language: 'Nepali / English Parallel',
    coverImage: null,
    coverVariant: 'charcoal',
    synopsis:
      'Parijat’s landmark modernist novel exploring existential solitude, war memory, and the delicate blue jacaranda blossoms in mid-century Kathmandu.',
    tableOfContents: [
      '01. The Jacaranda Courtyard',
      '02. Suyogbir’s Confession',
      '03. Sakambari’s Silence',
      '04. After the Blossom Falls',
    ],
    sampleChapters: [
      {
        chapterTitle: 'Chapter 1: Blue Mimosa',
        chapterTitleDevanagari: 'अध्याय १: शिरीषको रङ',
        excerptDevanagari:
          'शिरीषको फूल भमराले छुनासाथ ओइलाउँछ भन्थे। बगैँचाको छेउमा उभिएर सकम्बरीले आकाशतिर हेरी—त्यो निस्तब्धतामा पनि एउटा अचम्मको तेज थियो।',
        excerptEnglish:
          'They said the blue mimosa fades the moment a bee touches its petals. Standing at the garden edge, Sakambari looked toward the sky—even in her stillness, there was an unmistakable brilliance.',
      },
    ],
    formats: ['EPUB', 'PDF', 'EPUB + PDF'],
    editions: DEFAULT_EDITIONS,
    salesCount: 118,
    featuredOnLanding: true,
    createdAt: '2026-10-16T08:00:00.000Z',
  },
  {
    id: 'book-karnali-blues',
    title: 'Karnali Blues',
    titleDevanagari: 'कर्णाली ब्लुज',
    author: 'Buddhi Sagar',
    authorDevanagari: 'बुद्धिसागर',
    category: 'literature',
    priceNpr: 490,
    year: '2010',
    pages: 416,
    language: 'Nepali',
    coverImage: null,
    coverVariant: 'archival',
    synopsis:
      'An intimate father-and-son chronicle unfolding across the dusty plains of Katase and the western Terai, alive with monsoon nights, bicycles, and resilience.',
    tableOfContents: [
      '01. Nights in Matiyari',
      '02. The Blue Pharmacy Sign',
      '03. Monsoon River',
      '04. Last Train to Nepalgunj',
    ],
    sampleChapters: [
      {
        chapterTitle: 'Chapter 1: Lanterns of Matiyari',
        chapterTitleDevanagari: 'अध्याय १: मटियारीको लालटिन',
        excerptDevanagari:
          'बा को साइकलको घण्टी साँझको हावामा टाढासम्म सुनिन्थ्यो। मटियारीको बाटोभरि धुलो उड्थ्यो, तर लालटिनको उज्यालोमा सारा गाउँ आत्मीय देखिन्थ्यो।',
        excerptEnglish:
          'The bell of Father’s bicycle carried far through the evening breeze. Dust drifted down the Matiyari road, yet beneath the warm glow of the kerosene lantern, the entire settlement felt close and familiar.',
      },
    ],
    formats: ['EPUB', 'PDF', 'EPUB + PDF', 'AUDIO + TEXT'],
    editions: DEFAULT_EDITIONS,
    salesCount: 96,
    featuredOnLanding: false,
    createdAt: '2026-10-18T08:00:00.000Z',
  },

  // HISTORY (4 books)
  {
    id: 'book-kathmandu-chronicles',
    title: 'Kathmandu Valley Chronicles',
    titleDevanagari: 'काष्ठमण्डप वृत्तान्त',
    author: 'Dhanavajra Vajracharya',
    authorDevanagari: 'धनवज्र वज्राचार्य',
    category: 'history',
    priceNpr: 580,
    year: '1973',
    pages: 340,
    language: 'Nepali / English',
    coverImage: '/src/assets/images/cover_kathmandu_history_1795863049958.jpg',
    coverVariant: 'archival',
    synopsis:
      'Architectural and epigraphic survey of Licchavi and Malla stone inscriptions, courtyard viharas, and carved timber artisans of the Kathmandu Valley.',
    tableOfContents: [
      '01. Licchavi Stone Inscriptions',
      '02. Water Conduits & Urban Guilds',
      '03. The Three Royal Squares',
      '04. Guilds of Patan & Bhaktapur',
    ],
    sampleChapters: [
      {
        chapterTitle: 'Chapter 1: Epigraphs in Stone',
        chapterTitleDevanagari: 'अध्याय १: शिलालेखका स्वरहरू',
        excerptDevanagari:
          'लिच्छविकालीन शिलालेखहरूले केवल राजाहरूको वंशावली मात्र होइन, तत्कालीन समाजको सिँचाइ, व्यापार र न्याय व्यवस्थाको जीवन्त चित्र प्रस्तुत गर्दछन्।',
        excerptEnglish:
          'Licchavi stone inscriptions record far more than royal lineages; they preserve a vivid civic blueprint of irrigation trusts, trade guilds, and neighborhood justice across the valley.',
      },
    ],
    formats: ['EPUB', 'PDF', 'EPUB + PDF'],
    editions: DEFAULT_EDITIONS,
    salesCount: 84,
    featuredOnLanding: true,
    createdAt: '2026-10-20T08:00:00.000Z',
  },
  {
    id: 'book-nepal-itihaas',
    title: 'History of Modern Nepal',
    titleDevanagari: 'आधुनिक नेपालको इतिहास',
    author: 'Baburam Acharya',
    authorDevanagari: 'बाबुराम आचार्य',
    category: 'history',
    priceNpr: 540,
    year: '1967',
    pages: 388,
    language: 'Nepali',
    coverImage: null,
    coverVariant: 'monolith',
    synopsis:
      'Foundational historical study by Itihas Shiromani Baburam Acharya examining the unification era, Himalayan trade corridors, and constitutional transitions.',
    tableOfContents: [
      '01. Himalayan Principalities',
      '02. The Gorkha Campaign',
      '03. Trans-Himalayan Salt & Silver Routes',
      '04. Nineteenth-Century Diplomacy',
    ],
    sampleChapters: [
      {
        chapterTitle: 'Chapter 1: Passes of the North',
        chapterTitleDevanagari: 'अध्याय १: उत्तरी भञ्ज्याङ र व्यापार',
        excerptDevanagari:
          'हिमाली भञ्ज्याङ हुँदै तिब्बत र भारतबीच चल्ने व्यापारले काठमाडौँ उपत्यकाको कला, मुद्रा र कूटनीतिलाई शताब्दीयौँसम्म समृद्ध बनाइराख्यो।',
        excerptEnglish:
          'Trade moving across the high Himalayan passes between Tibet and the southern plains sustained the valley’s coinage, craftsmanship, and diplomacy for centuries.',
      },
    ],
    formats: ['EPUB', 'PDF', 'EPUB + PDF'],
    editions: DEFAULT_EDITIONS,
    salesCount: 73,
    featuredOnLanding: false,
    createdAt: '2026-10-22T08:00:00.000Z',
  },
  {
    id: 'book-newa-urbanism',
    title: 'Baha & Bahi: Sacred Courtyards',
    titleDevanagari: 'बहाः र बहीः वास्तुकला',
    author: 'Sudarshan Raj Tiwari',
    authorDevanagari: 'सुदर्शनराज तिवारी',
    category: 'history',
    priceNpr: 610,
    year: '2001',
    pages: 290,
    language: 'English / Nepali Glossary',
    coverImage: null,
    coverVariant: 'lokta',
    synopsis:
      'Measured drawings and historical analysis of monastic courtyards, hitis (sunken stone spouts), and brick masonry traditions across Lalitpur.',
    tableOfContents: [
      '01. Geometry of the Courtyard',
      '02. Subterranean Aquifers & Hitis',
      '03. Carved Struts & Terracotta',
    ],
    sampleChapters: [
      {
        chapterTitle: 'Chapter 1: Water as Civic Architecture',
        chapterTitleDevanagari: 'अध्याय १: ढुङ्गेधारा र नगर योजना',
        excerptDevanagari:
          'पाटनका ढुङ्गेधाराहरू केवल पानी पिउने ठाउँ मात्र थिएनन्; ती त नगरको भूमिगत जलसञ्चय र सामाजिक मिलनका जीवन्त केन्द्र थिए।',
        excerptEnglish:
          'The sunken stone spouts of Patan were never mere plumbing; they functioned as precise hydraulic monuments anchored in community stewardship.',
      },
    ],
    formats: ['PDF', 'EPUB + PDF'],
    editions: DEFAULT_EDITIONS,
    salesCount: 62,
    featuredOnLanding: false,
    createdAt: '2026-10-25T08:00:00.000Z',
  },
  {
    id: 'book-mustang-archives',
    title: 'Lo Manthang: Manuscripts of Mustang',
    titleDevanagari: 'लोमान्थाङका अभिलेख',
    author: 'Ramesh Dhungel',
    authorDevanagari: 'रमेश ढुङ्गेल',
    category: 'history',
    priceNpr: 520,
    year: '2002',
    pages: 268,
    language: 'Nepali / English',
    coverImage: null,
    coverVariant: 'slate',
    synopsis:
      'Archival chronicle of the walled kingdom of Upper Mustang, preserved cave manuscripts, and high-altitude Buddhist trade lineages.',
    tableOfContents: [
      '01. The Walled City on the Plateau',
      '02. Cave Libraries of Chhoser',
      '03. Salt Caravans of Kali Gandaki',
    ],
    sampleChapters: [
      {
        chapterTitle: 'Chapter 1: Red Ochre Walls',
        chapterTitleDevanagari: 'अध्याय १: पठारको पर्खाल शहर',
        excerptDevanagari:
          'कालीगण्डकीको शिरतिर हावा र घामले खारिएको लोमान्थाङको माटोभित्र शताब्दीयौँ पुराना हस्तलिखित ग्रन्थहरू सुरक्षित छन्।',
        excerptEnglish:
          'At the headwaters of the Kali Gandaki, behind sun-baked ochre walls, centuries-old handwritten folios endure in dry mountain air.',
      },
    ],
    formats: ['EPUB', 'PDF', 'EPUB + PDF'],
    editions: DEFAULT_EDITIONS,
    salesCount: 51,
    featuredOnLanding: false,
    createdAt: '2026-10-27T08:00:00.000Z',
  },

  // POETRY (4 books)
  {
    id: 'book-muna-madan',
    title: 'Muna Madan',
    titleDevanagari: 'मुनामदन',
    author: 'Laxmi Prasad Devkota',
    authorDevanagari: 'लक्ष्मीप्रसाद देवकोटा',
    category: 'poetry',
    priceNpr: 280,
    year: '1936',
    pages: 96,
    language: 'Nepali (Jhyaure Meter)',
    coverImage: '/src/assets/images/cover_muna_madan_1795863049407.jpg',
    coverVariant: 'slate',
    synopsis:
      'Mahakavi Laxmi Prasad Devkota’s immortal folk-meter epic poem of devotion, exile to Lhasa, human dignity, and tragic homecoming.',
    tableOfContents: [
      '01. Departure for Lhasa',
      '02. Winter Over the Pass',
      '03. The Golden Roofs of Tibet',
      '04. Return to Kathmandu',
    ],
    sampleChapters: [
      {
        chapterTitle: 'Canto 1: Hands of Gold',
        chapterTitleDevanagari: 'खण्ड १: सुनका थैला',
        excerptDevanagari:
          'ईश्वर तैँले रचेर फेरि कसरी बिगारिस्,\nसृष्टिको फूल रचेर फेरि कसरी लतारिस्?\nमानिस ठूलो दिलले हुन्छ जातले हुँदैन,\nईश्वर खोज्न मन्दिर होइन, मनमै चाहिन्छ।',
        excerptEnglish:
          'A person grows great through the breadth of the heart, never by birth or station; the golden bags we chase across distant passes weigh less than a single moment of kindness shared at home.',
      },
    ],
    formats: ['EPUB', 'PDF', 'EPUB + PDF', 'AUDIO + TEXT'],
    editions: DEFAULT_EDITIONS,
    salesCount: 186,
    featuredOnLanding: true,
    createdAt: '2026-10-29T08:00:00.000Z',
  },
  {
    id: 'book-ghumne-mechmathi',
    title: 'Ghumne Mechmathi Andho Manchhe',
    titleDevanagari: 'घुम्ने मेचमाथि अन्धो मान्छे',
    author: 'Bhupi Sherchan',
    authorDevanagari: 'भूपी शेरचन',
    category: 'poetry',
    priceNpr: 320,
    year: '1969',
    pages: 142,
    language: 'Nepali',
    coverImage: '/src/assets/images/cover_himalayan_poetry_1795863049791.jpg',
    coverVariant: 'vermilion',
    synopsis:
      'Sharp, musical, and satirical modern Nepali verse capturing Kathmandu’s cafés, civic ironies, and lyrical beauty in unforgettable cadence.',
    tableOfContents: [
      '01. Cold Ashtray',
      '02. This is a Land of Rumor & Stone',
      '03. Noon in Ghantaghar',
      '04. Candles in the Wind',
    ],
    sampleChapters: [
      {
        chapterTitle: 'Poem: Ghantaghar',
        chapterTitleDevanagari: 'कविता: घण्टाघर',
        excerptDevanagari:
          'घण्टाघरको काँटाहरू घुमिरहन्छन्,\nसमयको नाडी छाम्दै सहर सुतिरहन्छ।\nहल्लिने र नहल्लिने छायाहरूबीच\nहामी आफ्नै प्रतिबिम्ब खोजिरहन्छौँ।',
        excerptEnglish:
          'The hands of the old clocktower turn without pause, taking the pulse of a sleeping city; between shifting shadows we keep searching for our own clear silhouette.',
      },
    ],
    formats: ['EPUB', 'PDF', 'EPUB + PDF', 'AUDIO + TEXT'],
    editions: DEFAULT_EDITIONS,
    salesCount: 112,
    featuredOnLanding: true,
    createdAt: '2026-11-01T08:00:00.000Z',
  },
  {
    id: 'book-agoat-ka-haraf',
    title: 'Poems of the Quiet Valley',
    titleDevanagari: 'शान्त उपत्यकाका कविता',
    author: 'Bairagi Kainla',
    authorDevanagari: 'बैरागी काइँला',
    category: 'poetry',
    priceNpr: 350,
    year: '1974',
    pages: 164,
    language: 'Nepali',
    coverImage: null,
    coverVariant: 'lokta',
    synopsis:
      'Dimensionist (Tesro Aayam) verses blending eastern Himalayan folklore, Limbu mythic imagery, and stark architectural modernism.',
    tableOfContents: [
      '01. The Drunkard’s Address to Midnight',
      '02. Stones of Panchthar',
      '03. Three Dimensions of Light',
    ],
    sampleChapters: [
      {
        chapterTitle: 'Poem: Eastern Ridges',
        chapterTitleDevanagari: 'कविता: पूर्वी पहाड',
        excerptDevanagari:
          'पाँचथरका धुपीसल्लामुनि आकाश झुकिरहन्छ,\nशब्दहरू ढुङ्गामा कुँदिएझैँ मौन उभिन्छन्।',
        excerptEnglish:
          'Beneath the pines of Panchthar the sky leans low, and words stand silent as chisel marks in granite.',
      },
    ],
    formats: ['EPUB', 'PDF', 'EPUB + PDF'],
    editions: DEFAULT_EDITIONS,
    salesCount: 69,
    featuredOnLanding: false,
    createdAt: '2026-11-03T08:00:00.000Z',
  },
  {
    id: 'book-tarun-tapasi',
    title: 'Tarun Tapasi',
    titleDevanagari: 'तरुण तपसी',
    author: 'Lekhnath Paudyal',
    authorDevanagari: 'लेखनाथ पौड्याल',
    category: 'poetry',
    priceNpr: 310,
    year: '1953',
    pages: 156,
    language: 'Nepali',
    coverImage: null,
    coverVariant: 'archival',
    synopsis:
      'Kavi Shiromani’s meditative philosophical poem structured around an ancient tree observing the transient seasons of human ambition.',
    tableOfContents: [
      '01. Shade of the Banyan',
      '02. Spring & Detachment',
      '03. Monsoon Dialogue',
    ],
    sampleChapters: [
      {
        chapterTitle: 'Canto 1: The Silent Witness',
        chapterTitleDevanagari: 'विश्राम १: वृक्षको दृष्टि',
        excerptDevanagari:
          'म त केवल साक्षी हुँ बगिरहने समयको,\nजरा मेरो माटोमा छ, हाँगा आकाशतिर फर्किएको।',
        excerptEnglish:
          'I am only a quiet witness to flowing seasons—roots anchored in dark earth, branches lifted toward open sky.',
      },
    ],
    formats: ['EPUB', 'PDF', 'EPUB + PDF'],
    editions: DEFAULT_EDITIONS,
    salesCount: 58,
    featuredOnLanding: false,
    createdAt: '2026-11-05T08:00:00.000Z',
  },

  // PHILOSOPHY (4 books)
  {
    id: 'book-eastern-philosophy',
    title: 'Himalayan Contemplative Thought',
    titleDevanagari: 'हिमाली चिन्तन परम्परा',
    author: 'Swami Prapannacharya',
    authorDevanagari: 'स्वामी प्रपन्नाचार्य',
    category: 'philosophy',
    priceNpr: 510,
    year: '1994',
    pages: 312,
    language: 'Nepali / Sanskrit Commentary',
    coverImage: '/src/assets/images/cover_eastern_philosophy_1795863050112.jpg',
    coverVariant: 'monolith',
    synopsis:
      'Rigorous inquiry into Vedic, Upanishadic, and Himalayan Kirat philosophical dialogues, examining consciousness, ethics, and ecological harmony.',
    tableOfContents: [
      '01. Origins of Himalayan Inquiry',
      '02. Nature of Witness Consciousness',
      '03. Ethics of Simplicity',
      '04. Dialogue Between Reason & Contemplation',
    ],
    sampleChapters: [
      {
        chapterTitle: 'Chapter 1: Stillness Before Question',
        chapterTitleDevanagari: 'अध्याय १: प्रश्नअघिको मौन',
        excerptDevanagari:
          'दर्शन केवल तर्कको अभ्यास होइन; यो त सत्यलाई आफ्नै जीवनको आचरणमा उतार्ने शान्त साधना हो। हिमाली गुफा र आश्रमहरूमा यही मौन संवाद शताब्दीयौँसम्म चलिरह्यो।',
        excerptEnglish:
          'Philosophy is not merely an exercise in argument; it is the quiet discipline of embodying truth in daily conduct. Across mountain hermitages, that silent inquiry persisted for centuries.',
      },
    ],
    formats: ['EPUB', 'PDF', 'EPUB + PDF'],
    editions: DEFAULT_EDITIONS,
    salesCount: 91,
    featuredOnLanding: true,
    createdAt: '2026-11-08T08:00:00.000Z',
  },
  {
    id: 'book-buddha-darshan',
    title: 'Lumbini & Madhyamaka Thought',
    titleDevanagari: 'लुम्बिनी र मध्यम मार्ग दर्शन',
    author: 'Bhikkhu Amritananda',
    authorDevanagari: 'भिक्षु अमृतानन्द',
    category: 'philosophy',
    priceNpr: 440,
    year: '1982',
    pages: 228,
    language: 'Nepali / Pali Notes',
    coverImage: null,
    coverVariant: 'charcoal',
    synopsis:
      'Accessible exploration of Theravada and Newar Vajrayana philosophical texts rooted in Lumbini and the Kathmandu Valley.',
    tableOfContents: [
      '01. Dependent Origination',
      '02. The Middle Way in Civic Life',
      '03. Compassion as Clarity',
    ],
    sampleChapters: [
      {
        chapterTitle: 'Chapter 1: Clarity of the Middle Path',
        chapterTitleDevanagari: 'अध्याय १: मध्यम मार्गको स्पष्टता',
        excerptDevanagari:
          'अति र अभाव दुवैबाट मुक्त भई यथार्थलाई जस्ताको तस्तै देख्नु नै प्रज्ञाको पहिलो पाइला हो।',
        excerptEnglish:
          'Freed from both excess and austerity, seeing reality exactly as it arises is the first step of lucid wisdom.',
      },
    ],
    formats: ['EPUB', 'PDF', 'EPUB + PDF', 'AUDIO + TEXT'],
    editions: DEFAULT_EDITIONS,
    salesCount: 77,
    featuredOnLanding: false,
    createdAt: '2026-11-10T08:00:00.000Z',
  },
  {
    id: 'book-bp-chintan',
    title: 'Atmabrittanta & Humanism',
    titleDevanagari: 'आत्मवृत्तान्त र मानवतावाद',
    author: 'B.P. Koirala',
    authorDevanagari: 'विश्वेश्वरप्रसाद कोइराला',
    category: 'philosophy',
    priceNpr: 480,
    year: '1998',
    pages: 304,
    language: 'Nepali',
    coverImage: null,
    coverVariant: 'lokta',
    synopsis:
      'Reflections on individual conscience, democratic ethics, and psychological depth drawn from prison notebooks and literary essays.',
    tableOfContents: [
      '01. The Measure of the Small Farmer',
      '02. Literature & Moral Freedom',
      '03. Notebooks from Sundarijal',
    ],
    sampleChapters: [
      {
        chapterTitle: 'Chapter 1: Conscience in Solitude',
        chapterTitleDevanagari: 'अध्याय १: एकान्तमा विवेक',
        excerptDevanagari:
          'राजनीति केवल सत्ताको हिसाब होइन, यो त साधारण मानिसको मुहारमा मुस्कान र स्वाभिमान देख्ने नैतिक प्रतिबद्धता हो।',
        excerptEnglish:
          'Civic life is never mere arithmetic of power; it is a moral commitment to the dignity and quiet agency of ordinary citizens.',
      },
    ],
    formats: ['EPUB', 'PDF', 'EPUB + PDF'],
    editions: DEFAULT_EDITIONS,
    salesCount: 105,
    featuredOnLanding: false,
    createdAt: '2026-11-12T08:00:00.000Z',
  },
  {
    id: 'book-khaptad-baba',
    title: 'Vichar Vigyan: Science of Thought',
    titleDevanagari: 'विचार विज्ञान',
    author: 'Khaptad Baba',
    authorDevanagari: 'खप्तड बाबा',
    category: 'philosophy',
    priceNpr: 390,
    year: '1970',
    pages: 210,
    language: 'Nepali',
    coverImage: null,
    coverVariant: 'slate',
    synopsis:
      'Written in the alpine meadows of Far-Western Nepal, Khaptad Baba’s classic synthesis of mental discipline, attention, and inner equilibrium.',
    tableOfContents: [
      '01. Architecture of Attention',
      '02. Observation Without Agitation',
      '03. Meadow Silence at 3,000 Meters',
    ],
    sampleChapters: [
      {
        chapterTitle: 'Chapter 1: Training Quiet Attention',
        chapterTitleDevanagari: 'अध्याय १: विचारको परिष्कार',
        excerptDevanagari:
          'विचार नै मानिसको वास्तविक शक्ति हो। जब मन शान्त र एकाग्र हुन्छ, तब कठिनतम कार्य पनि सहजै सिद्ध हुन्छ।',
        excerptEnglish:
          'Thought is the quiet architecture of human strength. When attention settles without agitation, clarity follows effortlessly.',
      },
    ],
    formats: ['EPUB', 'PDF', 'EPUB + PDF', 'AUDIO + TEXT'],
    editions: DEFAULT_EDITIONS,
    salesCount: 89,
    featuredOnLanding: false,
    createdAt: '2026-11-14T08:00:00.000Z',
  },
];

export const SEED_ORDERS: DraftOrder[] = [
  {
    id: 'GRN-1001',
    items: [
      {
        bookId: 'book-muna-madan',
        title: 'Muna Madan',
        format: 'EPUB + PDF',
        editionLabel: 'Original Lokta',
        quantity: 1,
        unitPriceNpr: 280,
      },
      {
        bookId: 'book-palpasa-cafe',
        title: 'Palpasa Café',
        format: 'EPUB',
        editionLabel: 'Cobalt Folio',
        quantity: 1,
        unitPriceNpr: 420,
      },
    ],
    customerName: 'Aarav Shrestha',
    email: 'aarav.shrestha@example.com',
    phone: '+977 9841000000',
    address: 'Patan Dhoka, Lalitpur',
    promoCode: 'NEPAL10',
    discountNpr: 70,
    totalNpr: 630,
    status: 'draft_reserved',
    paymentGatewayLabel: 'Draft Mode — Gateways Disabled',
    createdAt: '2026-11-23T10:15:00.000Z',
  },
  {
    id: 'GRN-1002',
    items: [
      {
        bookId: 'book-kathmandu-chronicles',
        title: 'Kathmandu Valley Chronicles',
        format: 'PDF',
        editionLabel: 'Original Lokta',
        quantity: 2,
        unitPriceNpr: 580,
      },
    ],
    customerName: 'Prakriti Tuladhar',
    email: 'prakriti.t@example.com',
    phone: '+977 9851100000',
    address: 'Ason Tole, Kathmandu',
    promoCode: '',
    discountNpr: 0,
    totalNpr: 1160,
    status: 'fulfilled_draft',
    paymentGatewayLabel: 'Draft Mode — Gateways Disabled',
    createdAt: '2026-11-25T14:20:00.000Z',
  },
  {
    id: 'GRN-1003',
    items: [
      {
        bookId: 'book-eastern-philosophy',
        title: 'Himalayan Contemplative Thought',
        format: 'EPUB + PDF',
        editionLabel: 'Monastic Plum',
        quantity: 1,
        unitPriceNpr: 510,
      },
    ],
    customerName: 'Bikram Adhikari',
    email: 'bikram.adhikari@example.com',
    phone: '+977 9803000000',
    address: 'Lakeside, Pokhara',
    promoCode: '',
    discountNpr: 0,
    totalNpr: 510,
    status: 'draft_reserved',
    paymentGatewayLabel: 'Draft Mode — Gateways Disabled',
    createdAt: '2026-11-26T09:45:00.000Z',
  },
  {
    id: 'GRN-1004',
    items: [
      {
        bookId: 'book-seto-dharti',
        title: 'Seto Dharti',
        format: 'AUDIO + TEXT',
        editionLabel: 'Original Lokta',
        quantity: 1,
        unitPriceNpr: 460,
      },
    ],
    customerName: 'Sita Gurung',
    email: 'sita.g@example.com',
    phone: '+977 9818000000',
    address: 'Dharan-12, Sunsari',
    promoCode: '',
    discountNpr: 0,
    totalNpr: 460,
    status: 'refunded_draft',
    paymentGatewayLabel: 'Draft Mode — Gateways Disabled',
    createdAt: '2026-11-27T16:10:00.000Z',
  },
];

export const SEED_REVIEWS: BookReview[] = [
  {
    id: 'rev-1',
    bookId: 'book-palpasa-cafe',
    bookTitle: 'Palpasa Café',
    reviewerName: 'Nabin Karki',
    rating: 5,
    message: 'The Devanagari typography and lokta edition theme make reading on desktop effortless.',
    createdAt: '2026-11-24T12:00:00.000Z',
  },
  {
    id: 'rev-2',
    bookId: 'book-muna-madan',
    bookTitle: 'Muna Madan',
    reviewerName: 'Anisha Maharjan',
    rating: 5,
    message: 'Essential classic—having both EPUB and PDF sample excerpts right in the preview is thoughtful.',
    createdAt: '2026-11-26T15:30:00.000Z',
  },
  {
    id: 'rev-3',
    bookId: 'book-kathmandu-chronicles',
    bookTitle: 'Kathmandu Valley Chronicles',
    reviewerName: 'Rohan Joshi',
    rating: 5,
    message: 'Clean museum-grade layout that lets the historical inscriptions stand out without clutter.',
    createdAt: '2026-11-27T11:20:00.000Z',
  },
];
