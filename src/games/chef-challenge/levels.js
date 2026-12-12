// Конфигурация очков и данные всех 10 уровней игры Chef's Challenge.
// Значения начисления очков вынесены в SCORING_CONFIG для удобного согласования и изменения.

export const SCORING_CONFIG = {
  isPreliminary: true, // Предварительная формула из прототипа (без бонуса за скорость)
  basePoints: 1000,
  attemptBonus: {
    1: 500,     // 1-я попытка: +500 (всего 1500)
    2: 300,     // 2-я попытка: +300 (всего 1300)
    3: 150,     // 3-я попытка: +150 (всего 1150)
    default: 0  // 4-я и далее: +0 (всего 1000)
  },
  starsByAttempt: {
    1: 3,       // 1-я попытка: 3 звезды
    2: 2,       // 2-я попытка: 2 звезды
    default: 1  // 3-я и далее: 1 звезда
  },
  speedBonus: false
};

export const ITEMS_CATALOG = {
  // ── Уровень 1 (из оригинального прототипа) ──
  tomatoes: { name: 'Помидоры' },
  cucumber: { name: 'Огурец' },
  greenPepper: { name: 'Зелёный сладкий перец' },
  redOnion: { name: 'Красный лук' },
  feta: { name: 'Сыр фета' },
  kalamata: { name: 'Оливки Каламата' },
  oliveOil: { name: 'Оливковое масло' },
  oregano: { name: 'Сушёный орегано' },
  iceberg: { name: 'Салат айсберг' },
  arugula: { name: 'Руккола' },
  spinach: { name: 'Шпинат' },
  yellowPepper: { name: 'Жёлтый сладкий перец' },
  cherryTomatoes: { name: 'Помидоры черри' },
  shallot: { name: 'Лук-шалот' },
  springOnion: { name: 'Зелёный лук' },
  capers: { name: 'Каперсы' },
  artichoke: { name: 'Артишоки' },
  sunDriedTomatoes: { name: 'Вяленые помидоры' },
  mozzarella: { name: 'Моцарелла' },
  goatCheese: { name: 'Козий сыр' },
  balsamic: { name: 'Бальзамический уксус' },
  redWineVinegar: { name: 'Красный винный уксус' },
  lemonJuice: { name: 'Лимонный сок' },
  sunflowerOil: { name: 'Подсолнечное масло' },
  parsley: { name: 'Петрушка' },
  dill: { name: 'Укроп' },
  mint: { name: 'Мята' },

  // ── Уровень 2–10 ──
  pumpkin: { name: 'Тыква' },
  carrot: { name: 'Морковь' },
  onion: { name: 'Лук' },
  garlic: { name: 'Чеснок' },
  vegBroth: { name: 'Овощной бульон' },
  cream: { name: 'Сливки' },
  butter: { name: 'Сливочное масло' },
  salt: { name: 'Соль' },
  potato: { name: 'Картофель' },
  nutmeg: { name: 'Мускатный орех' },
  sweetPotato: { name: 'Батат' },
  zucchini: { name: 'Кабачок' },
  celeryStalk: { name: 'Стебель сельдерея' },
  leek: { name: 'Лук-порей' },
  ginger: { name: 'Корень имбиря' },
  sourCream: { name: 'Сметана' },
  milk: { name: 'Молоко' },
  coconutMilk: { name: 'Кокосовое молоко' },
  creamCheese: { name: 'Сливочный сыр' },
  parmesan: { name: 'Тёртый пармезан' },
  pumpkinSeeds: { name: 'Тыквенные семечки' },
  croutons: { name: 'Пшеничные сухарики' },
  whitePepper: { name: 'Белый перец' },
  turmeric: { name: 'Куркума' },
  thyme: { name: 'Тимьян' },

  pork: { name: 'Свинина' },
  rice: { name: 'Рис' },
  garlicHead: { name: 'Целая головка чеснока' },
  vegOil: { name: 'Растительное масло' },
  cumin: { name: 'Зира' },
  barberry: { name: 'Барбарис' },
  water: { name: 'Вода' },
  beef: { name: 'Говядина' },
  chickenFillet: { name: 'Куриное филе' },
  bulgur: { name: 'Булгур' },
  chickpeas: { name: 'Нут' },
  raisins: { name: 'Изюм' },
  driedApricots: { name: 'Курага' },
  quince: { name: 'Айва' },
  corianderSeeds: { name: 'Кориандр в зёрнах' },
  smokedPaprika: { name: 'Паприка' },
  chiliPepper: { name: 'Острый перец чили' },
  bayLeaf: { name: 'Лавровый лист' },
  tomatoPaste: { name: 'Томатная паста' },
  meatBroth: { name: 'Мясной бульон' },

  tomatoSauce: { name: 'Томатный соус' },
  tomato: { name: 'Помидор', img: 'tomatoes' },
  goudaGrated: { name: 'Тёртая Гауда' },
  champignons: { name: 'Шампиньоны' },
  basil: { name: 'Базилик' },
  cheddar: { name: 'Сыр чеддер' },
  chanterelles: { name: 'Лисички' },
  oysterMushrooms: { name: 'Вешенки' },
  pickledCucumbers: { name: 'Солёные огурцы' },
  jalapeno: { name: 'Перец халапеньо' },
  rosemary: { name: 'Розмарин' },
  ketchup: { name: 'Кетчуп' },
  mayonnaise: { name: 'Майонез' },

  blackPepper: { name: 'Чёрный перец' },
  prunes: { name: 'Чернослив' },
  greenPeas: { name: 'Зелёный горошек' },
  eggplant: { name: 'Баклажан' },
  celeryRoot: { name: 'Корень сельдерея' },
  turnip: { name: 'Репа' },
  wheatFlour: { name: 'Пшеничная мука' },

  eggs: { name: 'Яйца' },
  boiledSausage: { name: 'Варёная колбаса' },
  apple: { name: 'Яблоки' },
  smokedSausage: { name: 'Копчёная колбаса' },
  ham: { name: 'Ветчина' },
  cannedCorn: { name: 'Консервированная кукуруза' },
  mustard: { name: 'Горчица' },
  boiledRice: { name: 'Варёный рис' },
  crabSticks: { name: 'Крабовые палочки' },

  freshCucumber: { name: 'Свежий огурец', img: 'cucumber' },
  napaCabbage: { name: 'Пекинская капуста' },
  shrimp: { name: 'Креветки' },
  squid: { name: 'Кальмары' },
  avocado: { name: 'Авокадо' },

  whiteCabbage: { name: 'Белокочанная капуста' },
  porkMince: { name: 'Свиной фарш' },
  redCabbage: { name: 'Краснокочанная капуста' },
  grapeLeaves: { name: 'Виноградные листья' },
  buckwheat: { name: 'Гречневая крупа' },

  sugar: { name: 'Сахар' },
  bakingPowder: { name: 'Разрыхлитель' },
  cinnamon: { name: 'Корица' },
  vanillaSugar: { name: 'Ванильный сахар' },
  lemon: { name: 'Лимон' },
  pear: { name: 'Груша' },
  walnuts: { name: 'Грецкие орехи' },
  almondFlakes: { name: 'Миндальные лепестки' },
  kefir: { name: 'Кефир' },
  cottageCheese: { name: 'Творог' },
  semolina: { name: 'Манная крупа' },
  oatFlakes: { name: 'Овсяные хлопья' },
  cornStarch: { name: 'Кукурузный крахмал' },
  honey: { name: 'Мёд' },
  powderedSugar: { name: 'Сахарная пудра' },
  cocoaPowder: { name: 'Какао-порошок' },
  cardamom: { name: 'Кардамон' },

  porkRibs: { name: 'Свинина на косточке' },
  beetroot: { name: 'Свёкла' },
  whiteBeans: { name: 'Белая фасоль' },
  vinegar: { name: 'Уксус' },
  driedMushrooms: { name: 'Сушёные грибы' },
  parsleyRoot: { name: 'Корень петрушки' },
  freshTomatoes: { name: 'Свежие помидоры', img: 'tomatoes' },
  parsnip: { name: 'Пастернак' }
};

export const LEVELS = [
  {
    id: 1,
    slug: 'greek-salad',
    title: 'Греческий салат',
    titleLines: ['ГРЕЧЕСКИЙ', 'САЛАТ'],
    dishImage: '../../assets/img/games/chef-challenge/dishes/level-1.webp',
    dishAlt: 'Греческий салат с помидорами, огурцами, фетой и оливками Каламата',
    vesselType: 'salad-bowl',
    vesselName: 'Салатница',
    vesselAccusative: 'салатницу',
    vesselPrepositional: 'В салатнице',
    vesselHint: 'Салатница<br>Перетащите сюда продукт',
    taskCopy: 'Приготовьте классический греческий салат! Выберите нужные продукты и отправьте их в салатницу. Порядок не имеет значения.',
    successText: 'Греческий салат приготовлен!',
    successSubtext: 'Первое блюдо готово — свежие овощи, фета и оливки Каламата идеально сочетаются. Так держать!',
    required: [
      'tomatoes', 'cucumber', 'greenPepper', 'redOnion',
      'feta', 'kalamata', 'oliveOil', 'oregano'
    ],
    distractors: [
      'iceberg', 'arugula', 'spinach', 'yellowPepper',
      'cherryTomatoes', 'shallot', 'springOnion', 'capers',
      'artichoke', 'sunDriedTomatoes', 'mozzarella', 'goatCheese',
      'balsamic', 'redWineVinegar', 'lemonJuice', 'sunflowerOil',
      'parsley', 'dill', 'mint'
    ]
  },
  {
    id: 2,
    slug: 'pumpkin-soup',
    title: 'Тыквенный суп',
    titleLines: ['ТЫКВЕННЫЙ', 'СУП'],
    dishImage: '../../assets/img/games/chef-challenge/dishes/level-2.webp',
    dishAlt: 'Ароматный крем-суп из тыквы со сливками',
    vesselType: 'soup-pot',
    vesselName: 'Кастрюля',
    vesselAccusative: 'кастрюлю',
    vesselPrepositional: 'В кастрюле',
    vesselHint: 'Кастрюля<br>Перетащите сюда продукт',
    taskCopy: 'Сварите нежный тыквенный крем-суп! Соберите все нужные ингредиенты в кастрюлю без лишних добавок.',
    successText: 'Тыквенный суп приготовлен!',
    successSubtext: 'Бархатный, тёплый и невероятно нежный суп готов к подаче!',
    required: [
      'pumpkin', 'carrot', 'onion', 'garlic',
      'vegBroth', 'cream', 'butter', 'salt'
    ],
    distractors: [
      'potato', 'nutmeg', 'sweetPotato', 'zucchini',
      'celeryStalk', 'leek', 'shallot', 'ginger',
      'sourCream', 'milk', 'coconutMilk', 'creamCheese',
      'parmesan', 'oliveOil', 'pumpkinSeeds', 'croutons',
      'whitePepper', 'turmeric', 'thyme'
    ]
  },
  {
    id: 3,
    slug: 'pork-plov',
    title: 'Плов со свининой',
    titleLines: ['ПЛОВ СО', 'СВИНИНОЙ'],
    dishImage: '../../assets/img/games/chef-challenge/dishes/level-3.webp',
    dishAlt: 'Рассыпчатый плов со свининой, морковью, барбарисом и целой головкой чеснока',
    vesselType: 'kazan',
    vesselName: 'Казан',
    vesselAccusative: 'казан',
    vesselPrepositional: 'В казане',
    vesselHint: 'Казан<br>Перетащите сюда продукт',
    taskCopy: 'Приготовьте рассыпчатый плов со свининой в казане! Подберите точный набор продуктов и восточных специй.',
    successText: 'Плов со свининой приготовлен!',
    successSubtext: 'Рис к рису, ароматная зира и барбарис — настоящий праздник вкуса!',
    required: [
      'pork', 'rice', 'carrot', 'onion', 'garlicHead',
      'vegOil', 'cumin', 'barberry', 'water', 'salt'
    ],
    distractors: [
      'beef', 'chickenFillet', 'bulgur', 'chickpeas',
      'raisins', 'driedApricots', 'quince', 'turmeric',
      'corianderSeeds', 'smokedPaprika', 'chiliPepper', 'bayLeaf',
      'tomatoPaste', 'butter', 'meatBroth', 'springOnion', 'parsley'
    ]
  },
  {
    id: 4,
    slug: 'mushroom-pizza',
    title: 'Пицца с грибами',
    titleLines: ['ПИЦЦА С', 'ГРИБАМИ'],
    dishImage: '../../assets/img/games/chef-challenge/dishes/level-4.webp',
    dishAlt: 'Хрустящая пицца с шампиньонами, моцареллой, гаудой и свежим базиликом',
    vesselType: 'pizza-tray',
    vesselName: 'Противень с основой',
    vesselAccusative: 'основу для пиццы',
    vesselPrepositional: 'На основе',
    vesselHint: 'Основа уже на противне<br>Добавьте соус и начинку',
    taskCopy: 'Основа из теста уже ждёт на противне! Добавьте правильный соус, сыры, грибы и ароматные травы.',
    successText: 'Пицца с грибами приготовлена!',
    successSubtext: 'Тянущийся сыр, румяные шампиньоны и ароматный базилик — как из дровяной печи!',
    required: [
      'tomatoSauce', 'mozzarella', 'goudaGrated', 'champignons',
      'tomato', 'oliveOil', 'basil', 'oregano', 'salt'
    ],
    distractors: [
      'parmesan', 'cheddar', 'feta', 'chanterelles',
      'oysterMushrooms', 'kalamata', 'pickledCucumbers', 'redOnion',
      'greenPepper', 'yellowPepper', 'jalapeno', 'cherryTomatoes',
      'sunDriedTomatoes', 'garlic', 'arugula', 'rosemary',
      'ketchup', 'mayonnaise'
    ]
  },
  {
    id: 5,
    slug: 'pork-roast',
    title: 'Жаркое со свининой',
    titleLines: ['ЖАРКОЕ СО', 'СВИНИНОЙ'],
    dishImage: '../../assets/img/games/chef-challenge/dishes/level-5.webp',
    dishAlt: 'Наваристое домашнее жаркое со свининой, картофелем и овощами',
    vesselType: 'roaster',
    vesselName: 'Жаровня',
    vesselAccusative: 'жаровню',
    vesselPrepositional: 'В жаровне',
    vesselHint: 'Жаровня<br>Перетащите сюда продукт',
    taskCopy: 'Соберите сытное домашнее жаркое со свининой! Выберите все классические ингредиенты для густой подливы.',
    successText: 'Жаркое со свининой приготовлено!',
    successSubtext: 'Мягкое мясо, томлёный картофель и душистая подлива — классика домашней кухни!',
    required: [
      'pork', 'potato', 'carrot', 'onion', 'garlic',
      'tomatoPaste', 'meatBroth', 'vegOil', 'bayLeaf', 'blackPepper', 'salt'
    ],
    distractors: [
      'champignons', 'prunes', 'greenPeas', 'greenPepper',
      'zucchini', 'eggplant', 'celeryRoot', 'turnip',
      'sourCream', 'butter', 'wheatFlour', 'smokedPaprika',
      'rosemary', 'thyme', 'dill', 'parsley'
    ]
  },
  {
    id: 6,
    slug: 'olivier-salad',
    title: 'Оливье с варёной колбасой',
    titleLines: ['ОЛИВЬЕ С ВАРЁНОЙ', 'КОЛБАСОЙ'],
    dishImage: '../../assets/img/games/chef-challenge/dishes/level-6.webp',
    dishAlt: 'Традиционный салат Оливье с варёной колбасой, солёными огурцами и зелёным горошком',
    vesselType: 'salad-bowl',
    vesselName: 'Салатница',
    vesselAccusative: 'салатницу',
    vesselPrepositional: 'В салатнице',
    vesselHint: 'Салатница<br>Перетащите сюда продукт',
    taskCopy: 'Приготовьте любимый праздничный Оливье с варёной колбасой! Вспомните точный классический состав салата.',
    successText: 'Оливье приготовлен!',
    successSubtext: 'Именно тот самый праздничный вкус, который собирает всю семью за одним столом!',
    required: [
      'potato', 'carrot', 'eggs', 'boiledSausage',
      'pickledCucumbers', 'greenPeas', 'mayonnaise', 'salt'
    ],
    distractors: [
      'freshCucumber', 'onion', 'springOnion', 'apple',
      'chickenFillet', 'smokedSausage', 'ham', 'cannedCorn',
      'capers', 'sourCream', 'mustard', 'blackPepper',
      'dill', 'parsley', 'boiledRice', 'crabSticks',
      'goudaGrated', 'kalamata', 'lemonJuice'
    ]
  },
  {
    id: 7,
    slug: 'crab-salad',
    title: 'Крабовый салат с рисом',
    titleLines: ['КРАБОВЫЙ', 'САЛАТ С РИСОМ'],
    dishImage: '../../assets/img/games/chef-challenge/dishes/level-7.webp',
    dishAlt: 'Нежный крабовый салат с рисом, кукурузой и свежим огурцом',
    vesselType: 'salad-bowl',
    vesselName: 'Салатница',
    vesselAccusative: 'салатницу',
    vesselPrepositional: 'В салатнице',
    vesselHint: 'Салатница<br>Перетащите сюда продукт',
    taskCopy: 'Приготовьте нежный крабовый салат с рисом! Отберите только нужные продукты для знакомой домашней рецептуры.',
    successText: 'Крабовый салат приготовлен!',
    successSubtext: 'Сладкая кукуруза, хрустящий огурец и нежные крабовые палочки — безупречно!',
    required: [
      'crabSticks', 'boiledRice', 'cannedCorn', 'eggs',
      'freshCucumber', 'mayonnaise', 'salt'
    ],
    distractors: [
      'napaCabbage', 'greenPeas', 'pickledCucumbers', 'onion',
      'springOnion', 'carrot', 'potato', 'tomatoes',
      'yellowPepper', 'apple', 'goudaGrated', 'sourCream',
      'shrimp', 'squid', 'avocado', 'dill',
      'parsley', 'blackPepper', 'garlic', 'oliveOil'
    ]
  },
  {
    id: 8,
    slug: 'stuffed-cabbage',
    title: 'Голубцы',
    titleLines: ['ГОЛУБЦЫ'],
    dishImage: '../../assets/img/games/chef-challenge/dishes/level-8.webp',
    dishAlt: 'Тушёные голубцы из белокочанной капусты в томатно-сметанном соусе',
    vesselType: 'braiser',
    vesselName: 'Кастрюля для тушения',
    vesselAccusative: 'кастрюлю',
    vesselPrepositional: 'В кастрюле',
    vesselHint: 'Кастрюля для тушения<br>Перетащите сюда продукт',
    taskCopy: 'Время настоящего кулинарного мастерства! Соберите все нужные продукты для сочных голубцов и нежного соуса.',
    successText: 'Голубцы приготовлены!',
    successSubtext: 'Ароматный томатно-сметанный соус и сочная начинка — великолепная работа, шеф!',
    required: [
      'whiteCabbage', 'porkMince', 'rice', 'onion', 'carrot',
      'tomatoPaste', 'sourCream', 'garlic', 'vegOil',
      'meatBroth', 'bayLeaf', 'blackPepper', 'salt'
    ],
    distractors: [
      'napaCabbage', 'redCabbage', 'grapeLeaves', 'greenPepper',
      'buckwheat', 'bulgur', 'eggs', 'wheatFlour',
      'cream', 'butter', 'tomatoes', 'champignons',
      'smokedPaprika', 'dill'
    ]
  },
  {
    id: 9,
    slug: 'apple-pie',
    title: 'Яблочный пирог',
    titleLines: ['ЯБЛОЧНЫЙ', 'ПИРОГ'],
    dishImage: '../../assets/img/games/chef-challenge/dishes/level-9.webp',
    dishAlt: 'Румяный домашний яблочный пирог с корицей',
    vesselType: 'pie-pan',
    vesselName: 'Форма для пирога',
    vesselAccusative: 'форму для пирога',
    vesselPrepositional: 'В форме',
    vesselHint: 'Форма для пирога<br>Перетащите сюда продукт',
    taskCopy: 'Испеките ароматный домашний яблочный пирог! Выберите точные продукты для теста и яблочной начинки.',
    successText: 'Яблочный пирог приготовлен!',
    successSubtext: 'Хрустящая корочка, пряная корица и тёплые яблоки — дом наполнился уютом!',
    required: [
      'apple', 'wheatFlour', 'eggs', 'sugar', 'butter',
      'bakingPowder', 'cinnamon', 'vanillaSugar', 'lemon', 'salt'
    ],
    distractors: [
      'pear', 'raisins', 'walnuts', 'almondFlakes',
      'milk', 'sourCream', 'kefir', 'cottageCheese',
      'semolina', 'oatFlakes', 'cornStarch', 'honey',
      'powderedSugar', 'cocoaPowder', 'nutmeg', 'cardamom',
      'sunflowerOil'
    ]
  },
  {
    id: 10,
    slug: 'ukrainian-borscht',
    title: 'Украинский борщ',
    titleLines: ['УКРАИНСКИЙ', 'БОРЩ'],
    dishImage: '../../assets/img/games/chef-challenge/dishes/level-10.webp',
    dishAlt: 'Насыщенный рубиновый украинский борщ со свининой, фасолью и овощами',
    vesselType: 'soup-pot',
    vesselName: 'Кастрюля',
    vesselAccusative: 'кастрюлю',
    vesselPrepositional: 'В кастрюле',
    vesselHint: 'Большая кастрюля<br>Соберите все продукты для борща',
    taskCopy: 'Финальное испытание шеф-повара! Соберите легендарный украинский борщ с белой фасолью и свининой на косточке.',
    successText: 'Украинский борщ приготовлен!',
    successSubtext: 'Насыщенный рубиновый цвет, наваристый бульон и безупречный баланс вкуса — вы настоящий шеф!',
    required: [
      'porkRibs', 'beetroot', 'whiteCabbage', 'potato', 'carrot',
      'onion', 'tomatoPaste', 'garlic', 'whiteBeans', 'sunflowerOil',
      'vinegar', 'bayLeaf', 'blackPepper', 'salt', 'water'
    ],
    distractors: [
      'greenPepper', 'driedMushrooms', 'parsleyRoot', 'freshTomatoes',
      'redCabbage', 'parsnip', 'celeryRoot', 'turnip',
      'smokedPaprika', 'lemonJuice', 'prunes', 'butter'
    ]
  }
];

export function calcAttemptReward(attemptIndex) {
  const attemptNo = attemptIndex + 1;
  const bonus = Object.prototype.hasOwnProperty.call(SCORING_CONFIG.attemptBonus, attemptNo)
    ? SCORING_CONFIG.attemptBonus[attemptNo]
    : SCORING_CONFIG.attemptBonus.default;
  const stars = Object.prototype.hasOwnProperty.call(SCORING_CONFIG.starsByAttempt, attemptNo)
    ? SCORING_CONFIG.starsByAttempt[attemptNo]
    : SCORING_CONFIG.starsByAttempt.default;
  return {
    points: SCORING_CONFIG.basePoints + bonus,
    stars,
    attemptNo
  };
}

// Детерминированное перемешивание плиток уровня, чтобы обязательные продукты были распределены по всему полю 6x6
export function getLevelTiles(level) {
  const combined = [
    ...level.required.map(id => ({ id, correct: true, ...ITEMS_CATALOG[id], imgKey: ITEMS_CATALOG[id].img || id })),
    ...level.distractors.map(id => ({ id, correct: false, ...ITEMS_CATALOG[id], imgKey: ITEMS_CATALOG[id].img || id }))
  ];
  // Детерминированный seeded shuffle для стабильного, но разнообразного расположения на каждом уровне
  let seed = level.id * 9301 + 49297;
  const nextRnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let i = combined.length - 1; i > 0; i--) {
    const j = Math.floor(nextRnd() * (i + 1));
    [combined[i], combined[j]] = [combined[j], combined[i]];
  }
  return combined;
}
