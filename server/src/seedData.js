// Initial content of VfR Clubhaus Olympia (Kronau): contact details, opening hours and the menu
// as on the printed menu "Nova karta" (November 2026).
// Images are referenced as 'seed:<name>' and point to server/seed-photos/<name>.jpg|.pdf;
// seed() uploads them to GridFS and replaces the reference with the URL.

// German, English and Macedonian. Serbian, Croatian and Bosnian stay empty (the site falls back to German).
const t = (de, en = de, mk = de) => ({ de, en, mk, sr: '', hr: '', bs: '', unchecked: [] });
// Google Business profile "Gaststätte VFR Clubhaus Olympia 2025" (opens the place with its reviews and the "Write a review" button).
const mapsQuery = 'https://www.google.com/maps?cid=9591808819523286686';

export const settings = {
  key: 'site',
  foundedYear: null,
  contact: {
    street: 'Im Sportzentrum 1',
    zip: '76709',
    city: 'Kronau',
    phone: '07253 / 31411',
    // Mobile number for the WhatsApp button; the button stays hidden while this is empty.
    whatsapp: '0157 / 55027554',
    email: 'olympiakronau2025@yahoo.com',
    transit: t('Kostenlose Parkplätze direkt am Sportzentrum.', 'Free parking right at the sports centre.', 'Бесплатен паркинг веднаш до спортскиот центар.'),
    mapsUrl: mapsQuery,
  },
  social: { instagram: '', facebook: '' },
  // Rating as shown on Google (November 2026); the owners can update it in the admin.
  google: { rating: 4.5, reviewCount: 143, url: mapsQuery, writeReviewUrl: mapsQuery },
  reviews: [],
  // Monday and Tuesday closed; Sunday (and public holidays) with a break in the afternoon.
  hours: [
    { day: 1, closed: true },
    { day: 2, closed: true },
    { day: 3, open: '17:00', close: '22:00' },
    { day: 4, open: '17:00', close: '22:00' },
    { day: 5, open: '17:00', close: '22:00' },
    { day: 6, open: '17:00', close: '22:00' },
    { day: 0, open: '11:30', close: '22:00', breakFrom: '14:30', breakTo: '16:30' },
  ],
  specialDays: [],
  notice: { enabled: false, text: t('', '', '') },
  lunch: { items: [] },
  menuPdf: 'seed:speisekarte.pdf',
  // Food pages of "Nova karta" as images (drinks are not part of the online menu card)
  menuPages: ['seed:karte-1', 'seed:karte-2', 'seed:karte-3', 'seed:karte-4'],
  content: {
    hero: {
      eyebrow: t('Restaurant · Biergarten · Events', 'Restaurant · Beer garden · Events', 'Ресторан · Пивска градина · Настани'),
      title: t('Gastfreundschaft, frisch vom Grill.', 'Hospitality, fresh off the grill.', 'Гостопримство, свежо од скара.'),
      text: t(
        'Deutsche und Balkan-Küche im Sportzentrum Kronau – mit Biergarten, zwei Nebenzimmern und allen Gerichten auch zum Mitnehmen.',
        'German and Balkan cuisine at the Kronau sports centre – with a beer garden, two function rooms and every dish available to take away.',
        'Германска и балканска кујна во спортскиот центар Кронау – со пивска градина, две сали и сите јадења и за носење.'
      ),
      image: 'seed:gastraum-bar',
      visible: true,
    },
    welcome: {
      eyebrow: t('Willkommen', 'Welcome', 'Добредојдовте'),
      title: t('Ein Clubhaus, in dem man gerne bleibt.', 'A clubhouse where people like to stay.', 'Клуб во кој сакате да останете.'),
      text: t(
        'Freuen Sie sich auf leckeres Essen, freundlichen Service und eine angenehme Atmosphäre. Ob Abendessen zu zweit, Sonntagsessen mit der Familie oder Feier mit allen Freunden – wir nehmen uns Zeit für Sie.\n\nFür Gruppen und Feierlichkeiten stellen wir Buffets oder individuelle Menüs nach Ihren Wünschen zusammen.',
        'Expect delicious food, friendly service and a pleasant atmosphere. Whether dinner for two, Sunday lunch with the family or a party with all your friends – we take time for you.\n\nFor groups and celebrations we put together buffets or individual menus.',
        'Ве очекува вкусна храна, љубезна услуга и пријатна атмосфера. Вечера за двајца, неделен ручек со семејството или прослава со сите пријатели – имаме време за Вас.\n\nЗа групи и прослави составуваме шведска маса или мени по мерка.'
      ),
      cardImages: ['seed:schnitzel', 'seed:raeuber-roellchen', 'seed:gastraum-bar'],
      visible: true,
    },
    seasonal: {
      eyebrow: t('Spezialitäten des Hauses', 'House specialities', 'Специјалитети на куќата'),
      title: t('Vom Grill & vom Balkan', 'From the grill & the Balkans', 'Од скара и од Балканот'),
      text: t(
        'Unser „Olympia“ Grillteller mit Rumpsteak, Schweinelende und Putensteak, die Balkanplatte für zwei, Räuber-Röllchen im Speckmantel und Cevapcici mit Djuwetschreis – probieren Sie unsere Lieblinge.',
        'Our “Olympia” grill plate with rump steak, pork loin and turkey steak, the Balkan platter for two, bacon-wrapped “robber rolls” and ćevapčići with djuvec rice. Try our favourites.',
        'Нашата „Олимпија“ чинија со рамстек, свинско филе и мисиркин стек, балканската плата за двајца, ролати во сланина и ќебапчиња со ѓувеч ориз – пробајте ги нашите омилени јадења.'
      ),
      image: 'seed:raeuber-roellchen',
      visible: true,
    },
    events: {
      eyebrow: t('Feiern & Catering', 'Celebrations & catering', 'Прослави и кетеринг'),
      title: t('Ihre Feier in besten Händen.', 'Your celebration in good hands.', 'Вашата прослава во сигурни раце.'),
      text: t(
        'Wir verfügen über zwei separate Nebenzimmer, die sich ideal für Geburtstagsfeiern, Hochzeiten, Trauerfeiern, Taufen, Kommunionen, Firmenevents und andere Familienfeiern eignen. Für Veranstaltungen bieten wir Platz für bis zu 180 Personen. In den warmen Monaten lädt außerdem unser gemütlicher Biergarten mit 60 Sitzplätzen zum Verweilen ein. Wir beraten Sie gerne persönlich und planen Ihre Feier gemeinsam mit Ihnen!',
        'We have two separate function rooms, ideal for birthdays, weddings, funeral receptions, christenings, communions, company events and other family celebrations. For events we have space for up to 180 guests. In the warmer months our cosy beer garden with 60 seats invites you to linger. We are happy to advise you in person and plan your celebration together with you!',
        'Располагаме со две посебни сали, идеални за родендени, свадби, даќи, крштевки, причести, фирмени настани и други семејни прослави. За настани имаме простор за до 180 лица. Во топлите месеци Ве очекува и нашата пријатна пивска градина со 60 места. Со задоволство ќе Ве советуваме лично и заедно ќе ја испланираме Вашата прослава!'
      ),
      image: 'seed:gastraum-bar',
      visible: true,
    },
    reserve: { image: 'seed:gastraum-bar' },
  },
  booking: {
    // Times outside the opening hours of a day (and in the Sunday break) are not offered.
    // One booking time per hour; up to 40 tables per hour.
    slots: ['11:30', '12:30', '13:30', '17:00', '18:00', '19:00', '20:00', '21:00'],
    maxGuestsPerSlot: 40,
    maxTablesPerSlot: 40,
    groupThreshold: 12,
    notifyEmail: '',
  },
  ordering: {
    // Pickup only, no delivery.
    delivery: false,
    pickupMinutes: 25,
  },
};

// Gallery photos in display order (the first ones also appear on the home page).
export const photos = [
  ['gastraum-bar', 'rooms', 'Unser Gastraum'],
  ['raeuber-roellchen', 'food', 'Räuber-Röllchen'],
  ['schnitzel', 'food', 'Schnitzel mit Kroketten'],
  ['garnelen-spiesse', 'food', 'Garnelen-Spieße'],
  ['gefuellte-champignons', 'food', 'Gegrillte Champignons'],
  ['fitness-salat', 'food', '„Fitness“ Salatteller'],
  ['falafel-teller', 'food', '„Falafel“ Teller'],
  ['schweinelende-spaetzle', 'food', 'Schweinelende mit Spätzle'],
  ['italia-salat', 'food', '„Italia“ Salatteller'],
  ['feta-salat', 'food', 'Salat mit Schafskäse'],
  ['wurstsalat', 'food', 'Aus unserer Küche'],
];

const INCL_SALAD = t('inkl. gemischtem Salat', 'served with a mixed salad', 'со мешана салата');
const NONE = t('', '', '');
const cat = (slug, name, description = NONE, extra = {}) => ({ slug, name, description, ...extra });
const drinks = { orderable: false };

export const categories = [
  cat('suppe', t('Suppe', 'Soup', 'Супа')),
  cat('vorspeisen', t('Vorspeisen', 'Starters', 'Предјадења')),
  cat('salate', t('Salate', 'Salads', 'Салати')),
  cat('international', t('Internationale Gerichte', 'International dishes', 'Интернационални јадења'), INCL_SALAD),
  cat('balkan', t('Grill- & Balkanspezialitäten', 'Grill & Balkan specialities', 'Скара и балкански специјалитети'), INCL_SALAD),
  cat('rumpsteaks', t('Rumpsteaks', 'Rump steaks', 'Рамстекови'), INCL_SALAD),
  cat('fisch', t('Fisch-Spezialitäten', 'Fish specialities', 'Риба'), INCL_SALAD),
  cat('pasta', t('Pasta Pasta', 'Pasta', 'Тестенини'), INCL_SALAD),
  cat('vegetarisch', t('Vegetarisch', 'Vegetarian', 'Вегетаријанско'), INCL_SALAD),
  cat('senioren', t('Seniorenteller', 'Senior plates', 'Чинии за сениори'), INCL_SALAD),
  cat('kinder', t('Kindergerichte', 'Kids’ dishes', 'Детски јадења'), t('für Kinder bis 15 Jahre', 'for children up to 15', 'за деца до 15 години')),
  cat('dessert', t('Dessert', 'Desserts', 'Десерти'), t('Desserts gibt es nur im Restaurant.', 'Desserts are served in the restaurant only.', 'Десертите се служат само во ресторанот.'), { orderable: false }),
  cat('beilagen', t('Beilagen', 'Sides', 'Прилози')),
  cat('sossen', t('Soßen', 'Sauces', 'Сосови')),
  cat('heisse-getraenke', t('Heiße Getränke', 'Hot drinks', 'Топли пијалоци'), NONE, drinks),
  cat('alkoholfrei', t('Alkoholfreie Getränke', 'Soft drinks', 'Безалкохолни пијалоци'), NONE, drinks),
  cat('saefte', t('Fruchtsäfte und Nektare', 'Juices', 'Сокови'), NONE, drinks),
  cat('fassbier', t('Bier vom Fass', 'Draught beer', 'Точено пиво'), NONE, drinks),
  cat('flaschenbier', t('Flaschenbier', 'Bottled beer', 'Пиво во шише'), NONE, drinks),
  cat('spirituosen', t('Spirituosen', 'Spirits', 'Жестоки пијалоци'), NONE, drinks),
  cat('likoere', t('Magenbitter & Liköre', 'Bitters & liqueurs', 'Горчливи и ликери'), NONE, drinks),
  cat('whisky', t('Weinbrände / Whisky / Rum', 'Brandy / whisky / rum', 'Бренди / виски / рум'), NONE, drinks),
  cat('aperitifs', t('Aperitifs', 'Aperitifs', 'Аперитиви'), NONE, drinks),
  cat('sekt', t('Sekt', 'Sparkling wine', 'Пенливо вино'), NONE, drinks),
  cat('weisswein', t('Weißweine', 'White wines', 'Бели вина'), NONE, drinks),
  cat('rosewein', t('Roséweine', 'Rosé wines', 'Розе вина'), NONE, drinks),
  cat('rotwein', t('Rotweine', 'Red wines', 'Црвени вина'), NONE, drinks),
];

// d(category, number, [de name, de description], [en …], [mk …], price, allergens, extra)
const d = (category, number, de, en, mk, price, allergens = '', extra = {}) => ({
  category,
  number,
  name: t(de[0], en[0], mk[0]),
  description: t(de[1] || '', en[1] || '', mk[1] || ''),
  price,
  allergens,
  ...extra,
});
// Drinks: the name is the same in every language; the description is usually the size.
const x = (category, number, name, size, price, allergens = '', desc = null) => ({
  category,
  number,
  name: t(name),
  description: desc ? t(...desc) : t(size),
  price,
  allergens,
  lockName: true,
});
const veg = { vegetarian: true };

export const dishes = [
  d('suppe', '01', ['Tagessuppe', 'fragen Sie unser Service-Team'], ['Soup of the day', 'ask our team'], ['Супа на денот', 'прашајте го нашиот персонал'], 4.5),

  d('vorspeisen', '11', ['Gegrillte Peperoni', 'mit Knoblauch, Olivenöl und Brot'], ['Grilled peppers', 'with garlic, olive oil and bread'], ['Печени феферони', 'со лук, маслиново масло и леб'], 6.2, 'A', veg),
  d('vorspeisen', '12', ['Feuerteller', 'gebratene Peperoni und Champignons, geriebener Schafskäse, Knoblauch-Olivenöl und Brot'], ['Fire plate', 'fried peppers and mushrooms, grated sheep’s cheese, garlic olive oil and bread'], ['Огнена чинија', 'пржени феферони и печурки, рендано овчо сирење, маслиново масло со лук и леб'], 8.9, 'A,G', veg),
  d('vorspeisen', '13', ['Panierte Auberginen', 'mit Kräuterquark und Baguette'], ['Breaded aubergine', 'with herb quark and baguette'], ['Похувани модри патлиџани', 'со урда со зачински билки и багет'], 10.5, 'A,G,E', veg),
  d('vorspeisen', '14', ['Gegrillte Champignons', 'gefüllt mit Tomaten und Knoblauch-Olivenöl, überbacken mit Käsecreme, dazu Brot'], ['Grilled mushrooms', 'stuffed with tomatoes and garlic olive oil, baked with cheese cream, with bread'], ['Печурки на скара', 'полнети со домати и маслиново масло со лук, запечени со крем од сирење, со леб'], 8.9, 'A,H,G', { ...veg, image: 'seed:gefuellte-champignons' }),
  d('vorspeisen', '15', ['Gegrillter Schafskäse', 'mit Zwiebeln, Knoblauch, Tomaten und Peperoni, dazu Brot'], ['Grilled sheep’s cheese', 'with onions, garlic, tomatoes and peppers, with bread'], ['Печено овчо сирење', 'со кромид, лук, домати и феферони, со леб'], 9.9, 'A,G', veg),

  d('salate', '20', ['Gemischter Beilagensalat', 'gemischter Salat und Rohkostsalat'], ['Side salad', 'mixed leaves and raw vegetable salad'], ['Мешана салата (прилог)', 'мешана салата и свеж зеленчук'], 3.9, 'G,C', veg),
  d('salate', '21', ['Großer gemischter Salat', 'gemischter Salat und Rohkostsalat'], ['Large mixed salad', 'mixed leaves and raw vegetable salad'], ['Голема мешана салата', 'мешана салата и свеж зеленчук'], 8.9, 'G,C', veg),
  d('salate', '22', ['„Italia“ Salatteller', 'gemischter Salat und Rohkostsalat mit Schinken und Käsestreifen, dazu Brot'], ['“Italia” salad', 'mixed salad with ham and cheese strips, with bread'], ['„Италија“ салата', 'мешана салата со шунка и ленти од кашкавал, со леб'], 11.9, '2,A,G,C', { image: 'seed:italia-salat' }),
  d('salate', '23', ['„Fitness“ Salatteller', 'gemischter Salat und Rohkostsalat mit Putenstreifen und frischen Champignons'], ['“Fitness” salad', 'mixed salad with turkey strips and fresh mushrooms'], ['„Фитнес“ салата', 'мешана салата со мисиркини ленти и свежи печурки'], 13.9, 'G,C', { image: 'seed:fitness-salat' }),
  d('salate', '24', ['Feta Salatteller', 'gemischter Salat und Rohkostsalat mit paniertem Fetakäse und Preiselbeeren'], ['Feta salad', 'mixed salad with breaded feta and cranberries'], ['Салата со фета', 'мешана салата со похувано фета сирење и брусници'], 13.9, 'G,C', veg),

  d('international', '30', ['Schnitzel „Wiener Art“', 'paniertes Schweineschnitzel, dazu Pommes frites'], ['Viennese-style schnitzel', 'breaded pork escalope with fries'], ['Шницел на виенски начин', 'похуван свински шницел со помфрит'], 14.9, 'A,C'),
  d('international', '31', ['Schnitzel „Jäger Art“', 'paniertes Schweineschnitzel mit frischer Champignon-Rahmsoße und Pommes frites'], ['Hunter’s schnitzel', 'breaded pork escalope with fresh mushroom cream sauce and fries'], ['Ловечки шницел', 'похуван свински шницел со сос од свежи печурки и павлака и помфрит'], 15.9, 'A,C,G,4'),
  d('international', '32', ['„Zwiebel“ Schnitzel', 'paniertes Schweineschnitzel mit Zwiebelsoße, dazu Pommes frites'], ['Onion schnitzel', 'breaded pork escalope with onion sauce and fries'], ['Шницел со кромид', 'похуван свински шницел со сос од кромид и помфрит'], 15.9, 'A,C,4'),
  d('international', '33', ['Putenschnitzel', 'paniert, dazu Pommes frites'], ['Turkey schnitzel', 'breaded, with fries'], ['Мисиркин шницел', 'похуван, со помфрит'], 15.9, 'A,C'),
  d('international', '34', ['Putensteak vom Grill', 'mit Champignon-Speck-Rahmsoße und Kroketten'], ['Grilled turkey steak', 'with mushroom, bacon and cream sauce and croquettes'], ['Мисиркин стек на скара', 'со сос од печурки, сланина и павлака и крокети'], 17.9, 'A,C,G,4'),
  d('international', '35', ['Cordon Bleu (vom Schwein)', 'gefüllt mit zweierlei Schinken und Käse, dazu Kroketten'], ['Cordon bleu (pork)', 'filled with two kinds of ham and cheese, with croquettes'], ['Кордон бло (свинско)', 'полнето со два вида шунка и кашкавал, со крокети'], 17.8, '2,A,C,G', { image: 'seed:schnitzel' }),
  d('international', '36', ['Schweinelende „Schwäbisch“', 'mit Champignon-Speck-Rahmsoße, dazu Spätzle'], ['Swabian pork tenderloin', 'with mushroom, bacon and cream sauce and spätzle'], ['Свинско филе „швапски“', 'со сос од печурки, сланина и павлака и шпецле'], 17.9, 'A,C,G,4', { image: 'seed:schweinelende-spaetzle' }),
  d('international', '37', ['Schweinelende „Herren Art“', 'mit Käse überbacken und Pfefferrahmsoße, dazu Kroketten'], ['Pork tenderloin “gentleman’s style”', 'baked with cheese, with pepper cream sauce and croquettes'], ['Свинско филе „господски“', 'запечено со кашкавал, со сос од бибер и павлака и крокети'], 17.9, 'A,C,G,4'),

  d('balkan', '40', ['Cevapcici', 'Schweine- & Rindfleisch, mit Pommes frites und Djuwetschreis'], ['Ćevapčići', 'pork & beef, with fries and djuvec rice'], ['Ќебапчиња', 'свинско и говедско месо, со помфрит и ѓувеч ориз'], 14.9, 'G', { lockName: true }),
  d('balkan', '41', ['Hacksteak', 'Schweine- & Rindfleisch, gefüllt mit Schafskäse, dazu Pommes frites und Djuwetschreis'], ['Minced steak', 'pork & beef, filled with sheep’s cheese, with fries and djuvec rice'], ['Плескавица', 'свинско и говедско месо, полнета со овчо сирење, со помфрит и ѓувеч ориз'], 15.9, 'G'),
  d('balkan', '42', ['Räuber-Röllchen', 'Schweinerücken mit Käse gefüllt und im Speckmantel, dazu Pommes frites und Djuwetschreis'], ['“Robber rolls”', 'pork loin filled with cheese and wrapped in bacon, with fries and djuvec rice'], ['Разбојнички ролати', 'свински карре полнет со кашкавал и завиткан во сланина, со помфрит и ѓувеч ориз'], 16.9, 'G,1', { image: 'seed:raeuber-roellchen' }),
  d('balkan', '43', ['„Olympia“ Grillteller', 'Rumpsteak, Schweinelende & Putensteak mit frischer Champignon-Speck-Rahmsoße, dazu Kroketten'], ['“Olympia” grill plate', 'rump steak, pork tenderloin & turkey steak with fresh mushroom, bacon and cream sauce and croquettes'], ['„Олимпија“ чинија од скара', 'рамстек, свинско филе и мисиркин стек со сос од свежи печурки, сланина и павлака и крокети'], 19.5, 'A,C,4'),
  d('balkan', '44', ['Rinderleber', 'mit gebratenen Zwiebeln, dazu Pommes frites und Djuwetschreis'], ['Beef liver', 'with fried onions, fries and djuvec rice'], ['Говедски црн дроб', 'со пржен кромид, помфрит и ѓувеч ориз'], 14.9),
  d('balkan', '45', ['Steak-Teller', 'Rumpsteak, Schweinerückensteak und Hacksteak mit gebratenen Zwiebeln und Kräuterbutter, dazu Pommes frites'], ['Steak plate', 'rump steak, pork loin steak and minced steak with fried onions and herb butter, with fries'], ['Чинија со стекови', 'рамстек, свински стек и плескавица со пржен кромид и путер со билки, со помфрит'], 18.5),
  d('balkan', '46', ['Balkanplatte (für 2 Personen)', 'Schweinespieße, Cevapcici, Räuber-Röllchen, Leber, Pommes frites, Djuwetschreis und 2 Beilagensalate'], ['Balkan platter (for 2)', 'pork skewers, ćevapčići, robber rolls, liver, fries, djuvec rice and 2 side salads'], ['Балканска плата (за 2 лица)', 'свински ражњичиња, ќебапчиња, ролати, црн дроб, помфрит, ѓувеч ориз и 2 салати'], 37),

  d('rumpsteaks', '50', ['Rumpsteak Kräuterbutter', 'mit Pommes frites'], ['Rump steak with herb butter', 'with fries'], ['Рамстек со путер со билки', 'со помфрит'], 23.9, 'G'),
  d('rumpsteaks', '51', ['Rumpsteak „Zwiebeln“', 'mit gebratenen Zwiebeln und Pommes frites'], ['Rump steak with onions', 'with fried onions and fries'], ['Рамстек со кромид', 'со пржен кромид и помфрит'], 23.9),
  d('rumpsteaks', '52', ['Rumpsteak „Madagaskar“', 'mit Pfefferrahmsoße, dazu Spätzle'], ['Rump steak “Madagascar”', 'with pepper cream sauce and spätzle'], ['Рамстек „Мадагаскар“', 'со сос од бибер и павлака и шпецле'], 23.9, 'C,4'),

  d('fisch', '60', ['Lachsfilet', 'mit Senf-Estragon-Soße, dazu Gemüsereis'], ['Salmon fillet', 'with mustard and tarragon sauce and vegetable rice'], ['Филе од лосос', 'со сос од сенф и естрагон и ориз со зеленчук'], 19.9, 'A,B,D,G'),
  d('fisch', '61', ['Garnelen-Spieße', 'mit Knoblauch-Olivenöl, dazu Gemüsereis'], ['Prawn skewers', 'with garlic olive oil and vegetable rice'], ['Ражњичиња од ракчиња', 'со маслиново масло со лук и ориз со зеленчук'], 18.9, 'G,B', { image: 'seed:garnelen-spiesse' }),

  d('pasta', '70', ['Käsespätzle', 'mit gebratenen Zwiebeln'], ['Cheese spätzle', 'with fried onions'], ['Шпецле со сирење', 'со пржен кромид'], 11.9, 'A,C,G', veg),
  d('pasta', '71', ['Schinkennudeln', 'mit Ei'], ['Ham noodles', 'with egg'], ['Тестенини со шунка', 'со јајце'], 12.5, 'A,C,G'),
  d('pasta', '72', ['Bandnudeln mit Garnelen', 'in Weißwein-Tomatensoße'], ['Tagliatelle with prawns', 'in white wine and tomato sauce'], ['Талјатели со ракчиња', 'во сос од бело вино и домати'], 17.9, 'A,G,L,B'),
  d('pasta', '73', ['Bandnudeln mit Putenstreifen', 'mit frischen Champignons in Sahnesoße'], ['Tagliatelle with turkey strips', 'with fresh mushrooms in cream sauce'], ['Талјатели со мисиркини ленти', 'со свежи печурки во сос од павлака'], 15.9, 'A,G'),

  d('vegetarisch', '80', ['Vegi-Teller', 'panierter Fetakäse, frisches Pfannengemüse, Rösti und Preiselbeeren'], ['Veggie plate', 'breaded feta, fresh pan-fried vegetables, rösti and cranberries'], ['Вегетаријанска чинија', 'похувано фета сирење, свеж зеленчук од тава, рошти и брусници'], 15.9, 'A,C,G', veg),
  d('vegetarisch', '81', ['„Falafel“ Teller (vegan)', 'frisches Pfannengemüse und Falafel, dazu Djuwetschreis'], ['Falafel plate (vegan)', 'fresh pan-fried vegetables and falafel with djuvec rice'], ['Фалафел чинија (веганска)', 'свеж зеленчук од тава и фалафел со ѓувеч ориз'], 14.9, 'A,C,G,H', { ...veg, image: 'seed:falafel-teller' }),

  d('senioren', '90', ['Senioren Schnitzel „Wiener Art“', 'vom Schwein, mit Pommes frites'], ['Senior Viennese-style schnitzel', 'pork, with fries'], ['Шницел на виенски начин (сениори)', 'свински, со помфрит'], 12.9, 'A,C'),
  d('senioren', '91', ['Senioren Schweinelende „Schwäbisch“', 'mit frischer Champignon-Rahmsoße, dazu Spätzle'], ['Senior Swabian pork tenderloin', 'with fresh mushroom cream sauce and spätzle'], ['Свинско филе „швапски“ (сениори)', 'со сос од свежи печурки и павлака и шпецле'], 15.9, 'A,G,C,4'),
  d('senioren', '92', ['2 Garnelen-Spieße „Senior“', 'mit Olivenöl und Knoblauch, dazu Gemüsereis'], ['2 prawn skewers “senior”', 'with olive oil and garlic and vegetable rice'], ['2 ражњичиња од ракчиња (сениори)', 'со маслиново масло и лук и ориз со зеленчук'], 16.5, 'B,G'),

  d('kinder', '95', ['Chicken Nuggets', 'mit Pommes frites und Salatgarnitur'], ['Chicken nuggets', 'with fries and a little salad'], ['Пилешки нагетси', 'со помфрит и малку салата'], 8.5, 'A,C'),
  d('kinder', '96', ['„Biene Maja“', 'kleines paniertes Schnitzel mit Pommes frites und Salatgarnitur'], ['“Maya the Bee”', 'small breaded schnitzel with fries and a little salad'], ['„Пчелката Маја“', 'мал похуван шницел со помфрит и малку салата'], 8.5, 'A,C'),
  d('kinder', '97', ['Spätzle', 'mit Bratensoße'], ['Spätzle', 'with gravy'], ['Шпецле', 'со сос од печено'], 4.9, '4,A,C'),

  d('dessert', '400', ['„Coupe Dänemark“', 'Vanilleeis mit heißer Schokoladensoße und Sahne'], ['Coupe Denmark', 'vanilla ice cream with hot chocolate sauce and cream'], ['Купе Данска', 'сладолед од ванила со топол чоколаден сос и шлаг'], 5.5, '1,11,C,G', veg),
  d('dessert', '401', ['Vanilleeis', 'mit heißen Himbeeren und Sahne'], ['Vanilla ice cream', 'with hot raspberries and cream'], ['Сладолед од ванила', 'со топли малини и шлаг'], 5.9, '1,11,C,G', veg),
  d('dessert', '402', ['Gemischtes Eis', 'Schokolade, Vanille, Erdbeere mit Sahne'], ['Mixed ice cream', 'chocolate, vanilla, strawberry with cream'], ['Мешан сладолед', 'чоколадо, ванила, јагода со шлаг'], 4.5, 'G,1,11,C', veg),
  d('dessert', '403', ['Apfelstrudel', 'mit Vanilleeis und Sahne'], ['Apple strudel', 'with vanilla ice cream and cream'], ['Штрудла со јаболка', 'со сладолед од ванила и шлаг'], 6.9, 'A,C,G,1,11', veg),
  d('dessert', '404', ['Hausgemachtes Schokotörtchen', 'an heißen Himbeeren, Vanilleeis und Sahne'], ['Homemade chocolate cake', 'with hot raspberries, vanilla ice cream and cream'], ['Домашно чоколадно колаче', 'со топли малини, сладолед од ванила и шлаг'], 6.9, 'A,C,G,1,11', veg),

  d('beilagen', '500', ['Pommes frites'], ['Fries'], ['Помфрит'], 3.9, '', veg),
  d('beilagen', '501', ['Kroketten'], ['Croquettes'], ['Крокети'], 3.9, 'A,I', veg),
  d('beilagen', '502', ['Spätzle'], ['Spätzle'], ['Шпецле'], 3.9, 'A,I', veg),
  d('beilagen', '503', ['Djuwetschreis'], ['Djuvec rice'], ['Ѓувеч ориз'], 3.9, 'G', veg),

  d('sossen', '510', ['Bratensoße'], ['Gravy'], ['Сос од печено'], 1.9, 'A'),
  d('sossen', '511', ['Champignon-Rahmsoße'], ['Mushroom cream sauce'], ['Сос од печурки и павлака'], 2.5, 'A,G'),
  d('sossen', '512', ['Pfefferrahmsoße'], ['Pepper cream sauce'], ['Сос од бибер и павлака'], 2.5, 'A,G'),

  d('heisse-getraenke', '100', ['Tasse Kaffee'], ['Cup of coffee'], ['Шолја кафе'], 2.5, '9'),
  x('heisse-getraenke', '101', 'Espresso', '', 2.5, '9'),
  d('heisse-getraenke', '102', ['Milchkaffee'], ['Café au lait'], ['Кафе со млеко'], 3.5, '9,G'),
  x('heisse-getraenke', '103', 'Cappuccino', '', 3.0, '9,G'),
  x('heisse-getraenke', '104', 'Latte Macchiato', '', 3.5, '9,G'),
  x('heisse-getraenke', '105', 'Espresso Macchiato', '', 2.7, '9,G'),
  d('heisse-getraenke', '106', ['Doppelter Espresso'], ['Double espresso'], ['Дупло еспресо'], 4.5, '9'),
  d('heisse-getraenke', '107', ['Heiße Schokolade'], ['Hot chocolate'], ['Топло чоколадо'], 3.0, '9,G'),
  d('heisse-getraenke', '108', ['Glas Tee'], ['Glass of tea'], ['Чаша чај'], 3.0),

  x('alkoholfrei', '110', 'Mineralwasser Classic oder Naturell', '0,75 l', 5.2),
  x('alkoholfrei', '111', 'Mineralwasser Classic oder Naturell', '0,25 l', 2.6),
  x('alkoholfrei', '112', 'Coca-Cola', '0,2 l', 2.6, '1,3,7,9'),
  x('alkoholfrei', '113', 'Coca-Cola', '0,4 l', 3.9, '1,3,7,9'),
  x('alkoholfrei', '114', 'Fanta', '0,2 l', 2.6, '1,3'),
  x('alkoholfrei', '115', 'Fanta', '0,4 l', 3.9, '1,3'),
  x('alkoholfrei', '116', 'Sprite', '0,2 l', 2.6, '3'),
  x('alkoholfrei', '117', 'Sprite', '0,4 l', 3.9, '3'),
  x('alkoholfrei', '117a', 'Bitter Lemon', '0,2 l', 2.6, '3,10'),
  x('alkoholfrei', '118', 'Bitter Lemon', '0,4 l', 3.9, '3,10'),
  x('alkoholfrei', '119', 'Eistee Pfirsich', '0,2 l', 2.6, '3,9'),
  x('alkoholfrei', '120', 'Eistee Pfirsich', '0,4 l', 3.9, '3,9'),
  x('alkoholfrei', '121', 'Spezi', '0,2 l', 2.6, '1,3,9'),
  x('alkoholfrei', '122', 'Spezi', '0,4 l', 3.9, '1,3,9'),

  ...[
    ['130', 'Apfelsaft', ''],
    ['131', 'Orangensaft', ''],
    ['132', 'Johannisbeernektar', '3'],
    ['133', 'Grapefruitsaft', '3'],
    ['134', 'Saftschorle', '3'],
  ].flatMap(([n, name, a]) => [x('saefte', n, name, '0,2 l', 2.8, a), x('saefte', `${n}`, name, '0,4 l', 3.9, a)]),

  x('fassbier', '140', 'Fürstenberg Pils', '0,3 l', 3.2, 'A'),
  x('fassbier', '141', 'Fürstenberg Pils', '0,4 l', 3.9, 'A'),
  x('fassbier', '142', 'Paulaner Hefeweizen Hell', '0,3 l', 3.4, 'A'),
  x('fassbier', '143', 'Paulaner Hefeweizen Hell', '0,5 l', 4.5, 'A'),
  x('fassbier', '144', 'Chiemseer Helles', '0,3 l', 3.2, 'A'),
  x('fassbier', '145', 'Chiemseer Helles', '0,5 l', 4.5, 'A'),
  x('fassbier', '146', 'Radler', '0,3 l', 3.2, 'A,11'),
  x('fassbier', '147', 'Radler', '0,4 l', 3.9, 'A,11'),

  x('flaschenbier', '150', 'Paulaner Kristallweizen', '0,5 l', 4.3, 'A'),
  x('flaschenbier', '151', 'Paulaner Hefeweizen alkoholfrei', '0,5 l', 4.3, 'A'),
  x('flaschenbier', '152', 'Fürstenberg Pils alkoholfrei 0,0 %', '0,33 l', 3.2, 'A'),

  x('spirituosen', '160', 'Williams Birne', '2 cl', 2.5),
  x('spirituosen', '161', 'Slivovitz (Pflaumenschnaps)', '2 cl', 2.5),
  x('spirituosen', '162', 'Lozova (Traubenschnaps)', '2 cl', 2.5),
  x('spirituosen', '163', 'Malteser', '2 cl', 2.5),
  x('spirituosen', '164', 'Ouzo', '2 cl', 2.5),
  x('spirituosen', '165', 'Wodka', '2 cl', 2.5),
  x('spirituosen', '166', 'Obstler', '2 cl', 2.5),

  x('likoere', '170', 'Jägermeister', '2 cl', 2.5),
  x('likoere', '171', 'Ramazzotti', '4 cl', 3.9),
  x('likoere', '172', 'Baileys', '2 cl', 2.5, '1,3,G,L'),
  x('likoere', '173', 'Kruskovac', '2 cl', 2.5, 'L,1,3'),
  x('likoere', '174', 'Julischka', '2 cl', 2.5, 'L,1,3'),

  x('whisky', '180', 'Jack Daniel’s', '2 cl', 3.5),
  x('whisky', '181', 'Ballantine’s', '2 cl', 3.5),
  x('whisky', '182', 'Bacardi', '2 cl', 3.5),
  x('whisky', '183', 'Asbach', '2 cl', 3.5),
  x('whisky', '184', 'Longdrinks', '2 cl', 4.9, '1,3,7,9'),

  x('aperitifs', '190', 'Aperol Spritz, Lillet', '0,25 l', 6.8, '1,10,13,L'),
  x('aperitifs', '191', 'Martini Bianco', '5 cl', 3.9, 'L'),
  x('aperitifs', '192', 'Campari Orange', '20 cl', 6.8, '1'),
  x('aperitifs', '193', 'Sekt Orange', '10 cl', 3.9, 'L'),

  x('sekt', '200', 'Sekt Hausmarke', '0,75 l', 24, 'L', ['0,75 l Flasche', '0.75 l bottle', 'шише 0,75 l']),
  x('sekt', '201', 'Glas Sekt', '10 cl', 3.9, 'L'),

  x('weisswein', '210', 'Riesling trocken', '', 4.5, 'L', ['0,2 l · Qualitätswein Pfalz', '0.2 l · quality wine, Palatinate', '0,2 l · квалитетно вино, Пфалц']),
  x('weisswein', '211', 'Graševina trocken', '', 4.5, 'L', ['0,2 l · Qualitätswein Kroatien', '0.2 l · quality wine, Croatia', '0,2 l · квалитетно вино, Хрватска']),
  x('weisswein', '212', 'Boscholino trocken', '', 4.9, 'L', ['0,2 l · würzig, harmonisch, weiche Säure, Weingut Bosch', '0.2 l · spicy, harmonious, soft acidity, Bosch winery', '0,2 l · зачинско, хармонично, мека киселост, винарија Bosch']),
  x('weisswein', '213', 'Weißweinschorle (Riesling)', '', 3.7, 'L', ['0,2 l · süß oder sauer', '0.2 l · sweet or sour', '0,2 l · слатка или кисела']),
  x('weisswein', '214', 'Weißweinschorle (Riesling)', '', 5.7, 'L', ['0,5 l · süß oder sauer', '0.5 l · sweet or sour', '0,5 l · слатка или кисела']),
  x('weisswein', '215', 'Bosch Wein', '1,0 l', 23.5, 'L', ['1,0 l Flasche', '1.0 l bottle', 'шише 1,0 l']),

  x('rosewein', '220', 'Rosé', '', 4.9, 'L', ['0,2 l · leichter Sommerwein, Aromen von frischen Erdbeeren, angenehme Restsüße, Weingut Bosch', '0.2 l · light summer wine, fresh strawberry notes, pleasant sweetness, Bosch winery', '0,2 l · лесно летно вино, арома на свежи јагоди, пријатна слаткост, винарија Bosch']),
  x('rosewein', '221', 'Portugieser Rosé (trocken oder mild)', '0,2 l', 4.5, 'L'),
  x('rosewein', '222', 'Roséweinschorle (Portugieser Rosé)', '0,2 l', 3.7, 'L'),
  x('rosewein', '222', 'Roséweinschorle (Portugieser Rosé)', '0,5 l', 5.7, 'L'),

  x('rotwein', '230', 'Bosch Ole trocken', '', 4.9, 'L', ['0,2 l · fruchtig, weich, leichte Restsüße, Aroma von Sauerkirschen, Weingut Bosch', '0.2 l · fruity, soft, light sweetness, sour cherry notes, Bosch winery', '0,2 l · овошно, меко, лесна слаткост, арома на вишни, винарија Bosch']),
  x('rotwein', '231', 'Plavac trocken', '', 4.5, 'L', ['0,2 l · Qualitätswein Kroatien', '0.2 l · quality wine, Croatia', '0,2 l · квалитетно вино, Хрватска']),
  x('rotwein', '232', 'Kadarka lieblich', '', 4.5, 'L', ['0,2 l · Qualitätswein Mazedonien', '0.2 l · quality wine, North Macedonia', '0,2 l · квалитетно вино, Македонија']),
  x('rotwein', '233', 'Dornfelder trocken', '', 4.5, 'L', ['0,2 l · Qualitätswein Pfalz', '0.2 l · quality wine, Palatinate', '0,2 l · квалитетно вино, Пфалц']),
  x('rotwein', '234', 'Dornfelder halbtrocken', '', 4.5, 'L', ['0,2 l · Qualitätswein Pfalz', '0.2 l · quality wine, Palatinate', '0,2 l · квалитетно вино, Пфалц']),
  x('rotwein', '235', 'Spätburgunder', '', 4.5, 'L', ['0,2 l · Qualitätswein Pfalz', '0.2 l · quality wine, Palatinate', '0,2 l · квалитетно вино, Пфалц']),
  x('rotwein', '236', 'Rotweinschorle', '0,2 l', 3.7, 'L'),
  x('rotwein', '236', 'Rotweinschorle', '0,5 l', 5.7, 'L'),
];
