import { DEFAULT_PRODUCTS, DEFAULT_SITE_CONTENT } from './defaults.ts';
import type {
  CommissionType,
  FinishTier,
  Language,
  LocalizedSiteFields,
  OrderStatus,
  Product,
  ScaleFormat,
  SiteContent,
} from '../types.ts';

export type { Language };

export const LANGUAGE_OPTIONS: { code: Language; short: string; native: string }[] = [
  { code: 'en', short: 'EN', native: 'English' },
  { code: 'uk', short: 'UK', native: 'Українська' },
  { code: 'be', short: 'BE', native: 'Беларуская' },
];

export const CATEGORY_LABELS: Record<Language, Record<string, string>> = {
  en: {
    All: 'All',
    'Character Figures': 'Character Figures',
    'Diorama Scenes': 'Diorama Scenes',
    'Prop Replicas': 'Prop Replicas',
    'House Editions': 'House Editions',
    'Magical Creatures': 'Magical Creatures',
    'Display Cases': 'Display Cases',
  },
  uk: {
    All: 'Усі',
    'Character Figures': 'Фігурки персонажів',
    'Diorama Scenes': 'Діорами сцен',
    'Prop Replicas': 'Репліки реквізиту',
    'House Editions': 'Колекції факультетів',
    'Magical Creatures': 'Магічні істоти',
    'Display Cases': 'Вітрини та кейси',
  },
  be: {
    All: 'Усе',
    'Character Figures': 'Фігуркі персанажаў',
    'Diorama Scenes': 'Дыярамы сцэн',
    'Prop Replicas': 'Рэплікі рэквізіту',
    'House Editions': 'Калекцыі факультэтаў',
    'Magical Creatures': 'Магічныя істоты',
    'Display Cases': 'Вітрыны і кейсы',
  },
};

export function localizeCategory(category: string, lang: Language): string {
  return CATEGORY_LABELS[lang]?.[category] || category;
}

export interface UiStrings {
  nav: {
    catalog: string;
    process: string;
    customQuote: string;
    trackOrder: string;
    cart: string;
    lightMode: string;
    darkMode: string;
    openMenu: string;
    closeMenu: string;
    language: string;
    theme: string;
  };
  hero: {
    callStudio: string;
  };
  catalog: {
    searchPlaceholder: string;
    searchAria: string;
    clearSearch: string;
    inStock: string;
    waitlist: string;
    noMatches: string;
    showAll: string;
    customKicker: string;
    customTitle: string;
    customDesc: string;
    openEstimator: string;
  };
  modal: {
    close: string;
    specsHeading: string;
    turnaround: string;
    selectVariant: string;
    decreaseQty: string;
    increaseQty: string;
    added: string;
    addToCart: string;
    onWaitlist: string;
  };
  calculator: {
    step1: string;
    step2: string;
    step3: string;
    commissionTypes: Record<CommissionType, { label: string; sub: string }>;
    scaleFormats: Record<ScaleFormat, string>;
    finishTiers: Record<FinishTier, { label: string; desc: string }>;
    ledTitle: string;
    ledDesc: string;
    plaqueTitle: string;
    plaqueDesc: string;
    estimateHeading: string;
    sculptFinish: string;
    upgrades: string;
    insuredDispatch: string;
    estimatedTotal: string;
    turnaroundPrefix: string;
    quoteLogged: string;
    quoteSavedPrefix: string;
    quoteSavedSuffix: string;
    submitAnother: string;
    sceneLabel: string;
    scenePlaceholder: string;
    nameLabel: string;
    namePlaceholder: string;
    phoneLabel: string;
    emailLabel: string;
    emailPlaceholder: string;
    notesLabel: string;
    notesPlaceholder: string;
    sending: string;
    requestQuote: string;
    requiredError: string;
    networkError: string;
  };
  cart: {
    title: string;
    close: string;
    orderConfirmed: string;
    orderText1: string;
    orderText2: string;
    orderText3: string;
    orderQueued: string;
    saveCodeHint: string;
    continueBrowsing: string;
    emptyTitle: string;
    emptyDesc: string;
    freeUnlocked: string;
    addPrefix: string;
    addMiddle: string;
    thresholdLabel: string;
    subtotal: string;
    dispatch: string;
    free: string;
    total: string;
    detailsHeading: string;
    fullName: string;
    phone: string;
    emailOpt: string;
    address: string;
    postalCode: string;
    deliveryNote: string;
    confirming: string;
    placeOrder: string;
    requiredError: string;
    networkError: string;
  };
  footer: {
    orderPlaceholder: string;
    orderAria: string;
    checkStatus: string;
    items: string;
    total: string;
    updated: string;
    studioNote: string;
    notFound: string;
    networkError: string;
    rights: string;
    statuses: Record<OrderStatus, string>;
  };
  contact: {
    contactPrefix: string;
    close: string;
    callNow: string;
    leaveRequest: string;
    callbackRequested: string;
    referenceSaved1: string;
    referenceSaved2: string;
    openFullEstimator: string;
    yourName: string;
    phoneNumber: string;
    interestPlaceholder: string;
    sending: string;
    requestCallback: string;
    requiredError: string;
    networkError: string;
    buttonAria: string;
  };
}

export const UI_STRINGS: Record<Language, UiStrings> = {
  en: {
    nav: {
      catalog: 'Catalog',
      process: 'How It Works',
      customQuote: 'Custom Quote',
      trackOrder: 'Track Order',
      cart: 'Cart',
      lightMode: 'Switch to light mode',
      darkMode: 'Switch to dark mode',
      openMenu: 'Open navigation menu',
      closeMenu: 'Close navigation menu',
      language: 'Language',
      theme: 'Appearance',
    },
    hero: {
      callStudio: 'Call Studio',
    },
    catalog: {
      searchPlaceholder: 'Search figures, dioramas, wands...',
      searchAria: 'Search catalog',
      clearSearch: 'Clear search',
      inStock: 'In Stock',
      waitlist: 'Waitlist',
      noMatches: 'No catalog editions match your filter.',
      showAll: 'Show All Editions',
      customKicker: 'Bespoke Atelier Build · Made to Order',
      customTitle: 'Commission a Custom Series Character or Episode Scene',
      customDesc:
        'Looking for a specific Hogwarts house student, creature pose, 1:4 scale statue, or illuminated shelf diorama? Estimate your exact commission range in seconds.',
      openEstimator: 'Open Cost Estimator',
    },
    modal: {
      close: 'Close product details',
      specsHeading: 'Collector Specifications',
      turnaround: 'Turnaround',
      selectVariant: 'Select Edition & Finish Tier',
      decreaseQty: 'Decrease quantity',
      increaseQty: 'Increase quantity',
      added: 'Added to Cart',
      addToCart: 'Add to Cart',
      onWaitlist: 'Currently on Waitlist',
    },
    calculator: {
      step1: '1. Commission Type',
      step2: '2. Scale Format',
      step3: '3. Finish & Paint Grade',
      commissionTypes: {
        figure: { label: 'Character Figure', sub: 'Full sculpted resin figure' },
        diorama: { label: 'Episode Diorama', sub: 'Multi-piece architectural scene' },
        prop_replica: { label: 'Prop Replica', sub: 'Turned wand or artifact' },
        display_case: { label: 'Custom Display Case', sub: 'UV acrylic & LED vitrine' },
      },
      scaleFormats: {
        '1:12': '1:12 Desk',
        '1:10': '1:10 Cabinet',
        '1:6': '1:6 Collector',
        '1:4': '1:4 Museum',
      },
      finishTiers: {
        collector: { label: 'Collector Paint', desc: 'Clean matte-satin studio finish' },
        artisan: { label: 'Artisan Patina', desc: 'Hand-weathered fabrics & washes' },
        museum: { label: 'Museum Master', desc: 'Glass eyes, metallic leaf & proof card' },
      },
      ledTitle: 'Integrated Micro-LED Lighting',
      ledDesc: 'USB-C warm/cool plinth illumination',
      plaqueTitle: 'Engraved Brass Edition Plaque',
      plaqueDesc: 'Custom inscription & serial code',
      estimateHeading: 'Studio Estimate Range',
      sculptFinish: 'Sculpting & Studio Finish',
      upgrades: 'LED & Plaque Upgrades',
      insuredDispatch: 'Insured Foam-Vault Dispatch',
      estimatedTotal: 'Estimated Total',
      turnaroundPrefix: 'Turnaround',
      quoteLogged: 'Commission Quote Logged',
      quoteSavedPrefix: 'Reference',
      quoteSavedSuffix: 'has been saved. Our London sculptors will follow up shortly.',
      submitAnother: 'Submit another commission',
      sceneLabel: 'Character, Creature, or Episode Scene',
      scenePlaceholder: 'e.g., Hermione in the Library, Episode 4',
      nameLabel: 'Your Name *',
      namePlaceholder: 'Full name',
      phoneLabel: 'Phone Number *',
      emailLabel: 'Email (optional)',
      emailPlaceholder: 'collector@example.com',
      notesLabel: 'Reference Notes (pose, house colors, base engraving)',
      notesPlaceholder: 'Share episode reference, pose preference, or shelf dimensions...',
      sending: 'Sending Request...',
      requestQuote: 'Request Studio Quote',
      requiredError: 'Please enter your name and phone number so our studio can reach you.',
      networkError: 'Network error while submitting quote. Please try again.',
    },
    cart: {
      title: 'Collector Cart',
      close: 'Close cart',
      orderConfirmed: 'Order Confirmed',
      orderText1: 'Your order',
      orderText2: 'for',
      orderText3: 'item(s) totaling',
      orderQueued: 'is queued with our London atelier.',
      saveCodeHint:
        'Save your order code to check casting and courier status anytime in the Track Order section below.',
      continueBrowsing: 'Continue Browsing',
      emptyTitle: 'Your collector cart is empty.',
      emptyDesc: 'Select any figure, diorama, or wand replica from the catalog to begin.',
      freeUnlocked: 'Complimentary insured courier dispatch unlocked.',
      addPrefix: 'Add',
      addMiddle: 'more for free insured dispatch',
      thresholdLabel: 'threshold',
      subtotal: 'Subtotal',
      dispatch: 'Insured Dispatch',
      free: 'Free',
      total: 'Total',
      detailsHeading: 'Collector Dispatch Details',
      fullName: 'Full name *',
      phone: 'Phone number *',
      emailOpt: 'Email (optional)',
      address: 'Street address & city *',
      postalCode: 'Postal / ZIP code',
      deliveryNote: 'Delivery note (optional)',
      confirming: 'Confirming Order...',
      placeOrder: 'Place Order',
      requiredError: 'Please fill in your name, phone number, and shipping address.',
      networkError: 'Network error while submitting order. Please try again.',
    },
    footer: {
      orderPlaceholder: 'Enter order code (e.g. SH-ORD-261226-A1B2)',
      orderAria: 'Order number',
      checkStatus: 'Check Status',
      items: 'Items',
      total: 'Total',
      updated: 'Updated',
      studioNote: 'Studio note',
      notFound: 'Order not found.',
      networkError: 'Could not reach tracking service. Please try again.',
      rights: 'All rights reserved.',
      statuses: {
        pending: 'Pending Studio Confirmation',
        confirmed: 'Confirmed — Queued for Casting',
        in_progress: 'In Production — Hand Painting',
        ready: 'Ready for Insured Dispatch',
        completed: 'Delivered / Completed',
        cancelled: 'Cancelled',
      },
    },
    contact: {
      contactPrefix: 'Contact',
      close: 'Close contact menu',
      callNow: 'Call Now',
      leaveRequest: 'Leave a Request',
      callbackRequested: 'Callback Requested',
      referenceSaved1: 'Reference',
      referenceSaved2: 'saved. We will call you back shortly.',
      openFullEstimator: 'Open full cost estimator',
      yourName: 'Your name *',
      phoneNumber: 'Phone number *',
      interestPlaceholder: 'Which figure or diorama are you interested in?',
      sending: 'Sending...',
      requestCallback: 'Request Callback',
      requiredError: 'Name and phone are required.',
      networkError: 'Connection failed. Please try calling directly.',
      buttonAria: 'Contact studio by phone or callback request',
    },
  },
  uk: {
    nav: {
      catalog: 'Каталог',
      process: 'Як ми працюємо',
      customQuote: 'Замовлення',
      trackOrder: 'Відстеження',
      cart: 'Кошик',
      lightMode: 'Увімкнути світлу тему',
      darkMode: 'Увімкнути темну тему',
      openMenu: 'Відкрити меню навігації',
      closeMenu: 'Закрити меню навігації',
      language: 'Мова',
      theme: 'Оформлення',
    },
    hero: {
      callStudio: 'Подзвонити',
    },
    catalog: {
      searchPlaceholder: 'Пошук фігурок, діорам, паличок...',
      searchAria: 'Пошук у каталозі',
      clearSearch: 'Очистити пошук',
      inStock: 'В наявності',
      waitlist: 'Передзамовлення',
      noMatches: 'За вашим фільтром видань не знайдено.',
      showAll: 'Показати всі видання',
      customKicker: 'Індивідуальне виготовлення · На замовлення',
      customTitle: 'Замовте унікальну фігурку персонажа або сцену з нового серіалу',
      customDesc:
        'Шукаєте конкретного учня Гоґвортсу, позу магічної істоти, статуетку 1:4 або підсвічену поличкову діораму? Розрахуйте орієнтовну вартість за кілька секунд.',
      openEstimator: 'Відкрити калькулятор',
    },
    modal: {
      close: 'Закрити картку товару',
      specsHeading: 'Колекційні характеристики',
      turnaround: 'Термін виготовлення',
      selectVariant: 'Оберіть видання та рівень оздоблення',
      decreaseQty: 'Зменшити кількість',
      increaseQty: 'Збільшити кількість',
      added: 'Додано в кошик',
      addToCart: 'Додати в кошик',
      onWaitlist: 'Лише за передзамовленням',
    },
    calculator: {
      step1: '1. Тип індивідуального проєкту',
      step2: '2. Масштаб моделі',
      step3: '3. Рівень фарбування та деталізації',
      commissionTypes: {
        figure: { label: 'Фігурка персонажа', sub: 'Скульптурна смоляна фігурка' },
        diorama: { label: 'Діорама епізоду', sub: 'Багатодетальна архітектурна сцена' },
        prop_replica: { label: 'Репліка реквізиту', sub: 'Точена паличка або артефакт' },
        display_case: { label: 'Колекційна вітрина', sub: 'УФ-акрил та LED-підсвітка' },
      },
      scaleFormats: {
        '1:12': '1:12 Настільна',
        '1:10': '1:10 Поличкова',
        '1:6': '1:6 Колекційна',
        '1:4': '1:4 Музейна',
      },
      finishTiers: {
        collector: { label: 'Колекційна', desc: 'Чисте матово-сатинове студійне покриття' },
        artisan: { label: 'Майстер-патина', desc: 'Ручне тонування тканин та каменю' },
        museum: { label: 'Музейний еталон', desc: 'Скляні очі, поталь та сертифікат' },
      },
      ledTitle: 'Вбудована мікро-LED підсвітка',
      ledDesc: 'Тепле або нейтральне освітлення USB-C у постаменті',
      plaqueTitle: 'Гравійована латунна табличка',
      plaqueDesc: 'Персональний напис і серійний номер',
      estimateHeading: 'Орієнтовна оцінка студії',
      sculptFinish: 'Скульптура та художнє оздоблення',
      upgrades: 'Опції LED та латунної таблички',
      insuredDispatch: 'Застрахована доставка у пінокейсі',
      estimatedTotal: 'Орієнтовна сума',
      turnaroundPrefix: 'Термін',
      quoteLogged: 'Запит на розрахунок збережено',
      quoteSavedPrefix: 'Номер заявки',
      quoteSavedSuffix: 'зареєстровано. Наші майстри зв’яжуться з вами найближчим часом.',
      submitAnother: 'Надіслати ще один запит',
      sceneLabel: 'Персонаж, істота або сцена з епізоду',
      scenePlaceholder: 'напр., Герміона в бібліотеці, 4 серія',
      nameLabel: 'Ваше ім’я *',
      namePlaceholder: 'Повне ім’я',
      phoneLabel: 'Номер телефону *',
      emailLabel: 'Email (необов’язково)',
      emailPlaceholder: 'collector@example.com',
      notesLabel: 'Побажання (поза, кольори факультету, гравіювання)',
      notesPlaceholder: 'Опишіть бажану позу, посилання на сцену або розмір полиці...',
      sending: 'Надсилаємо запит...',
      requestQuote: 'Запросити розрахунок',
      requiredError: 'Будь ласка, вкажіть ім’я та номер телефону для зворотного зв’язку.',
      networkError: 'Помилка мережі під час надсилання. Спробуйте ще раз.',
    },
    cart: {
      title: 'Кошик колекціонера',
      close: 'Закрити кошик',
      orderConfirmed: 'Замовлення підтверджено',
      orderText1: 'Ваше замовлення',
      orderText2: 'на',
      orderText3: 'позицій(ї) на суму',
      orderQueued: 'передано в роботу нашому лондонському ательє.',
      saveCodeHint:
        'Збережіть код замовлення, щоб у будь-який момент перевірити статус відливки та доставки в розділі «Відстеження».',
      continueBrowsing: 'Продовжити перегляд',
      emptyTitle: 'Ваш кошик поки що порожній.',
      emptyDesc: 'Оберіть фігурку, діораму або репліку палички в каталозі, щоб розпочати.',
      freeUnlocked: 'Активовано безкоштовну застраховану кур’єрську доставку.',
      addPrefix: 'Додайте ще на',
      addMiddle: 'для безкоштовної застрахованої доставки',
      thresholdLabel: 'поріг',
      subtotal: 'Проміжний підсумок',
      dispatch: 'Застрахована доставка',
      free: 'Безкоштовно',
      total: 'Разом',
      detailsHeading: 'Дані для доставки',
      fullName: 'Повне ім’я *',
      phone: 'Номер телефону *',
      emailOpt: 'Email (необов’язково)',
      address: 'Вулиця, будинок та місто *',
      postalCode: 'Поштовий індекс',
      deliveryNote: 'Коментар до доставки (необов’язково)',
      confirming: 'Оформлюємо замовлення...',
      placeOrder: 'Оформити замовлення',
      requiredError: 'Будь ласка, заповніть ім’я, телефон та адресу доставки.',
      networkError: 'Помилка мережі при оформленні. Спробуйте ще раз.',
    },
    footer: {
      orderPlaceholder: 'Введіть код замовлення (напр. SH-ORD-261226-A1B2)',
      orderAria: 'Номер замовлення',
      checkStatus: 'Перевірити статус',
      items: 'Позицій',
      total: 'Сума',
      updated: 'Оновлено',
      studioNote: 'Примітка майстерні',
      notFound: 'Замовлення не знайдено.',
      networkError: 'Не вдалося підключитися до сервісу відстеження. Спробуйте пізніше.',
      rights: 'Усі права захищено.',
      statuses: {
        pending: 'Очікує підтвердження студії',
        confirmed: 'Підтверджено — у черзі на відливку',
        in_progress: 'У роботі — ручний розпис',
        ready: 'Готово до застрахованої відправки',
        completed: 'Доставлено / Завершено',
        cancelled: 'Скасовано',
      },
    },
    contact: {
      contactPrefix: 'Зв’язок із',
      close: 'Закрити меню зв’язку',
      callNow: 'Зателефонувати',
      leaveRequest: 'Залишити заявку',
      callbackRequested: 'Заявку на дзвінок прийнято',
      referenceSaved1: 'Запит',
      referenceSaved2: 'збережено. Ми перетелефонуємо вам найближчим часом.',
      openFullEstimator: 'Перейти до калькулятора вартості',
      yourName: 'Ваше ім’я *',
      phoneNumber: 'Номер телефону *',
      interestPlaceholder: 'Яка фігурка або діорама вас цікавить?',
      sending: 'Надсилаємо...',
      requestCallback: 'Замовити дзвінок',
      requiredError: 'Вкажіть ім’я та номер телефону.',
      networkError: 'Помилка з’єднання. Спробуйте зателефонувати напряму.',
      buttonAria: 'Зв’язатися зі студією телефоном або залишити заявку',
    },
  },
  be: {
    nav: {
      catalog: 'Каталог',
      process: 'Як мы працуем',
      customQuote: 'Замова',
      trackOrder: 'Адсочванне',
      cart: 'Кошык',
      lightMode: 'Уключыць светлую тэму',
      darkMode: 'Уключыць цёмную тэму',
      openMenu: 'Адкрыць меню навігацыі',
      closeMenu: 'Закрыць меню навігацыі',
      language: 'Мова',
      theme: 'Афармленне',
    },
    hero: {
      callStudio: 'Патэлефанаваць',
    },
    catalog: {
      searchPlaceholder: 'Пошук фігурак, дыярам, палачак...',
      searchAria: 'Пошук па каталогу',
      clearSearch: 'Ачысціць пошук',
      inStock: 'У наяўнасці',
      waitlist: 'Перадзамова',
      noMatches: 'Па вашым фільтры выданняў не знойдзена.',
      showAll: 'Паказаць усе выданні',
      customKicker: 'Індывідуальны выраб · На замову',
      customTitle: 'Замоўце ўнікальную фігурку персанажа або сцэну з новага серыяла',
      customDesc:
        'Шукаеце канкрэтнага вучня Хогвартса, позу магічнай істоты, статуэтку 1:4 ці падсветленую палічную дыяраму? Разлічыце арыенціровачны кошт за некалькі секунд.',
      openEstimator: 'Адкрыць калькулятар',
    },
    modal: {
      close: 'Закрыць картку тавару',
      specsHeading: 'Калекцыйныя характарыстыкі',
      turnaround: 'Тэрмін вырабу',
      selectVariant: 'Абярыце выданне і ўзровень аздаблення',
      decreaseQty: 'Паменшыць колькасць',
      increaseQty: 'Павялічыць колькасць',
      added: 'Дададзена ў кошык',
      addToCart: 'Дадаць у кошык',
      onWaitlist: 'Толькі па перадзамове',
    },
    calculator: {
      step1: '1. Тып індывідуальнага праекта',
      step2: '2. Маштаб мадэлі',
      step3: '3. Узровень афарбоўкі і дэталізацыі',
      commissionTypes: {
        figure: { label: 'Фігурка персанажа', sub: 'Скульптурная смаляная фігурка' },
        diorama: { label: 'Дыярама эпізоду', sub: 'Шматдэталёвая архітэктурная сцэна' },
        prop_replica: { label: 'Рэпліка рэквізіту', sub: 'Точаная палачка або артэфакт' },
        display_case: { label: 'Калекцыйная вітрына', sub: 'УФ-акрыл і LED-падсветка' },
      },
      scaleFormats: {
        '1:12': '1:12 Настольная',
        '1:10': '1:10 Палічная',
        '1:6': '1:6 Калекцыйная',
        '1:4': '1:4 Музейная',
      },
      finishTiers: {
        collector: { label: 'Калекцыйная', desc: 'Чыстае матава-сацінавае пакрыццё' },
        artisan: { label: 'Майстар-паціна', desc: 'Ручное таніраванне тканін і каменю' },
        museum: { label: 'Музейны эталон', desc: 'Шкляныя вочы, паталь і сертыфікат' },
      },
      ledTitle: 'Убудаваная мікра-LED падсветка',
      ledDesc: 'Цёплае або нейтральнае асвятленне USB-C у пастаменце',
      plaqueTitle: 'Гравіраваная латунная шыльда',
      plaqueDesc: 'Персанальны надпіс і серыйны нумар',
      estimateHeading: 'Арыенціровачная ацэнка студыі',
      sculptFinish: 'Скульптура і мастацкае аздабленне',
      upgrades: 'Опцыі LED і латуннай шыльды',
      insuredDispatch: 'Застрахаваная дастаўка ў пенакейсе',
      estimatedTotal: 'Арыенціровачная сума',
      turnaroundPrefix: 'Тэрмін',
      quoteLogged: 'Запыт на разлік захаваны',
      quoteSavedPrefix: 'Нумар заяўкі',
      quoteSavedSuffix: 'зарэгістраваны. Нашы майстры звяжуцца з вамі ў бліжэйшы час.',
      submitAnother: 'Адправіць яшчэ адзін запыт',
      sceneLabel: 'Персанаж, істота або сцэна з эпізоду',
      scenePlaceholder: 'напр., Герміёна ў бібліятэцы, 4 серыя',
      nameLabel: 'Ваша імя *',
      namePlaceholder: 'Поўнае імя',
      phoneLabel: 'Нумар тэлефона *',
      emailLabel: 'Email (неабавязкова)',
      emailPlaceholder: 'collector@example.com',
      notesLabel: 'Пажаданні (поза, колеры факультэта, гравіроўка)',
      notesPlaceholder: 'Апішыце пажаданую позу, спасылку на сцэну або памер паліцы...',
      sending: 'Адпраўляем запыт...',
      requestQuote: 'Запытаць разлік',
      requiredError: 'Калі ласка, увядзіце імя і нумар тэлефона для зваротнай сувязі.',
      networkError: 'Памылка сеткі пры адпраўцы. Паспрабуйце яшчэ раз.',
    },
    cart: {
      title: 'Кошык калекцыянера',
      close: 'Закрыць кошык',
      orderConfirmed: 'Замова пацверджана',
      orderText1: 'Ваша замова',
      orderText2: 'на',
      orderText3: 'пазіцый(і) на суму',
      orderQueued: 'перададзена ў працу нашаму лонданскаму атэлье.',
      saveCodeHint:
        'Захавайце код замовы, каб у любы момант праверыць статус адліўкі і дастаўкі ў раздзеле «Адсочванне».',
      continueBrowsing: 'Працягнуць прагляд',
      emptyTitle: 'Ваш кошык пакуль пусты.',
      emptyDesc: 'Абярыце фігурку, дыяраму або рэпліку палачкі ў каталогу, каб пачаць.',
      freeUnlocked: 'Актывавана бясплатная застрахаваная кур’ерская дастаўка.',
      addPrefix: 'Дадайце яшчэ на',
      addMiddle: 'для бясплатнай застрахаванай дастаўкі',
      thresholdLabel: 'парог',
      subtotal: 'Прамежкавы вынік',
      dispatch: 'Застрахаваная дастаўка',
      free: 'Бясплатна',
      total: 'Разам',
      detailsHeading: 'Звесткі для дастаўкі',
      fullName: 'Поўнае імя *',
      phone: 'Нумар тэлефона *',
      emailOpt: 'Email (неабавязкова)',
      address: 'Вуліца, дом і горад *',
      postalCode: 'Паштовы індэкс',
      deliveryNote: 'Каментарый да дастаўкі (неабавязкова)',
      confirming: 'Афармляем замову...',
      placeOrder: 'Аформіць замову',
      requiredError: 'Калі ласка, запоўніце імя, тэлефон і адрас дастаўкі.',
      networkError: 'Памылка сеткі пры афармленні. Паспрабуйце яшчэ раз.',
    },
    footer: {
      orderPlaceholder: 'Увядзіце код замовы (напр. SH-ORD-261226-A1B2)',
      orderAria: 'Нумар замовы',
      checkStatus: 'Праверыць статус',
      items: 'Пазіцый',
      total: 'Сума',
      updated: 'Абноўлена',
      studioNote: 'Нататка майстэрні',
      notFound: 'Замова не знойдзена.',
      networkError: 'Не ўдалося злучыцца з сэрвісам адсочвання. Паспрабуйце пазней.',
      rights: 'Усе правы абаронены.',
      statuses: {
        pending: 'Чакае пацвярджэння студыі',
        confirmed: 'Пацверджана — у чарзе на адліўку',
        in_progress: 'У працы — ручны роспіс',
        ready: 'Гатова да застрахаванай адпраўкі',
        completed: 'Дастаўлена / Завершана',
        cancelled: 'Адменена',
      },
    },
    contact: {
      contactPrefix: 'Сувязь з',
      close: 'Закрыць меню сувязі',
      callNow: 'Патэлефанаваць',
      leaveRequest: 'Пакінуць заяўку',
      callbackRequested: 'Заяўка на званок прынята',
      referenceSaved1: 'Запыт',
      referenceSaved2: 'захаваны. Мы ператэлефануем вам у бліжэйшы час.',
      openFullEstimator: 'Перайсці да калькулятара кошту',
      yourName: 'Ваша імя *',
      phoneNumber: 'Нумар тэлефона *',
      interestPlaceholder: 'Якая фігурка або дыярама вас цікавіць?',
      sending: 'Адпраўляем...',
      requestCallback: 'Замовіць званок',
      requiredError: 'Увядзіце імя і нумар тэлефона.',
      networkError: 'Памылка злучэння. Паспрабуйце патэлефанаваць напрамую.',
      buttonAria: 'Звязацца са студыяй па тэлефоне або пакінуць заяўку',
    },
  },
};

const CONTENT_TRANSLATIONS: Record<'uk' | 'be', Partial<SiteContent>> = {
  uk: {
    locationLine: 'Лондон, Англія · Застрахована доставка колекціонерам по всьому світу',
    serviceArea: 'Лондон, Лівсден, Вотфорд, Оксфорд, Единбург та доставка по всьому світу',
    operatingHours: 'Пн–Сб 09:00–19:00 GMT',
    paymentNote:
      'Застрахована кур’єрська доставка або самовивіз зі студії в Лондоні. Оплата після підтвердження замовлення.',
    heroHeadline: 'Фігурки нового серіалу та колекційні видання світу магії',
    heroSubtitle:
      'Створені вручну смоляні фігурки 1:6, підсвічені діорами Алеї Діаґон, точені палички з гостролисту та індивідуальні проєкти для нової телевізійної епохи Гаррі Поттера.',
    heroTagline: 'Лондонське колекційне ательє · Архів першого сезону',
    heroPrimaryCta: 'Перейти до каталогу',
    heroSecondaryCta: 'Індивідуальне замовлення',
    advantages: [
      {
        index: '01',
        title: 'Скульптура з точністю до серіалу',
        description:
          'Цифрові майстер-моделі ZBrush із відтворенням складок костюмів, кам’яної кладки та реквізиту з точністю до 0,05 мм.',
      },
      {
        index: '02',
        title: 'Полістоун, смола та латунь',
        description:
          'Щільна архівна смола холодного лиття, обтяжена металева фурнітура та мініатюрні вовняні мантії, створені на десятиліття.',
      },
      {
        index: '03',
        title: 'Багатошаровий ручний розпис',
        description:
          'Поетапне аерографічне тонування, сухий пензель для каменю та УФ-захисне лакування виконуються вручну в нашій студії.',
      },
      {
        index: '04',
        title: 'Номерний кейс і страховка',
        description:
          'Індивідуальний ложемент із піноматеріалу, гравійована латунна табличка та повне страхування міжнародної доставки.',
      },
    ],
    catalogHeading: 'Колекційний каталог першого сезону',
    catalogSubheading:
      'Лімітовані фігурки персонажів, архітектурні діорами та репліки реквізиту, відлиті на замовлення в нашому ательє.',
    processHeading: 'Від студійної відливки до вашої полиці',
    processSubheading:
      'Кожне видання проходить чотири контрольовані етапи виробництва з фотопідтвердженням перед відправкою.',
    processSteps: [
      {
        step: '01',
        title: 'Вибір видання або запит',
        description:
          'Оберіть номерну фігурку з каталогу, рівень оздоблення й підсвітки або залиште заявку на унікальну сцену.',
      },
      {
        step: '02',
        title: 'Точна відливка та збірка',
        description:
          'Високодеталізовані смоляні елементи відливаються у вакуумі, армуються сталевими штифтами та підганяються до постаменту.',
      },
      {
        step: '03',
        title: 'Художній розпис і перевірка',
        description:
          'Художники наносять тонування, патину та вбудовану LED-проводку, після чого надсилають вам студійні фото.',
      },
      {
        step: '04',
        title: 'Захисне пакування й трекінг',
        description:
          'Модель пакується в двошаровий пінокейс із номерним сертифікатом та відстежується за кодом замовлення.',
      },
    ],
    standardsHeading: 'Стандарти колекційного ательє',
    standards: [
      {
        title: 'Номерний сертифікат автентичності',
        detail:
          'Кожна фігурка та діорама супроводжується лазерним серійним номером, внесеним до студійного реєстру.',
      },
      {
        title: 'Гарантія заміни при пошкодженні',
        detail:
          '100% заміна будь-якого елемента, пошкодженого під час застрахованої кур’єрської доставки протягом 14 днів.',
      },
      {
        title: 'Архівні УФ-стійкі пігменти',
        detail:
          'Музейні акрилові лаки та вітрини з УФ-фільтром запобігають вицвітанню при кімнатному освітленні.',
      },
    ],
    calculatorHeading: 'Калькулятор індивідуального замовлення',
    calculatorSubheading:
      'Налаштуйте масштаб, тип проєкту, рівень розпису та підсвітку, щоб миттєво дізнатися орієнтовний діапазон вартості.',
    trackerHeading: 'Відстежити замовлення студії',
    trackerSubheading:
      'Введіть код замовлення SeriallHarry, щоб перевірити поточний етап лиття, розпису або доставки.',
    footerTagline:
      'Незалежна лондонська колекційна майстерня, що створює лімітовані фігурки, діорами та музейні вітрини для нового серіалу про Гаррі Поттера.',
  },
  be: {
    locationLine: 'Лондан, Англія · Застрахаваная дастаўка калекцыянерам па ўсім свеце',
    serviceArea: 'Лондан, Ліўсдэн, Уотфард, Оксфард, Эдынбург і дастаўка па ўсім свеце',
    operatingHours: 'Пн–Сб 09:00–19:00 GMT',
    paymentNote:
      'Застрахаваная кур’ерская дастаўка або самавываз са студыі ў Лондане. Аплата пасля пацвярджэння замовы.',
    heroHeadline: 'Фігуркі новага серыяла і калекцыйныя выданні свету магіі',
    heroSubtitle:
      'Створаныя ўручную смаляныя фігуркі 1:6, падсветленыя дыярамы Касога завулка, точаныя палачкі з востралісту і індывідуальныя праекты для новай тэлевізійнай эпохі Гары Потэра.',
    heroTagline: 'Лонданскае калекцыйнае атэлье · Архіў першага сезона',
    heroPrimaryCta: 'Перайсці да каталога',
    heroSecondaryCta: 'Індывідуальная замова',
    advantages: [
      {
        index: '01',
        title: 'Скульптура з дакладнасцю да серыяла',
        description:
          'Лічбавыя майстар-мадэлі ZBrush з узнаўленнем складак касцюмаў, каменнай кладкі і рэквізіту з дакладнасцю да 0,05 мм.',
      },
      {
        index: '02',
        title: 'Полістоўн, смала і латунь',
        description:
          'Шчыльная архіўная смала халоднага ліцця, абцяжараная металічная фурнітура і мініяцюрныя ваўняныя мантыі на дзесяцігоддзі.',
      },
      {
        index: '03',
        title: 'Шматслойны ручны роспіс',
        description:
          'Паэтапнае аэраграфічнае таніраванне, сухі пэндзаль для каменю і УФ-ахоўнае лакіраванне выконваюцца ўручную ў нашай студыі.',
      },
      {
        index: '04',
        title: 'Нумарны кейс і страхоўка',
        description:
          'Індывідуальны лажамент з пенаматэрыялу, гравіраваная латунная шыльда і поўнае страхаванне міжнароднай дастаўкі.',
      },
    ],
    catalogHeading: 'Калекцыйны каталог першага сезона',
    catalogSubheading:
      'Лімітаваныя фігуркі персанажаў, архітэктурныя дыярамы і рэплікі рэквізіту, адлітыя на замову ў нашым атэлье.',
    processHeading: 'Ад студыйнай адліўкі да вашай паліцы',
    processSubheading:
      'Кожнае выданне праходзіць чатыры кантраляваныя этапы вытворчасці з фотапацвярджэннем перад адпраўкай.',
    processSteps: [
      {
        step: '01',
        title: 'Выбар выдання або запыт',
        description:
          'Абярыце нумарную фігурку з каталога, узровень аздаблення і падсветкі або пакіньце заяўку на ўнікальную сцэну.',
      },
      {
        step: '02',
        title: 'Дакладная адліўка і зборка',
        description:
          'Высокадэталізаваныя смаляныя элементы адліваюцца ў вакууме, армуюцца сталёвымі штыфтамі і падганяюцца да пастамента.',
      },
      {
        step: '03',
        title: 'Мастацкі роспіс і праверка',
        description:
          'Мастакі наносяць таніраванне, паціну і ўбудаваную LED-праводку, пасля чаго дасылаюць вам студыйныя фота.',
      },
      {
        step: '04',
        title: 'Ахоўная ўпакоўка і трэкінг',
        description:
          'Мадэль пакуецца ў двухслойны пенакейс з нумарным сертыфікатам і адсочваецца па кодзе замовы.',
      },
    ],
    standardsHeading: 'Стандарты калекцыйнага атэлье',
    standards: [
      {
        title: 'Нумарны сертыфікат аўтэнтычнасці',
        detail:
          'Кожная фігурка і дыярама суправаджаецца лазерным серыйным нумарам, унесеным у студыйны рэестр.',
      },
      {
        title: 'Гарантыя замены пры пашкоджанні',
        detail:
          '100% замена любога элемента, пашкоджанага падчас застрахаванай кур’ерскай дастаўкі на працягу 14 дзён.',
      },
      {
        title: 'Архіўныя УФ-устойлівыя пігменты',
        detail:
          'Музейныя акрылавыя лакі і вітрыны з УФ-фільтрам прадухіляюць выцвітанне пры пакаёвым асвятленні.',
      },
    ],
    calculatorHeading: 'Калькулятар індывідуальнай замовы',
    calculatorSubheading:
      'Наладзьце маштаб, тып праекта, узровень роспісу і падсветку, каб імгненна даведацца арыенціровачны дыяпазон кошту.',
    trackerHeading: 'Адсачыць замову студыі',
    trackerSubheading:
      'Увядзіце код замовы SeriallHarry, каб праверыць бягучы этап ліцця, роспісу або дастаўкі.',
    footerTagline:
      'Незалежная лонданская калекцыйная майстэрня, якая стварае лімітаваныя фігуркі, дыярамы і музейныя вітрыны для новага серыяла пра Гары Потэра.',
  },
};

interface ProductOverlay {
  title: string;
  badge: string;
  shortDescription: string;
  fullDescription: string;
  turnaround: string;
  specs: string[];
  variantLabels: Record<string, string>;
}

const PRODUCT_TRANSLATIONS: Record<'uk' | 'be', Record<string, ProductOverlay>> = {
  uk: {
    'prod-harry-year-one': {
      title: 'Гаррі — Перший рік серіалу, фігурка 1:6',
      badge: 'Тираж 250 шт.',
      shortDescription:
        'Розписана вручну смоляна фігурка 1:6 у вовняній мантії, з окулярами, полярною совою та кам’яною готичною аркою.',
      fullDescription:
        'Флагманський реліз першого сезону зображає Гаррі на порозі двору Гоґвортсу. Відлита з важкого архівного полістоуну з тканою мініатюрною вовняною мантією, точеною горіховою паличкою, магнітною совою та постаментом у вигляді замшілої кам’яної арки.',
      turnaround: '5–8 робочих днів',
      specs: [
        'Масштаб: 1:6 (висота 31,5 см разом із кам’яною аркою)',
        'Матеріал: архівний полістоун + мініатюрна вовняна мантія',
        'У комплекті магнітна фігурка полярної сови та точена паличка',
        'Індивідуально пронумерована латунна табличка на основі',
      ],
      variantLabels: {
        'var-harry-collector': 'Колекційне видання (Стандартна арка)',
        'var-harry-artisan': 'Майстер-розпис + скляні очі',
        'var-harry-museum': 'Музейний набір (з акриловою LED-вітриною)',
      },
    },
    'prod-diagon-alley-diorama': {
      title: 'Алея Діаґон — підсвічена колекційна діорама',
      badge: 'LED-підсвітка',
      shortDescription:
        'Фахверкові крамниці аптекаря й паличок із теплими мікро-LED ліхтарями 2700K на фасковому галерейному постаменті.',
      fullDescription:
        'Зібрана вручну з 48 смоляних архітектурних елементів, ця настільна діорама Алеї Діаґон вирізняється заскленими вітринами аптеки, мініатюрними полицями з зіллям, замшілою черепицею та прихованим USB-C освітленням ліхтарів.',
      turnaround: '7–12 робочих днів',
      specs: [
        'Розміри: 36 × 24 × 29 см на матовому чорному постаменті',
        'Освітлення: прихована USB-C мікро-LED схема 2700K без мерехтіння',
        '48 розписаних вручну архітектурних та декоративних деталей',
        'Магнітні точки на бруківці сумісні з фігурками 1:12',
      ],
      variantLabels: {
        'var-diagon-standard': 'Стандартна підсвічена сцена',
        'var-diagon-trio': 'Делюкс із 3 міні-фігурками на бруківці',
        'var-diagon-cased': 'Архівний кейс + димер яскравості',
      },
    },
    'prod-ollivander-wand-stand': {
      title: 'Серійна паличка з гостролисту та латунна підставка',
      badge: 'Точене дерево',
      shortDescription:
        'Виточена на токарному верстаті паличка з темного гостролисту з різьбленою рукояттю, латунним навершям і сталевою підставкою.',
      fullDescription:
        'Виточена з витриманого темного гостролисту й вкрита натуральним бджолиним воском. Рослинний орнамент рукояті вирізьблено з глибоким рельєфом і збалансовано карбованим латунним навершям на мінімалістичній підставці зі сталі та латуні.',
      turnaround: '3–5 робочих днів',
      specs: [
        'Довжина: 35,5 см (14 дюймів), збалансований центр ваги',
        'Рукоять: масив дерева + лите античне латунне навершя',
        'Підставка: фрезерована матова сталь із латунними тримачами',
        'Постачається у лляній подарунковій скриньці',
      ],
      variantLabels: {
        'var-wand-holly': 'Гостролист і латунь + настільна підставка',
        'var-wand-engraved': 'Іменна табличка + оксамитовий футляр',
        'var-wand-wall': 'Подвійний комплект: настінний + настільний',
      },
    },
    'prod-house-heraldry-set': {
      title: 'Архівний набір геральдики чотирьох факультетів',
      badge: 'Повний набір 4 гербів',
      shortDescription:
        'Чотири литі бронзові медальйони з кобальтовою емаллю на ступінчастому сланцевому постаменті за новим серіалом.',
      fullDescription:
        'Натхненний оновленою середньовічною геральдикою серіалу, набір об’єднує всі чотири герби Гоґвортсу в античній патинованій бронзі з обпаленою кобальтовою емаллю на сходинковому постаменті з натурального темного сланцю.',
      turnaround: '4–6 робочих днів',
      specs: [
        'Медальйони: діаметр 78 мм, важкий бронзовий сплав',
        'Оздоблення: ручне полірування античної бронзи та емаль',
        'Постамент: натуральний темний сланець (34 × 11 × 6 см)',
        'Магнітні кріплення для встановлення на стіну або полицю',
      ],
      variantLabels: {
        'var-house-cobalt': 'Видання «Опівнічна кобальтова емаль»',
        'var-house-traditional': 'Традиційні кольори чотирьох факультетів',
        'var-house-framed': 'Настінна рама-вітрина + сланцевий постамент',
      },
    },
    'prod-fawkes-phoenix-bust': {
      title: 'Фоукс Фенікс — смоляний бюст «Полум’яний гребінь»',
      badge: 'Напівпрозора смола',
      shortDescription:
        'Детально оперений багряно-золотий бюст із напівпрозорим бурштиновим хвостом на матовому обсидіановому кубі.',
      fullDescription:
        'Виліплений у динамічному півоберті для колекції кабінету Дамблдора, Фоукс поєднує металізоване золоте й кармінове оперення грудей із напівпрозорими бурштиново-рубіновими пір’їнами хвоста, що ловлять світло.',
      turnaround: '6–9 робочих днів',
      specs: [
        'Висота: 27 см разом із матовим обсидіановым кубом',
        'Хвостове оперення: напівпрозора бурштиново-рубінова смола',
        'Оздоблення: металева поталь і багатошарове тонування',
        'Обтяжена основа з фетром для стійкості на полиці',
      ],
      variantLabels: {
        'var-phoenix-standard': 'Стандартний обсидіановий постамент',
        'var-phoenix-lit': 'Постамент із нижнім підсвіченням (USB-C)',
        'var-phoenix-signed': 'Авторський примірник із підписом скульптора',
      },
    },
    'prod-museum-display-case': {
      title: 'Музейна акрилова вітрина Obsidian із Halo LED',
      badge: 'УФ-фільтр 98%',
      shortDescription:
        'Оптичний акрил 5 мм із захистом від УФ на анодованій алюмінієвій основі з периметральним світлом CRI 95+.',
      fullDescription:
        'Створена спеціально для фігурок 1:6, бюстів і діорам. Полірований 5-мм музейний акрил блокує 98% ультрафіолету, а вбудована LED-стрічка в алюмінієвій основі дає рівномірне виставкове світло CRI 95+.',
      turnaround: '2–4 робочі дні',
      specs: [
        'Кришталево прозорий литий акрил 5 мм із бездоганними стиками',
        'Основа: анодований чорний алюміній із сенсорним димером',
        'Периметральне LED CRI 95+ (перемикач 3000K / 4500K)',
        'Магнітне пилозахисне прилягання ковпака',
      ],
      variantLabels: {
        'var-case-bust': 'Куб середній (28 × 28 × 32 см)',
        'var-case-figure': 'Висока вітрина 1:6 (30 × 30 × 44 см)',
        'var-case-diorama': 'Широка вітрина для діорами (44 × 32 × 36 см)',
      },
    },
  },
  be: {
    'prod-harry-year-one': {
      title: 'Гары — Першы год серыяла, фігурка 1:6',
      badge: 'Тыраж 250 шт.',
      shortDescription:
        'Распісаная ўручную смаляная фігурка 1:6 у ваўнянай мантыі, з акулярамі, палярнай савой і каменнай гатычнай аркай.',
      fullDescription:
        'Флагманскі рэліз першага сезона паказвае Гары на парозе двара Хогвартса. Адліта з цяжкага архіўнага полістоўна з тканай мініяцюрнай ваўнянай мантыяй, точанай арэхавай палачкай, магнітнай савой і замшэлай каменнай аркай.',
      turnaround: '5–8 працоўных дзён',
      specs: [
        'Маштаб: 1:6 (вышыня 31,5 см разам з каменнай аркай)',
        'Матэрыял: архіўны полістоўн + мініяцюрная ваўняная мантыя',
        'У камплекце магнітная фігурка палярнай савы і точаная палачка',
        'Індывідуальна пранумараваная латунная шыльда на аснове',
      ],
      variantLabels: {
        'var-harry-collector': 'Калекцыйнае выданне (Стандартная арка)',
        'var-harry-artisan': 'Майстар-роспіс + шкляныя вочы',
        'var-harry-museum': 'Музейны набор (з акрылавай LED-вітрынай)',
      },
    },
    'prod-diagon-alley-diorama': {
      title: 'Касы завулак — падсветленая калекцыйная дыярама',
      badge: 'LED-падсветка',
      shortDescription:
        'Фахверкавыя крамы аптэкара і палачак з цёплымі мікра-LED ліхтарамі 2700K на галерэйным пастаменце.',
      fullDescription:
        'Сабраная ўручную з 48 смаляных архітэктурных элементаў, гэтая настольная дыярама Касога завулка вылучаецца зашклёнымі вітрынамі аптэкі, мініяцюрнымі паліцамі з зеллем, замшэлай дахоўкай і схаваным USB-C асвятленнем ліхтароў.',
      turnaround: '7–12 працоўных дзён',
      specs: [
        'Памеры: 36 × 24 × 29 см на матавым чорным пастаменце',
        'Асвятленне: схаваная USB-C мікра-LED схема 2700K без мігацення',
        '48 распісаных уручную архітэктурных і дэкаратыўных дэталяў',
        'Магнітныя кропкі на бруку сумяшчальныя з фігуркамі 1:12',
      ],
      variantLabels: {
        'var-diagon-standard': 'Стандартная падсветленая сцэна',
        'var-diagon-trio': 'Дэлюкс з 3 міні-фігуркамі на бруку',
        'var-diagon-cased': 'Архіўны кейс + дымер яркасці',
      },
    },
    'prod-ollivander-wand-stand': {
      title: 'Серыйная палачка з востралісту і латунная падстаўка',
      badge: 'Точанае дрэва',
      shortDescription:
        'Вытачаная на такарным станку палачка з цёмнага востралісту з разьбяной ручкай, латунным навершам і сталёвай падстаўкай.',
      fullDescription:
        'Вытачаная з вытрыманага цёмнага востралісту і пакрытая натуральным пчаліным воскам. Раслінны арнамент ручкі выразблены з глыбокім рэльефам і збалансаваны чаканеным латунным навершам на мінімалістычнай падстаўцы са сталі і латуні.',
      turnaround: '3–5 працоўных дзён',
      specs: [
        'Даўжыня: 35,5 см (14 цаляў), збалансаваны цэнтр цяжару',
        'Ручка: масіў дрэва + літое антычнае латуннае наверша',
        'Падстаўка: фрэзераваная матавая сталь з латуннымі трымальнікамі',
        'Пастаўляецца ў ільняной падарункавай скрынцы',
      ],
      variantLabels: {
        'var-wand-holly': 'Востраліст і латунь + настольная падстаўка',
        'var-wand-engraved': 'Імянная шыльда + аксамітны футляр',
        'var-wand-wall': 'Падвойны камплект: насценны + настольны',
      },
    },
    'prod-house-heraldry-set': {
      title: 'Архіўны набор геральдыкі чатырох факультэтаў',
      badge: 'Поўны набор 4 гербаў',
      shortDescription:
        'Чатыры літыя бронзавыя медальёны з кобальтавай эмаллю на ступеньчатым сланцавым пастаменце па новым серыяле.',
      fullDescription:
        'Натхнёны абноўленай сярэднявечнай геральдыкай серыяла, набор аб’ядноўвае ўсе чатыры гербы Хогвартса ў антычнай пацінаванай бронзе з абпаленай кобальтавай эмаллю на ступеньчатым пастаменце з натуральнага цёмнага сланцу.',
      turnaround: '4–6 працоўных дзён',
      specs: [
        'Медальёны: дыяметр 78 мм, цяжкі бронзавы сплаў',
        'Аздабленне: ручная паліроўка антычнай бронзы і эмаль',
        'Пастамент: натуральны цёмны сланец (34 × 11 × 6 см)',
        'Магнітныя мацаванні для ўсталёўкі на сцяну або паліцу',
      ],
      variantLabels: {
        'var-house-cobalt': 'Выданне «Паўночная кобальтавая эмаль»',
        'var-house-traditional': 'Традыцыйныя колеры чатырох факультэтаў',
        'var-house-framed': 'Насценная рама-вітрына + сланцавы пастамент',
      },
    },
    'prod-fawkes-phoenix-bust': {
      title: 'Фоўкс Фенікс — смаляны бюст «Полымяны грэбень»',
      badge: 'Паўпразрыстая смала',
      shortDescription:
        'Дэталёва апёраны барвова-залаты бюст з паўпразрыстым бурштынавым хвастом на матавым абсідыянавым кубе.',
      fullDescription:
        'Вылеплены ў дынамічным паўабароце для калекцыі кабінета Дамблдора, Фоўкс спалучае металізаванае залатое і кармінавае апярэнне грудзей з паўпразрыстымі бурштынава-рубінавымі пёрамі хваста.',
      turnaround: '6–9 працоўных дзён',
      specs: [
        'Вышыня: 27 см разам з матавым абсідыянавым кубам',
        'Хваставое апярэнне: паўпразрыстая бурштынава-рубінавая смала',
        'Аздабленне: металічная паталь і шматслойнае таніраванне',
        'Абцяжараная аснова з фетрам для ўстойлівасці на паліцы',
      ],
      variantLabels: {
        'var-phoenix-standard': 'Стандартны абсідыянавы пастамент',
        'var-phoenix-lit': 'Пастамент з ніжняй падсветкай (USB-C)',
        'var-phoenix-signed': 'Аўтарскі экзэмпляр з подпісам скульптара',
      },
    },
    'prod-museum-display-case': {
      title: 'Музейная акрылавая вітрына Obsidian з Halo LED',
      badge: 'УФ-фільтр 98%',
      shortDescription:
        'Аптычны акрыл 5 мм з абаронай ад УФ на анадаванай алюмініевай аснове з перыметральным святлом CRI 95+.',
      fullDescription:
        'Створаная спецыяльна для фігурак 1:6, бюстаў і дыярам. Паліраваны 5-мм музейны акрыл блакуе 98% ультрафіялету, а ўбудаваная LED-стужка ў алюмініевай аснове дае раўнамернае выставачнае святло CRI 95+.',
      turnaround: '2–4 працоўныя дні',
      specs: [
        'Крышталёва празрысты літы акрыл 5 мм з бездакорнымі стыкамі',
        'Аснова: анадаваны чорны алюміній з сэнсарным дымерам',
        'Перыметральнае LED CRI 95+ (пераключальнік 3000K / 4500K)',
        'Магнітнае пылаахоўнае прыляганне каўпака',
      ],
      variantLabels: {
        'var-case-bust': 'Куб сярэдні (28 × 28 × 32 см)',
        'var-case-figure': 'Высокая вітрына 1:6 (30 × 30 × 44 см)',
        'var-case-diorama': 'Шырокая вітрына для дыярамы (44 × 32 × 36 см)',
      },
    },
  },
};

export function localizeTurnaroundText(raw: string, lang: Language): string {
  if (lang === 'en') return raw;
  if (lang === 'uk') {
    return raw.replace(/business days?/gi, 'робочих днів');
  }
  return raw.replace(/business days?/gi, 'працоўных дзён');
}

/**
 * Localizes CMS copy for the active language.
 * Priority:
 *  1. Admin-saved per-language override in `content.translations[lang]`
 *  2. Built-in UK/BE translation when the English field still matches DEFAULT_SITE_CONTENT
 *  3. Base English field
 */
export function localizeSiteContent(
  content: SiteContent,
  lang: Language,
  options?: { preserveEmptyOverrides?: boolean }
): SiteContent {
  if (lang === 'en') return content;
  const preserveEmpty = options?.preserveEmptyOverrides === true;
  const custom = content.translations?.[lang];
  const tr = CONTENT_TRANSLATIONS[lang];

  const pick = <K extends keyof LocalizedSiteFields>(key: K): LocalizedSiteFields[K] => {
    const customVal = custom?.[key];
    if (customVal !== undefined) {
      if (typeof customVal === 'string') {
        if (preserveEmpty || customVal.trim().length > 0) {
          return customVal as LocalizedSiteFields[K];
        }
      } else if (Array.isArray(customVal)) {
        if (preserveEmpty || customVal.length > 0) {
          return customVal as LocalizedSiteFields[K];
        }
      }
    }

    const translated = tr[key];
    if (translated !== undefined) {
      const isUneditedDefault =
        JSON.stringify(content[key]) === JSON.stringify(DEFAULT_SITE_CONTENT[key]);
      if (isUneditedDefault) {
        return translated as LocalizedSiteFields[K];
      }
    }
    return content[key];
  };

  return {
    ...content,
    locationLine: pick('locationLine'),
    serviceArea: pick('serviceArea'),
    operatingHours: pick('operatingHours'),
    paymentNote: pick('paymentNote'),
    heroHeadline: pick('heroHeadline'),
    heroSubtitle: pick('heroSubtitle'),
    heroTagline: pick('heroTagline'),
    heroPrimaryCta: pick('heroPrimaryCta'),
    heroSecondaryCta: pick('heroSecondaryCta'),
    advantages: pick('advantages'),
    catalogHeading: pick('catalogHeading'),
    catalogSubheading: pick('catalogSubheading'),
    processHeading: pick('processHeading'),
    processSubheading: pick('processSubheading'),
    processSteps: pick('processSteps'),
    standardsHeading: pick('standardsHeading'),
    standards: pick('standards'),
    calculatorHeading: pick('calculatorHeading'),
    calculatorSubheading: pick('calculatorSubheading'),
    trackerHeading: pick('trackerHeading'),
    trackerSubheading: pick('trackerSubheading'),
    footerTagline: pick('footerTagline'),
  };
}

/**
 * Localizes a product for the active language.
 * Priority:
 *  1. Admin-saved per-language override in `product.translations[lang]`
 *  2. Built-in UK/BE overlay when the English field still matches DEFAULT_PRODUCTS
 *  3. Base English field (with turnaround unit localization)
 */
export function localizeProduct(
  product: Product,
  lang: Language,
  options?: { preserveEmptyOverrides?: boolean }
): Product {
  if (lang === 'en') return product;
  const preserveEmpty = options?.preserveEmptyOverrides === true;
  const custom = product.translations?.[lang];
  const overlay = PRODUCT_TRANSLATIONS[lang]?.[product.id];
  const def = DEFAULT_PRODUCTS.find((p) => p.id === product.id);

  const pickText = (
    customVal: string | undefined,
    overlayVal: string | undefined,
    baseVal: string,
    defVal: string | undefined,
    fallbackTransform?: (v: string) => string
  ): string => {
    if (customVal !== undefined && (preserveEmpty || customVal.trim().length > 0)) {
      return customVal;
    }
    if (overlayVal !== undefined && defVal !== undefined && baseVal === defVal) {
      return overlayVal;
    }
    return fallbackTransform ? fallbackTransform(baseVal) : baseVal;
  };

  const specs =
    custom?.specs !== undefined && (preserveEmpty || custom.specs.length > 0)
      ? custom.specs
      : overlay && def && JSON.stringify(product.specs) === JSON.stringify(def.specs)
        ? overlay.specs
        : product.specs;

  return {
    ...product,
    title: pickText(custom?.title, overlay?.title, product.title, def?.title),
    badge: pickText(custom?.badge, overlay?.badge, product.badge, def?.badge),
    shortDescription: pickText(
      custom?.shortDescription,
      overlay?.shortDescription,
      product.shortDescription,
      def?.shortDescription
    ),
    fullDescription: pickText(
      custom?.fullDescription,
      overlay?.fullDescription,
      product.fullDescription,
      def?.fullDescription
    ),
    turnaround: pickText(
      custom?.turnaround,
      overlay?.turnaround,
      product.turnaround,
      def?.turnaround,
      (v) => localizeTurnaroundText(v, lang)
    ),
    specs,
    variants: product.variants.map((v) => {
      const customLabel = custom?.variantLabels?.[v.id];
      const defVar = def?.variants.find((dv) => dv.id === v.id);
      const overlayLabel = overlay?.variantLabels?.[v.id];

      const label =
        customLabel !== undefined && (preserveEmpty || customLabel.trim().length > 0)
          ? customLabel
          : defVar && v.label === defVar.label && overlayLabel
            ? overlayLabel
            : v.label;

      return {
        ...v,
        label,
        turnaround: localizeTurnaroundText(v.turnaround, lang),
      };
    }),
  };
}
