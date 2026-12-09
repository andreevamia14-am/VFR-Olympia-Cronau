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
  menuPdf: 'seed:speisekarte-2026-12.pdf',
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
      image: 'seed:balkanplatte',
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
      // Home "Willkommen": first and third image are shown (hall set for a party, dining room)
      cardImages: ['seed:saal-festtafel', 'seed:schnitzel-wiener', 'seed:gastraum-mittag'],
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
      image: 'seed:saal-gruen',
      visible: true,
    },
    reserve: { image: 'seed:gastraum-mittag' },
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
  ['saal-festtafel', 'rooms', 'Festtafel im Nebenzimmer'],
  ['balkanplatte', 'food', 'Balkanplatte für 2 Personen'],
  ['buffet-antipasti', 'parties', 'Antipasti-Buffet'],
  ['hochzeit-deko', 'rooms', 'Hochzeitsdekoration'],
  ['garnelen-spiesse-2', 'food', 'Garnelen-Spieße'],
  ['spiesse-caprese', 'parties', 'Caprese-Spieße'],
  ['gastraum-mittag', 'rooms', 'Unser Gastraum'],
  ['steak-teller', 'food', 'Steak-Teller'],
  ['buffet-feier', 'parties', 'Buffet für Ihre Feier'],
  ['saal-gruen', 'rooms', 'Saal für Gesellschaften'],
  ['schnitzel-wiener', 'food', 'Schnitzel „Wiener Art“'],
  ['grillgemuese-platte', 'parties', 'Grillgemüse-Platte'],
  ['geburtstag-deko', 'rooms', 'Gedeckt zum Geburtstag'],
  ['feta-salatteller', 'food', 'Feta Salatteller'],
  ['buffet-warm', 'parties', 'Warmes Buffet'],
  ['saal-u-tafel', 'rooms', 'Tafel in U-Form'],
  ['cevapcici-teller', 'food', 'Cevapcici'],
  ['platte-baguette', 'parties', 'Belegte Baguettes'],
  ['deko-tisch', 'rooms', 'Tischdekoration'],
  ['garnelen-salat', 'food', 'Garnelen-Salat'],
  ['kuchen-buffet', 'parties', 'Kuchen-Buffet'],
  ['festtafel-gruen', 'rooms', 'Festlich gedeckt'],
  ['feuerteller', 'food', 'Feuerteller'],
  ['buffet-roellchen', 'parties', 'Räuber-Röllchen vom Buffet'],
  ['saal-weiss', 'rooms', 'Nebenzimmer'],
  ['champignons-ueberbacken', 'food', 'Gegrillte Champignons'],
  ['fingerfood-spiesse', 'parties', 'Fingerfood'],
  ['tisch-blumen', 'rooms', 'Blumen auf der Festtafel'],
  ['grillteller', 'food', 'Vom Grill'],
  ['platte-gemuese', 'parties', 'Gemüseplatten'],
  ['balkanplatte-3', 'food', 'Grillplatte'],
  ['buffet-braten', 'parties', 'Braten am Buffet'],
  ['dessert-crepe', 'food', 'Dessert'],
  ['vorspeisen-teller', 'parties', 'Vorspeisenteller'],
  ['gulasch-spaetzle', 'food', 'Aus unserer Küche'],
  ['kuchen-blech', 'parties', 'Hausgemachter Kuchen'],
  ['vegi-teller', 'food', 'Vegi-Teller'],
  ['buffet-tafel', 'parties', 'Buffet'],
  ['raeuber-roellchen', 'food', 'Räuber-Röllchen'],
  ['platte-peperoni', 'parties', 'Gegrillte Peperoni'],
  ['spargel-schnitzel', 'food', 'Spargel mit Schnitzel'],
  ['salat-buffet', 'parties', 'Salat vom Buffet'],
  ['steak-salat', 'food', 'Steak auf Salat'],
  ['buffet-hacksteak', 'parties', 'Hacksteaks vom Buffet'],
  ['putenspiess-reis', 'food', 'Putenspieß mit Reis'],
  ['kuchen-baiser', 'parties', 'Baiser-Kuchen'],
  ['schweinelende-reis', 'food', 'Schweinelende'],
  ['buffet-gemuese', 'parties', 'Gemüse vom Buffet'],
  ['gastraum-bar', 'rooms', 'Die Theke'],
  ['buffet-gratin', 'parties', 'Gratin vom Buffet'],
  ['fitness-salat', 'food', '„Fitness“ Salatteller'],
  ['italia-salat', 'food', '„Italia“ Salatteller'],
  ['falafel-teller', 'food', '„Falafel“ Teller'],
];

// Photos for dishes on the menu, by menu number (newer photos from the restaurant, December 2026).
export const DISH_IMAGES = {
  12: 'feuerteller',
  14: 'champignons-ueberbacken',
  24: 'feta-salatteller',
  25: 'garnelen-salat',
  30: 'schnitzel-wiener',
  40: 'cevapcici-teller',
  45: 'steak-teller',
  46: 'balkanplatte',
  61: 'garnelen-spiesse-2',
  80: 'vegi-teller',
};

const INCL_SALAD = t('inkl. gemischtem Salat', 'served with a mixed salad', 'со мешана салата');
// Categories where many dishes come as Seniorenportion or normal portion.
const INCL_SALAD_PORTION = t('inkl. gemischtem Salat · Seniorenportion oder normale Portion', 'served with a mixed salad · senior or regular portion', 'со мешана салата · сениорска или нормална порција');
const NONE = t('', '', '');
const cat = (slug, name, description = NONE, extra = {}) => ({ slug, name, description, ...extra });
const drinks = { orderable: false };

export const categories = [
  cat('suppe', t('Suppe', 'Soup', 'Супа')),
  cat('vorspeisen', t('Vorspeisen', 'Starters', 'Предјадења')),
  cat('salate', t('Salate', 'Salads', 'Салати')),
  cat('international', t('Internationale Gerichte', 'International dishes', 'Интернационални јадења'), INCL_SALAD_PORTION),
  cat('balkan', t('Grill- & Balkanspezialitäten', 'Grill & Balkan specialities', 'Скара и балкански специјалитети'), INCL_SALAD_PORTION),
  cat('rumpsteaks', t('Rumpsteaks', 'Rump steaks', 'Рамстекови'), INCL_SALAD),
  cat('fisch', t('Fisch-Spezialitäten', 'Fish specialities', 'Риба'), INCL_SALAD_PORTION),
  cat('pasta', t('Pasta Pasta', 'Pasta', 'Тестенини'), INCL_SALAD),
  cat('vegetarisch', t('Vegetarisch', 'Vegetarian', 'Вегетаријанско'), INCL_SALAD),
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
  d('suppe', '01', ['Tagessuppe', 'fragen Sie unser Service-Team'], ['Soup of the day', 'ask our team'], ['Супа на денот', 'прашајте го нашиот персонал'], 4.9),

  d('vorspeisen', '11', ['Gegrillte Peperoni', 'mit Knoblauch, Olivenöl und Brot'], ['Grilled peppers', 'with garlic, olive oil and bread'], ['Печени феферони', 'со лук, маслиново масло и леб'], 6.9, 'A', veg),
  d('vorspeisen', '12', ['Feuerteller', 'gebratene Peperoni und Champignons, geriebener Schafskäse, Knoblauch-Olivenöl und Brot'], ['Fire plate', 'fried peppers and mushrooms, grated sheep’s cheese, garlic olive oil and bread'], ['Огнена чинија', 'пржени феферони и печурки, рендано овчо сирење, маслиново масло со лук и леб'], 9.5, 'A,G', veg),
  d('vorspeisen', '13', ['Panierte Auberginen', 'mit Tzaziki und Brot'], ['Breaded aubergine', 'with tzatziki and bread'], ['Похувани модри патлиџани', 'со џаџики и леб'], 10.5, 'A,G,E', veg),
  d('vorspeisen', '14', ['Gegrillte Champignons', 'gefüllt mit Tomaten und Knoblauch-Olivenöl, überbacken mit Käsecreme, dazu Brot'], ['Grilled mushrooms', 'stuffed with tomatoes and garlic olive oil, baked with cheese cream, with bread'], ['Печурки на скара', 'полнети со домати и маслиново масло со лук, запечени со крем од сирење, со леб'], 9.5, 'A,H,G', { ...veg, image: 'seed:gefuellte-champignons' }),
  d('vorspeisen', '15', ['Gegrillter Schafskäse', 'mit Zwiebeln, Knoblauch, Tomaten und Peperoni, dazu Brot'], ['Grilled sheep’s cheese', 'with onions, garlic, tomatoes and peppers, with bread'], ['Печено овчо сирење', 'со кромид, лук, домати и феферони, со леб'], 10.5, 'A,G', veg),
  d('vorspeisen', '16', ['Knoblauchbrot'], ['Garlic bread'], ['Леб со лук'], 5.5, 'A', veg),

  d('salate', '20', ['Gemischter Beilagensalat', 'gemischter Salat und Rohkostsalat'], ['Side salad', 'mixed leaves and raw vegetable salad'], ['Мешана салата (прилог)', 'мешана салата и свеж зеленчук'], 4.2, 'G,C', veg),
  d('salate', '21', ['Großer gemischter Salat', 'gemischter Salat und Rohkostsalat'], ['Large mixed salad', 'mixed leaves and raw vegetable salad'], ['Голема мешана салата', 'мешана салата и свеж зеленчук'], 9.9, 'G,C', veg),
  d('salate', '22', ['„Italia“ Salatteller', 'gemischter Salat und Rohkostsalat mit Schinken und Käsestreifen, dazu Brot'], ['“Italia” salad', 'mixed salad with ham and cheese strips, with bread'], ['„Италија“ салата', 'мешана салата со шунка и ленти од кашкавал, со леб'], 12.9, '2,A,G,C', { image: 'seed:italia-salat' }),
  d('salate', '23', ['„Fitness“ Salatteller', 'gemischter Salat und Rohkostsalat mit Putenstreifen und frischen Champignons'], ['“Fitness” salad', 'mixed salad with turkey strips and fresh mushrooms'], ['„Фитнес“ салата', 'мешана салата со мисиркини ленти и свежи печурки'], 14.9, 'G,C', { image: 'seed:fitness-salat' }),
  d('salate', '24', ['Feta Salatteller', 'gemischter Salat und Rohkostsalat mit paniertem Fetakäse und Preiselbeeren'], ['Feta salad', 'mixed salad with breaded feta and cranberries'], ['Салата со фета', 'мешана салата со похувано фета сирење и брусници'], 14.9, 'G,C', veg),
  d('salate', '25', ['Garnelen-Salat', 'gemischter Salat und Rohkostsalat mit Knoblauch-Olivenöl-Vinaigrette, dazu Brot'], ['Prawn salad', 'mixed salad with garlic and olive oil vinaigrette, with bread'], ['Салата со ракчиња', 'мешана салата со винегрет од маслиново масло и лук, со леб'], 16.9, 'G,B'),

  d('international', '30', ['Schnitzel „Wiener Art“', 'paniertes Schweineschnitzel, dazu Pommes frites'], ['Viennese-style schnitzel', 'breaded pork escalope with fries'], ['Шницел на виенски начин', 'похуван свински шницел со помфрит'], 15.5, 'A,C', { seniorPrice: 13.5 }),
  d('international', '31', ['Schnitzel „Jäger Art“', 'paniertes Schweineschnitzel mit frischer Champignon-Rahmsoße und Pommes frites'], ['Hunter’s schnitzel', 'breaded pork escalope with fresh mushroom cream sauce and fries'], ['Ловечки шницел', 'похуван свински шницел со сос од свежи печурки и павлака и помфрит'], 16.9, 'A,C,G,4', { seniorPrice: 14.9 }),
  d('international', '32', ['„Zwiebel“ Schnitzel', 'paniertes Schweineschnitzel mit Zwiebelsoße, dazu Pommes frites'], ['Onion schnitzel', 'breaded pork escalope with onion sauce and fries'], ['Шницел со кромид', 'похуван свински шницел со сос од кромид и помфрит'], 16.9, 'A,C,4', { seniorPrice: 14.9 }),
  d('international', '39', ['Pfeffer-Schnitzel', 'paniertes Schweineschnitzel mit Pfefferrahmsoße, dazu Pommes frites'], ['Pepper schnitzel', 'breaded pork escalope with pepper cream sauce and fries'], ['Шницел со бибер', 'похуван свински шницел со сос од бибер и павлака и помфрит'], 16.9, 'A,C', { seniorPrice: 14.9 }),
  d('international', '33', ['Putenschnitzel', 'paniert, dazu Pommes frites'], ['Turkey schnitzel', 'breaded, with fries'], ['Мисиркин шницел', 'похуван, со помфрит'], 17.5, 'A,C', { seniorPrice: 15.5 }),
  d('international', '34', ['Putensteak vom Grill', 'mit Champignon-Speck-Rahmsoße und Kroketten'], ['Grilled turkey steak', 'with mushroom, bacon and cream sauce and croquettes'], ['Мисиркин стек на скара', 'со сос од печурки, сланина и павлака и крокети'], 18.5, 'A,C,G,4', { seniorPrice: 16.5 }),
  d('international', '35', ['Cordon Bleu (vom Schwein)', 'gefüllt mit zweierlei Schinken und Käse, dazu Kroketten'], ['Cordon bleu (pork)', 'filled with two kinds of ham and cheese, with croquettes'], ['Кордон бло (свинско)', 'полнето со два вида шунка и кашкавал, со крокети'], 18.5, '2,A,C,G', { image: 'seed:schnitzel' }),
  d('international', '36', ['Schweinelende „Schwäbisch“', 'mit Champignon-Speck-Rahmsoße, dazu Spätzle'], ['Swabian pork tenderloin', 'with mushroom, bacon and cream sauce and spätzle'], ['Свинско филе „швапски“', 'со сос од печурки, сланина и павлака и шпецле'], 18.9, 'A,C,G,4', { seniorPrice: 16.9, image: 'seed:schweinelende-spaetzle' }),
  d('international', '37', ['Schweinelende „Herren Art“', 'mit Käse überbacken und Pfefferrahmsoße, dazu Kroketten'], ['Pork tenderloin “gentleman’s style”', 'baked with cheese, with pepper cream sauce and croquettes'], ['Свинско филе „господски“', 'запечено со кашкавал, со сос од бибер и павлака и крокети'], 18.9, 'A,C,G,4'),
  d('international', '38', ['Schweinelende-Spieße', 'mit Schafskäse überbacken, dazu Pommes frites'], ['Pork tenderloin skewers', 'baked with sheep’s cheese, with fries'], ['Ражњичиња од свинско филе', 'запечени со овчо сирење, со помфрит'], 18.9, 'A,C,G,4'),

  d('balkan', '40', ['Cevapcici', 'Schweine- & Rindfleisch, mit Pommes frites und Djuwetschreis'], ['Ćevapčići', 'pork & beef, with fries and djuvec rice'], ['Ќебапчиња', 'свинско и говедско месо, со помфрит и ѓувеч ориз'], 15.9, 'G', { lockName: true, seniorPrice: 13.9 }),
  d('balkan', '41', ['Hacksteak', 'Schweine- & Rindfleisch, gefüllt mit Schafskäse, dazu Pommes frites und Djuwetschreis'], ['Minced steak', 'pork & beef, filled with sheep’s cheese, with fries and djuvec rice'], ['Плескавица', 'свинско и говедско месо, полнета со овчо сирење, со помфрит и ѓувеч ориз'], 16.9, 'G', { seniorPrice: 14.9 }),
  d('balkan', '42', ['Räuber-Röllchen', 'Schweinerücken mit Käse gefüllt und im Speckmantel, dazu Pommes frites und Djuwetschreis'], ['“Robber rolls”', 'pork loin filled with cheese and wrapped in bacon, with fries and djuvec rice'], ['Разбојнички ролати', 'свински карре полнет со кашкавал и завиткан во сланина, со помфрит и ѓувеч ориз'], 17.9, 'G,1', { seniorPrice: 15.9, image: 'seed:raeuber-roellchen' }),
  d('balkan', '43', ['„Olympia“ Grillteller', 'Rumpsteak, Schweinelende & Putensteak mit frischer Champignon-Speck-Rahmsoße, dazu Kroketten'], ['“Olympia” grill plate', 'rump steak, pork tenderloin & turkey steak with fresh mushroom, bacon and cream sauce and croquettes'], ['„Олимпија“ чинија од скара', 'рамстек, свинско филе и мисиркин стек со сос од свежи печурки, сланина и павлака и крокети'], 20.5, 'A,C,4'),
  d('balkan', '44', ['Rinderleber', 'mit gebratenen Zwiebeln, dazu Pommes frites und Djuwetschreis'], ['Beef liver', 'with fried onions, fries and djuvec rice'], ['Говедски црн дроб', 'со пржен кромид, помфрит и ѓувеч ориз'], 15.9, 'G', { seniorPrice: 13.9 }),
  d('balkan', '45', ['Steak-Teller', 'Rumpsteak, Schweinerückensteak und Hacksteak mit gebratenen Zwiebeln und Kräuterbutter, dazu Pommes frites'], ['Steak plate', 'rump steak, pork loin steak and minced steak with fried onions and herb butter, with fries'], ['Чинија со стекови', 'рамстек, свински стек и плескавица со пржен кромид и путер со билки, со помфрит'], 19.5, 'G'),
  d('balkan', '46', ['Balkanplatte (für 2 Personen)', 'Schweinespieße, Cevapcici, Räuber-Röllchen, Leber, Pommes frites, Djuwetschreis und 2 Beilagensalate'], ['Balkan platter (for 2)', 'pork skewers, ćevapčići, robber rolls, liver, fries, djuvec rice and 2 side salads'], ['Балканска плата (за 2 лица)', 'свински ражњичиња, ќебапчиња, ролати, црн дроб, помфрит, ѓувеч ориз и 2 салати'], 38, 'G'),

  d('rumpsteaks', '50', ['Rumpsteak Kräuterbutter', 'mit Pommes frites'], ['Rump steak with herb butter', 'with fries'], ['Рамстек со путер со билки', 'со помфрит'], 25.9, 'G'),
  d('rumpsteaks', '51', ['Rumpsteak „Zwiebeln“', 'mit gebratenen Zwiebeln und Pommes frites'], ['Rump steak with onions', 'with fried onions and fries'], ['Рамстек со кромид', 'со пржен кромид и помфрит'], 25.9, 'C,4'),
  d('rumpsteaks', '52', ['Rumpsteak „Madagaskar“', 'mit Pfefferrahmsoße, dazu Spätzle'], ['Rump steak “Madagascar”', 'with pepper cream sauce and spätzle'], ['Рамстек „Мадагаскар“', 'со сос од бибер и павлака и шпецле'], 25.9, 'C,4'),

  d('fisch', '60', ['Lachsfilet', 'mit Senf-Estragon-Soße, dazu Gemüsereis'], ['Salmon fillet', 'with mustard and tarragon sauce and vegetable rice'], ['Филе од лосос', 'со сос од сенф и естрагон и ориз со зеленчук'], 20.5, 'A,B,D,G', { seniorPrice: 18.5, seniorNote: '125 g', normalNote: '250 g' }),
  d('fisch', '61', ['Garnelen-Spieße', 'mit Knoblauch-Olivenöl, dazu Gemüsereis'], ['Prawn skewers', 'with garlic olive oil and vegetable rice'], ['Ражњичиња од ракчиња', 'со маслиново масло со лук и ориз со зеленчук'], 19.5, 'G,B', { seniorPrice: 17.5, seniorNote: '2 Stück', normalNote: '3 Stück', image: 'seed:garnelen-spiesse' }),

  d('pasta', '70', ['Käsespätzle', 'mit gebratenen Zwiebeln'], ['Cheese spätzle', 'with fried onions'], ['Шпецле со сирење', 'со пржен кромид'], 13.5, 'A,C,G', veg),
  d('pasta', '72', ['Bandnudeln mit Garnelen', 'in Weißwein-Tomatensoße'], ['Tagliatelle with prawns', 'in white wine and tomato sauce'], ['Талјатели со ракчиња', 'во сос од бело вино и домати'], 18.5, 'A,G,L,B'),
  d('pasta', '73', ['Bandnudeln mit Putenstreifen', 'mit frischen Champignons in Sahnesoße'], ['Tagliatelle with turkey strips', 'with fresh mushrooms in cream sauce'], ['Талјатели со мисиркини ленти', 'со свежи печурки во сос од павлака'], 16.9, 'A,G'),

  d('vegetarisch', '80', ['Vegi-Teller', 'panierter Fetakäse, frisches Pfannengemüse, Rösti und Preiselbeeren'], ['Veggie plate', 'breaded feta, fresh pan-fried vegetables, rösti and cranberries'], ['Вегетаријанска чинија', 'похувано фета сирење, свеж зеленчук од тава, рошти и брусници'], 16.9, 'A,C,G', veg),
  d('vegetarisch', '81', ['„Falafel“ Teller (vegan)', 'frisches Pfannengemüse und Falafel, dazu Djuwetschreis und Guacamole-Dip'], ['Falafel plate (vegan)', 'fresh pan-fried vegetables and falafel with djuvec rice and guacamole dip'], ['Фалафел чинија (веганска)', 'свеж зеленчук од тава и фалафел со ѓувеч ориз и гвакамоле'], 16.5, 'A,C,G,H', { ...veg, image: 'seed:falafel-teller' }),

  d('kinder', '95', ['Chicken Nuggets', 'mit Pommes frites und Salatgarnitur'], ['Chicken nuggets', 'with fries and a little salad'], ['Пилешки нагетси', 'со помфрит и малку салата'], 9.5, 'A,C'),
  d('kinder', '96', ['„Biene Maja“', 'kleines paniertes Schnitzel mit Pommes frites und Salatgarnitur'], ['“Maya the Bee”', 'small breaded schnitzel with fries and a little salad'], ['„Пчелката Маја“', 'мал похуван шницел со помфрит и малку салата'], 9.5, 'A,C'),
  d('kinder', '97', ['Spätzle', 'mit Bratensoße'], ['Spätzle', 'with gravy'], ['Шпецле', 'со сос од печено'], 5.9, '4,A,C'),

  d('dessert', '400', ['„Coupe Dänemark“', 'Vanilleeis mit heißer Schokoladensoße und Sahne'], ['Coupe Denmark', 'vanilla ice cream with hot chocolate sauce and cream'], ['Купе Данска', 'сладолед од ванила со топол чоколаден сос и шлаг'], 6.5, '1,11,C,G', veg),
  d('dessert', '401', ['Vanilleeis', 'mit heißen Waldbeeren und Sahne'], ['Vanilla ice cream', 'with hot forest berries and cream'], ['Сладолед од ванила', 'со топли шумски плодови и шлаг'], 6.9, '1,11,C,G', veg),
  d('dessert', '402', ['Gemischtes Eis', 'Schokolade, Vanille, Erdbeere mit Sahne'], ['Mixed ice cream', 'chocolate, vanilla, strawberry with cream'], ['Мешан сладолед', 'чоколадо, ванила, јагода со шлаг'], 5.5, '1,11,C,G', veg),
  d('dessert', '403', ['Apfelstrudel', 'mit Vanilleeis und Sahne'], ['Apple strudel', 'with vanilla ice cream and cream'], ['Штрудла со јаболка', 'со сладолед од ванила и шлаг'], 7.5, 'A,C,G,1,11', veg),
  d('dessert', '404', ['Hausgemachtes Schokotörtchen', 'an heißen Waldbeeren, Vanilleeis und Sahne'], ['Homemade chocolate cake', 'with hot forest berries, vanilla ice cream and cream'], ['Домашно чоколадно колаче', 'со топли шумски плодови, сладолед од ванила и шлаг'], 7.5, 'A,C,G,1,11', veg),
  d('dessert', '405', ['Ice Caffee', 'mit Vanilleeis und Sahne'], ['Iced coffee', 'with vanilla ice cream and cream'], ['Ледено кафе', 'со сладолед од ванила и шлаг'], 4.8, 'A,C,G', veg),

  d('beilagen', '500', ['Pommes frites'], ['Fries'], ['Помфрит'], 4.2, '', veg),
  d('beilagen', '501', ['Kroketten'], ['Croquettes'], ['Крокети'], 4.2, 'A,I', veg),
  d('beilagen', '502', ['Spätzle'], ['Spätzle'], ['Шпецле'], 4.2, 'A,I', veg),
  d('beilagen', '503', ['Djuwetschreis'], ['Djuvec rice'], ['Ѓувеч ориз'], 4.2, 'G', veg),
  d('beilagen', '504', ['Portion Gemüse'], ['Vegetables'], ['Порција зеленчук'], 5.5, '', veg),

  d('sossen', '510', ['Bratensoße'], ['Gravy'], ['Сос од печено'], 1.9, 'A'),
  d('sossen', '511', ['Champignon-Rahmsoße'], ['Mushroom cream sauce'], ['Сос од печурки и павлака'], 2.5, 'A,G'),
  d('sossen', '512', ['Pfefferrahmsoße'], ['Pepper cream sauce'], ['Сос од бибер и павлака'], 2.5, 'A,G'),

  d('heisse-getraenke', '100', ['Tasse Kaffee'], ['Cup of coffee'], ['Шолја кафе'], 2.8, '9'),
  x('heisse-getraenke', '101', 'Espresso', '', 2.5, '9'),
  d('heisse-getraenke', '102', ['Milchkaffee'], ['Café au lait'], ['Кафе со млеко'], 3.9, '9,G'),
  x('heisse-getraenke', '103', 'Cappuccino', '', 3.5, '9,G'),
  x('heisse-getraenke', '104', 'Latte Macchiato', '', 3.9, '9,G'),
  x('heisse-getraenke', '105', 'Espresso Macchiato', '', 2.9, '9,G'),
  d('heisse-getraenke', '106', ['Doppelter Espresso'], ['Double espresso'], ['Дупло еспресо'], 4.5, '9'),
  d('heisse-getraenke', '107', ['Heiße Schokolade'], ['Hot chocolate'], ['Топло чоколадо'], 3.9, '9,G'),
  d('heisse-getraenke', '108', ['Glas Tee'], ['Glass of tea'], ['Чаша чај'], 3.9),

  x('alkoholfrei', '110', 'Mineralwasser Classic oder Naturell', '0,75 l', 5.5),
  x('alkoholfrei', '111', 'Mineralwasser Classic oder Naturell', '0,25 l', 2.9),
  x('alkoholfrei', '112', 'Coca-Cola', '0,2 l', 2.9, '1,3,7,9'),
  x('alkoholfrei', '113', 'Coca-Cola', '0,4 l', 3.9, '1,3,7,9'),
  x('alkoholfrei', '114', 'Fanta', '0,2 l', 2.9, '1,3'),
  x('alkoholfrei', '115', 'Fanta', '0,4 l', 3.9, '1,3'),
  x('alkoholfrei', '116', 'Sprite', '0,2 l', 2.9, '3'),
  x('alkoholfrei', '117', 'Sprite', '0,4 l', 3.9, '3'),
  x('alkoholfrei', '117a', 'Bitter Lemon', '0,2 l', 2.9, '3,10'),
  x('alkoholfrei', '118', 'Bitter Lemon', '0,4 l', 3.9, '3,10'),
  x('alkoholfrei', '119', 'Eistee Pfirsich', '0,2 l', 2.9, '3,9'),
  x('alkoholfrei', '120', 'Eistee Pfirsich', '0,4 l', 3.9, '3,9'),
  x('alkoholfrei', '121', 'Spezi', '0,2 l', 2.9, '1,3,9'),
  x('alkoholfrei', '122', 'Spezi', '0,4 l', 3.9, '1,3,9'),

  ...[
    ['130', 'Apfelsaft', ''],
    ['131', 'Orangensaft', ''],
    ['132', 'Johannisbeernektar', '3'],
    ['133', 'Grapefruitsaft', '3'],
    ['134', 'Saftschorle', '3'],
  ].flatMap(([n, name, a]) => [x('saefte', n, name, '0,2 l', 3.0, a), x('saefte', `${n}`, name, '0,4 l', 3.9, a)]),

  x('fassbier', '140', 'Fürstenberg Pils', '0,3 l', 3.4, 'A'),
  x('fassbier', '141', 'Fürstenberg Pils', '0,4 l', 3.9, 'A'),
  x('fassbier', '142', 'Paulaner Hefeweizen Hell', '0,3 l', 3.4, 'A'),
  x('fassbier', '143', 'Paulaner Hefeweizen Hell', '0,5 l', 4.5, 'A'),
  x('fassbier', '144', 'Chiemseer Helles', '0,3 l', 3.4, 'A'),
  x('fassbier', '145', 'Chiemseer Helles', '0,5 l', 4.5, 'A'),
  x('fassbier', '146', 'Radler', '0,3 l', 3.4, 'A,11'),
  x('fassbier', '147', 'Radler', '0,4 l', 3.9, 'A,11'),

  x('flaschenbier', '150', 'Paulaner Kristallweizen', '0,5 l', 4.5, 'A'),
  x('flaschenbier', '151', 'Paulaner Hefeweizen alkoholfrei', '0,5 l', 4.5, 'A'),
  x('flaschenbier', '152', 'Fürstenberg Pils alkoholfrei 0,0 %', '0,33 l', 3.5, 'A'),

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

  x('weisswein', '210', 'Riesling trocken', '', 4.8, 'L', ['0,2 l · Qualitätswein Pfalz', '0.2 l · quality wine, Palatinate', '0,2 l · квалитетно вино, Пфалц']),
  x('weisswein', '211', 'Graševina trocken', '', 4.8, 'L', ['0,2 l · Qualitätswein Kroatien', '0.2 l · quality wine, Croatia', '0,2 l · квалитетно вино, Хрватска']),
  x('weisswein', '212', 'Boscholino trocken', '', 4.9, 'L', ['0,2 l · würzig, harmonisch, weiche Säure, Weingut Bosch', '0.2 l · spicy, harmonious, soft acidity, Bosch winery', '0,2 l · зачинско, хармонично, мека киселост, винарија Bosch']),
  x('weisswein', '213', 'Weißweinschorle (Riesling)', '', 3.9, 'L', ['0,2 l · süß oder sauer', '0.2 l · sweet or sour', '0,2 l · слатка или кисела']),
  x('weisswein', '214', 'Weißweinschorle (Riesling)', '', 5.9, 'L', ['0,5 l · süß oder sauer', '0.5 l · sweet or sour', '0,5 l · слатка или кисела']),
  x('weisswein', '215', 'Bosch Wein', '1,0 l', 23.5, 'L', ['1,0 l Flasche', '1.0 l bottle', 'шише 1,0 l']),

  x('rosewein', '220', 'Rosé', '', 4.9, 'L', ['0,2 l · leichter Sommerwein, Aromen von frischen Erdbeeren, angenehme Restsüße, Weingut Bosch', '0.2 l · light summer wine, fresh strawberry notes, pleasant sweetness, Bosch winery', '0,2 l · лесно летно вино, арома на свежи јагоди, пријатна слаткост, винарија Bosch']),
  x('rosewein', '221', 'Portugieser Rosé (trocken oder mild)', '0,2 l', 4.8, 'L'),
  x('rosewein', '222', 'Roséweinschorle (Portugieser Rosé)', '0,2 l', 3.9, 'L'),
  x('rosewein', '222', 'Roséweinschorle (Portugieser Rosé)', '0,5 l', 5.9, 'L'),

  x('rotwein', '230', 'Bosch Ole trocken', '', 4.9, 'L', ['0,2 l · fruchtig, weich, leichte Restsüße, Aroma von Sauerkirschen, Weingut Bosch', '0.2 l · fruity, soft, light sweetness, sour cherry notes, Bosch winery', '0,2 l · овошно, меко, лесна слаткост, арома на вишни, винарија Bosch']),
  x('rotwein', '231', 'Plavac trocken', '', 4.8, 'L', ['0,2 l · Qualitätswein Kroatien', '0.2 l · quality wine, Croatia', '0,2 l · квалитетно вино, Хрватска']),
  x('rotwein', '232', 'Kadarka lieblich', '', 4.8, 'L', ['0,2 l · Qualitätswein Mazedonien', '0.2 l · quality wine, North Macedonia', '0,2 l · квалитетно вино, Македонија']),
  x('rotwein', '233', 'Dornfelder trocken', '', 4.8, 'L', ['0,2 l · Qualitätswein Pfalz', '0.2 l · quality wine, Palatinate', '0,2 l · квалитетно вино, Пфалц']),
  x('rotwein', '234', 'Dornfelder halbtrocken', '', 4.8, 'L', ['0,2 l · Qualitätswein Pfalz', '0.2 l · quality wine, Palatinate', '0,2 l · квалитетно вино, Пфалц']),
  x('rotwein', '235', 'Spätburgunder', '', 4.8, 'L', ['0,2 l · Qualitätswein Pfalz', '0.2 l · quality wine, Palatinate', '0,2 l · квалитетно вино, Пфалц']),
  x('rotwein', '236', 'Rotweinschorle', '0,2 l', 3.9, 'L'),
  x('rotwein', '236', 'Rotweinschorle', '0,5 l', 5.9, 'L'),
];

for (const dish of dishes) {
  if (DISH_IMAGES[dish.number]) dish.image = `seed:${DISH_IMAGES[dish.number]}`;
}

