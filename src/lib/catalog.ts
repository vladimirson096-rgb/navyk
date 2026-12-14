// Справочники предметной области. Подписи на ru/uz, промпты всегда строятся с учётом языка пользователя.
export type Locale = "ru" | "uz";
export type L10n = { ru: string; uz: string };

export type MethodologyKey =
  | "PAS" | "AIDA" | "BAB" | "4P" | "4U" | "FAB"
  | "ACCA" | "PASTOR" | "QUEST" | "SLAP" | "STAR" | "HSO";

export interface Methodology {
  key: MethodologyKey;
  title: L10n;
  steps: { code: string; name: L10n; hint: L10n }[];
  bestFor: L10n;
}

export const METHODOLOGIES: Methodology[] = [
  {
    key: "PAS",
    title: { ru: "Проблема — Усиление — Решение", uz: "Muammo — Kuchaytirish — Yechim" },
    bestFor: { ru: "Короткие продающие тексты, холодные письма, ответы на боль клиента", uz: "Qisqa sotuvchi matnlar, sovuq xatlar, mijoz og‘rig‘iga javob" },
    steps: [
      { code: "P", name: { ru: "Problem — проблема", uz: "Problem — muammo" }, hint: { ru: "Назовите конкретную боль клиента его словами", uz: "Mijozning aniq og‘rig‘ini uning so‘zlari bilan ayting" } },
      { code: "A", name: { ru: "Agitate — усиление", uz: "Agitate — kuchaytirish" }, hint: { ru: "Покажите последствия, если ничего не менять", uz: "Hech narsa o‘zgarmasa, oqibatlarini ko‘rsating" } },
      { code: "S", name: { ru: "Solution — решение", uz: "Solution — yechim" }, hint: { ru: "Предложите продукт как выход и дайте следующий шаг", uz: "Mahsulotni yechim sifatida taklif qiling va keyingi qadamni bering" } },
    ],
  },
  {
    key: "AIDA",
    title: { ru: "Внимание — Интерес — Желание — Действие", uz: "Diqqat — Qiziqish — Istak — Harakat" },
    bestFor: { ru: "Реклама, лендинги, презентации, первые касания", uz: "Reklama, lendinglar, taqdimotlar, birinchi aloqa" },
    steps: [
      { code: "A", name: { ru: "Attention — внимание", uz: "Attention — diqqat" }, hint: { ru: "Зацепите сильным фактом, вопросом или выгодой", uz: "Kuchli fakt, savol yoki foyda bilan e’tiborni torting" } },
      { code: "I", name: { ru: "Interest — интерес", uz: "Interest — qiziqish" }, hint: { ru: "Раскройте, чем это важно именно для клиента", uz: "Bu aynan mijoz uchun nega muhimligini oching" } },
      { code: "D", name: { ru: "Desire — желание", uz: "Desire — istak" }, hint: { ru: "Покажите результат, выгоды и доказательства", uz: "Natija, foydalar va dalillarni ko‘rsating" } },
      { code: "A", name: { ru: "Action — действие", uz: "Action — harakat" }, hint: { ru: "Чёткий призыв: что сделать прямо сейчас", uz: "Aniq chaqiriq: hozir nima qilish kerak" } },
    ],
  },
  {
    key: "BAB",
    title: { ru: "До — После — Мост", uz: "Oldin — Keyin — Ko‘prik" },
    bestFor: { ru: "Письма, посты, кейсы трансформации", uz: "Xatlar, postlar, o‘zgarish keyslari" },
    steps: [
      { code: "B", name: { ru: "Before — до", uz: "Before — oldin" }, hint: { ru: "Опишите текущую ситуацию клиента", uz: "Mijozning hozirgi holatini tasvirlang" } },
      { code: "A", name: { ru: "After — после", uz: "After — keyin" }, hint: { ru: "Нарисуйте желаемую картину будущего", uz: "Istalgan kelajak manzarasini chizing" } },
      { code: "B", name: { ru: "Bridge — мост", uz: "Bridge — ko‘prik" }, hint: { ru: "Покажите, как продукт переводит из «до» в «после»", uz: "Mahsulot «oldin»dan «keyin»ga qanday olib o‘tishini ko‘rsating" } },
    ],
  },
  {
    key: "4P",
    title: { ru: "Картина — Обещание — Доказательство — Призыв", uz: "Manzara — Va’da — Isbot — Undov" },
    bestFor: { ru: "Длинные продающие тексты, коммерческие предложения", uz: "Uzun sotuvchi matnlar, tijorat takliflari" },
    steps: [
      { code: "P", name: { ru: "Picture — картина", uz: "Picture — manzara" }, hint: { ru: "Яркая картинка результата или проблемы", uz: "Natija yoki muammoning yorqin tasviri" } },
      { code: "P", name: { ru: "Promise — обещание", uz: "Promise — va’da" }, hint: { ru: "Что конкретно получит клиент", uz: "Mijoz aniq nimani oladi" } },
      { code: "P", name: { ru: "Prove — доказательство", uz: "Prove — isbot" }, hint: { ru: "Цифры, отзывы, кейсы, гарантии", uz: "Raqamlar, sharhlar, keyslar, kafolatlar" } },
      { code: "P", name: { ru: "Push — призыв", uz: "Push — undov" }, hint: { ru: "Подтолкните к действию, добавьте срочность", uz: "Harakatga undang, shoshilinchlik qo‘shing" } },
    ],
  },
  {
    key: "4U",
    title: { ru: "Польза — Срочность — Уникальность — Конкретика", uz: "Foyda — Shoshilinchlik — Noyoblik — Aniqlik" },
    bestFor: { ru: "Заголовки, офферы, темы писем, первые фразы", uz: "Sarlavhalar, offerlar, xat mavzulari, birinchi jumlalar" },
    steps: [
      { code: "U1", name: { ru: "Useful — польза", uz: "Useful — foydali" }, hint: { ru: "Какую выгоду получает читатель", uz: "O‘quvchi qanday foyda oladi" } },
      { code: "U2", name: { ru: "Urgent — срочность", uz: "Urgent — shoshilinch" }, hint: { ru: "Почему важно действовать сейчас", uz: "Nega hozir harakat qilish muhim" } },
      { code: "U3", name: { ru: "Unique — уникальность", uz: "Unique — noyob" }, hint: { ru: "Чем предложение отличается от других", uz: "Taklif boshqalardan nimasi bilan farq qiladi" } },
      { code: "U4", name: { ru: "Ultra-specific — конкретика", uz: "Ultra-specific — aniq" }, hint: { ru: "Цифры, сроки, измеримый результат", uz: "Raqamlar, muddatlar, o‘lchanadigan natija" } },
    ],
  },
  {
    key: "FAB",
    title: { ru: "Свойства — Преимущества — Выгоды", uz: "Xususiyatlar — Afzalliklar — Foydalar" },
    bestFor: { ru: "Презентация товара, описание характеристик", uz: "Mahsulot taqdimoti, xususiyatlar tavsifi" },
    steps: [
      { code: "F", name: { ru: "Features — свойства", uz: "Features — xususiyatlar" }, hint: { ru: "Факт о продукте: что это и как устроено", uz: "Mahsulot haqida fakt: nima va qanday tuzilgan" } },
      { code: "A", name: { ru: "Advantages — преимущества", uz: "Advantages — afzalliklar" }, hint: { ru: "Чем это свойство лучше альтернатив", uz: "Bu xususiyat muqobillardan nimasi bilan yaxshi" } },
      { code: "B", name: { ru: "Benefits — выгоды", uz: "Benefits — foydalar" }, hint: { ru: "Что это даёт лично клиенту", uz: "Bu shaxsan mijozga nima beradi" } },
    ],
  },
  {
    key: "ACCA",
    title: { ru: "Осознание — Понимание — Убеждение — Действие", uz: "Anglash — Tushunish — Ishonch — Harakat" },
    bestFor: { ru: "Сложные и новые продукты, B2B, обучение рынка", uz: "Murakkab va yangi mahsulotlar, B2B, bozorni o‘rgatish" },
    steps: [
      { code: "A", name: { ru: "Awareness — осознание", uz: "Awareness — anglash" }, hint: { ru: "Клиент осознаёт проблему или возможность", uz: "Mijoz muammo yoki imkoniyatni anglaydi" } },
      { code: "C", name: { ru: "Comprehension — понимание", uz: "Comprehension — tushunish" }, hint: { ru: "Объясните, как решение работает", uz: "Yechim qanday ishlashini tushuntiring" } },
      { code: "C", name: { ru: "Conviction — убеждение", uz: "Conviction — ishontirish" }, hint: { ru: "Доказательства и снятие сомнений", uz: "Dalillar va shubhalarni yo‘qotish" } },
      { code: "A", name: { ru: "Action — действие", uz: "Action — harakat" }, hint: { ru: "Понятный следующий шаг", uz: "Tushunarli keyingi qadam" } },
    ],
  },
  {
    key: "PASTOR",
    title: { ru: "Проблема — Усиление — История — Трансформация — Оффер — Отклик", uz: "Muammo — Kuchaytirish — Hikoya — O‘zgarish — Taklif — Javob" },
    bestFor: { ru: "Длинные лендинги, вебинары, email-цепочки", uz: "Uzun lendinglar, vebinarlar, email zanjirlar" },
    steps: [
      { code: "P", name: { ru: "Problem — проблема", uz: "Problem — muammo" }, hint: { ru: "Определите проблему клиента", uz: "Mijoz muammosini aniqlang" } },
      { code: "A", name: { ru: "Amplify — усиление", uz: "Amplify — kuchaytirish" }, hint: { ru: "Цена бездействия", uz: "Harakatsizlik narxi" } },
      { code: "S", name: { ru: "Story — история/решение", uz: "Story — hikoya/yechim" }, hint: { ru: "История, в которой решение сработало", uz: "Yechim ishlagan hikoya" } },
      { code: "T", name: { ru: "Transformation — трансформация", uz: "Transformation — o‘zgarish" }, hint: { ru: "Отзывы и результаты реальных клиентов", uz: "Haqiqiy mijozlar sharhlari va natijalari" } },
      { code: "O", name: { ru: "Offer — предложение", uz: "Offer — taklif" }, hint: { ru: "Что именно входит в предложение и цена", uz: "Taklifga aynan nima kiradi va narx" } },
      { code: "R", name: { ru: "Response — отклик", uz: "Response — javob" }, hint: { ru: "Призыв к действию", uz: "Harakatga chaqiriq" } },
    ],
  },
  {
    key: "QUEST",
    title: { ru: "Квалификация — Понимание — Обучение — Стимул — Переход", uz: "Saralash — Tushunish — O‘rgatish — Rag‘bat — O‘tish" },
    bestFor: { ru: "Консультативные продажи, сайты услуг, сегментированная аудитория", uz: "Maslahatli sotuvlar, xizmat saytlari, segmentlangan auditoriya" },
    steps: [
      { code: "Q", name: { ru: "Qualify — квалификация", uz: "Qualify — saralash" }, hint: { ru: "Обозначьте, для кого это предложение", uz: "Taklif kim uchun ekanini belgilang" } },
      { code: "U", name: { ru: "Understand — понимание", uz: "Understand — tushunish" }, hint: { ru: "Покажите, что понимаете ситуацию клиента", uz: "Mijoz holatini tushunishingizni ko‘rsating" } },
      { code: "E", name: { ru: "Educate — обучение", uz: "Educate — o‘rgatish" }, hint: { ru: "Объясните решение и как оно помогает", uz: "Yechimni va u qanday yordam berishini tushuntiring" } },
      { code: "S", name: { ru: "Stimulate — стимул", uz: "Stimulate — rag‘bat" }, hint: { ru: "Вызовите эмоцию и желание", uz: "His-tuyg‘u va istak uyg‘oting" } },
      { code: "T", name: { ru: "Transition — переход", uz: "Transition — o‘tish" }, hint: { ru: "Переведите из интереса в клиента", uz: "Qiziquvchini mijozga aylantiring" } },
    ],
  },
  {
    key: "SLAP",
    title: { ru: "Остановить — Заинтересовать — Действие — Покупка", uz: "To‘xtatish — Qaratish — Harakat — Xarid" },
    bestFor: { ru: "Импульсные покупки, баннеры, короткие объявления", uz: "Impulsiv xaridlar, bannerlar, qisqa e’lonlar" },
    steps: [
      { code: "S", name: { ru: "Stop — остановить", uz: "Stop — to‘xtatish" }, hint: { ru: "Прервите поток внимания", uz: "E’tibor oqimini to‘xtating" } },
      { code: "L", name: { ru: "Look — заинтересовать", uz: "Look — qaratish" }, hint: { ru: "Заставьте вчитаться: выгода, деталь", uz: "O‘qishga majbur qiling: foyda, tafsilot" } },
      { code: "A", name: { ru: "Act — действие", uz: "Act — harakat" }, hint: { ru: "Простой шаг: перейти, написать, позвонить", uz: "Oddiy qadam: o‘tish, yozish, qo‘ng‘iroq qilish" } },
      { code: "P", name: { ru: "Purchase — покупка", uz: "Purchase — xarid" }, hint: { ru: "Уберите барьеры к покупке", uz: "Xarid oldidagi to‘siqlarni olib tashlang" } },
    ],
  },
  {
    key: "STAR",
    title: { ru: "Ситуация — Задача — Действие — Результат", uz: "Vaziyat — Vazifa — Harakat — Natija" },
    bestFor: { ru: "Продажа через кейсы и истории успеха, ответы на собеседовании", uz: "Keys va muvaffaqiyat hikoyalari orqali sotish, suhbatdagi javoblar" },
    steps: [
      { code: "S", name: { ru: "Situation — ситуация", uz: "Situation — vaziyat" }, hint: { ru: "Контекст: кто клиент и что происходило", uz: "Kontekst: mijoz kim va nima bo‘lgan" } },
      { code: "T", name: { ru: "Task — задача", uz: "Task — vazifa" }, hint: { ru: "Какую задачу нужно было решить", uz: "Qaysi vazifani hal qilish kerak edi" } },
      { code: "A", name: { ru: "Action — действие", uz: "Action — harakat" }, hint: { ru: "Что конкретно было сделано", uz: "Aniq nima qilindi" } },
      { code: "R", name: { ru: "Result — результат", uz: "Result — natija" }, hint: { ru: "Измеримый итог в цифрах", uz: "Raqamlardagi o‘lchanadigan natija" } },
    ],
  },
  {
    key: "HSO",
    title: { ru: "Крючок — История — Предложение", uz: "Ilmoq — Hikoya — Taklif" },
    bestFor: { ru: "Видео, сторис, посты в соцсетях, вебинары", uz: "Video, storis, ijtimoiy tarmoq postlari, vebinarlar" },
    steps: [
      { code: "H", name: { ru: "Hook — крючок", uz: "Hook — ilmoq" }, hint: { ru: "Первая фраза, которая цепляет", uz: "E’tiborni tortadigan birinchi jumla" } },
      { code: "S", name: { ru: "Story — история", uz: "Story — hikoya" }, hint: { ru: "История, с которой клиент себя ассоциирует", uz: "Mijoz o‘zini bog‘laydigan hikoya" } },
      { code: "O", name: { ru: "Offer — предложение", uz: "Offer — taklif" }, hint: { ru: "Ясное предложение и следующий шаг", uz: "Aniq taklif va keyingi qadam" } },
    ],
  },
];

export const SPHERES: { key: string; label: L10n }[] = [
  { key: "retail", label: { ru: "Розничная торговля", uz: "Chakana savdo" } },
  { key: "realty", label: { ru: "Недвижимость", uz: "Ko‘chmas mulk" } },
  { key: "auto", label: { ru: "Автомобили", uz: "Avtomobillar" } },
  { key: "saas", label: { ru: "IT и SaaS", uz: "IT va SaaS" } },
  { key: "b2b", label: { ru: "B2B-оборудование", uz: "B2B uskunalar" } },
  { key: "medical", label: { ru: "Медицина и стоматология", uz: "Tibbiyot va stomatologiya" } },
  { key: "education", label: { ru: "Образование", uz: "Ta’lim" } },
  { key: "finance", label: { ru: "Банки и страхование", uz: "Bank va sug‘urta" } },
  { key: "telecom", label: { ru: "Телеком", uz: "Telekom" } },
  { key: "horeca", label: { ru: "Рестораны и отели", uz: "Restoran va mehmonxonalar" } },
  { key: "beauty", label: { ru: "Красота и здоровье", uz: "Go‘zallik va salomatlik" } },
  { key: "construction", label: { ru: "Строительство", uz: "Qurilish" } },
];

export const PERSONAS: { key: string; label: L10n; prompt: string }[] = [
  { key: "skeptical", label: { ru: "Скептичный", uz: "Shubhakor" }, prompt: "skeptical: doubts claims, asks for proof, numbers and guarantees, distrusts marketing words" },
  { key: "aggressive", label: { ru: "Агрессивный", uz: "Tajovuzkor" }, prompt: "aggressive: impatient, rude, interrupts, pushes on price, threatens to leave for competitors (no profanity)" },
  { key: "doubting", label: { ru: "Сомневающийся", uz: "Ikkilanuvchi" }, prompt: "hesitant: cannot decide, afraid of mistakes, needs reassurance, postpones decision, consults others" },
  { key: "interested", label: { ru: "Заинтересованный", uz: "Qiziquvchi" }, prompt: "interested: friendly, asks many detailed questions, compares options, ready to buy if convinced" },
];

export type SalesFormat = "dialog" | "objections" | "copywriting" | "presentation";
export type InterviewFormat = "free" | "quiz" | "simulation" | "case" | "bugfix";
export type Difficulty = "easy" | "medium" | "hard" | "auto";

export const SALES_FORMATS: { key: SalesFormat; label: L10n; desc: L10n }[] = [
  { key: "dialog", label: { ru: "Диалог с клиентом", uz: "Mijoz bilan muloqot" }, desc: { ru: "AI играет клиента, вы ведёте продажу до сделки", uz: "AI mijoz rolini o‘ynaydi, siz bitimgacha olib borasiz" } },
  { key: "objections", label: { ru: "Отработка возражений", uz: "E’tirozlar bilan ishlash" }, desc: { ru: "Серия возражений — на каждое свой ответ", uz: "E’tirozlar seriyasi — har biriga javob" } },
  { key: "copywriting", label: { ru: "Продающий текст", uz: "Sotuvchi matn" }, desc: { ru: "Пишете текст по брифу, AI проверяет методику", uz: "Brif bo‘yicha matn yozasiz, AI metodikani tekshiradi" } },
  { key: "presentation", label: { ru: "Презентация", uz: "Taqdimot" }, desc: { ru: "Презентуйте товар или услугу и ответьте на вопросы", uz: "Mahsulot yoki xizmatni taqdim eting va savollarga javob bering" } },
];

export const INTERVIEW_FORMATS: { key: InterviewFormat; label: L10n; desc: L10n }[] = [
  { key: "free", label: { ru: "Свободный ответ", uz: "Erkin javob" }, desc: { ru: "Вопрос — развёрнутый ответ — разбор", uz: "Savol — batafsil javob — tahlil" } },
  { key: "quiz", label: { ru: "Тест", uz: "Test" }, desc: { ru: "Варианты ответа и объяснение", uz: "Javob variantlari va izoh" } },
  { key: "simulation", label: { ru: "Симуляция собеседования", uz: "Suhbat simulyatsiyasi" }, desc: { ru: "Интервьюер задаёт уточняющие вопросы", uz: "Intervyuer aniqlashtiruvchi savollar beradi" } },
  { key: "case", label: { ru: "Практический кейс", uz: "Amaliy keys" }, desc: { ru: "Реальная рабочая задача", uz: "Haqiqiy ish vazifasi" } },
  { key: "bugfix", label: { ru: "Найди ошибку", uz: "Xatoni top" }, desc: { ru: "Решение с ошибками — найдите и исправьте", uz: "Xatoli yechim — toping va tuzating" } },
];

export const DIFFICULTIES: { key: Difficulty; label: L10n }[] = [
  { key: "auto", label: { ru: "Адаптивно", uz: "Moslashuvchan" } },
  { key: "easy", label: { ru: "Базовый", uz: "Boshlang‘ich" } },
  { key: "medium", label: { ru: "Средний", uz: "O‘rta" } },
  { key: "hard", label: { ru: "Сложный", uz: "Murakkab" } },
];

export interface Specialization { key: string; label: L10n; skills: string[] }
export interface Direction { key: string; label: L10n; specs: Specialization[] }

export const DIRECTIONS: Direction[] = [
  {
    key: "dev", label: { ru: "Разработка", uz: "Dasturlash" },
    specs: [
      { key: "frontend", label: { ru: "Frontend", uz: "Frontend" }, skills: ["JavaScript", "TypeScript", "React", "CSS/вёрстка", "Браузер и сеть", "Производительность", "Тестирование"] },
      { key: "backend", label: { ru: "Backend", uz: "Backend" }, skills: ["Node.js", "Python", "SQL", "REST/API", "Архитектура", "Кэширование", "Безопасность"] },
      { key: "mobile", label: { ru: "Мобильная разработка", uz: "Mobil dasturlash" }, skills: ["Kotlin/Android", "Swift/iOS", "Flutter", "React Native", "Жизненный цикл", "Офлайн и хранение"] },
      { key: "devops", label: { ru: "DevOps", uz: "DevOps" }, skills: ["Linux", "Docker", "Kubernetes", "CI/CD", "Мониторинг", "Облака"] },
      { key: "qa", label: { ru: "QA / Тестирование", uz: "QA / Testlash" }, skills: ["Тест-дизайн", "Баг-репорты", "Автотесты", "API-тестирование", "SQL"] },
      { key: "data", label: { ru: "Data Science / Аналитика", uz: "Data Science / Tahlil" }, skills: ["Python", "SQL", "Статистика", "Машинное обучение", "A/B-тесты", "Визуализация"] },
    ],
  },
  {
    key: "product", label: { ru: "Продукт и управление", uz: "Mahsulot va boshqaruv" },
    specs: [
      { key: "pm", label: { ru: "Product Manager", uz: "Product Manager" }, skills: ["Метрики", "Исследования", "Приоритизация", "Roadmap", "Юнит-экономика"] },
      { key: "project", label: { ru: "Project Manager", uz: "Project Manager" }, skills: ["Планирование", "Риски", "Scrum/Kanban", "Коммуникации", "Бюджет"] },
    ],
  },
  {
    key: "design", label: { ru: "Дизайн", uz: "Dizayn" },
    specs: [{ key: "uxui", label: { ru: "UX/UI-дизайнер", uz: "UX/UI dizayner" }, skills: ["UX-исследования", "Прототипирование", "Дизайн-системы", "Figma", "Юзабилити"] }],
  },
  {
    key: "marketing", label: { ru: "Маркетинг", uz: "Marketing" },
    specs: [
      { key: "digital", label: { ru: "Digital-маркетолог", uz: "Digital marketolog" }, skills: ["Таргетинг", "Контекстная реклама", "Воронки", "Аналитика", "Unit-экономика"] },
      { key: "smm", label: { ru: "SMM-специалист", uz: "SMM mutaxassis" }, skills: ["Контент-план", "Копирайтинг", "Охваты", "Комьюнити", "Работа с блогерами"] },
    ],
  },
  {
    key: "sales", label: { ru: "Продажи", uz: "Sotuv" },
    specs: [
      { key: "b2b", label: { ru: "Менеджер B2B-продаж", uz: "B2B sotuv menejeri" }, skills: ["Холодные звонки", "Возражения", "Переговоры", "CRM", "Воронка продаж"] },
      { key: "retail", label: { ru: "Продавец-консультант", uz: "Sotuvchi-maslahatchi" }, skills: ["Выявление потребностей", "Презентация", "Допродажи", "Сервис"] },
    ],
  },
  {
    key: "finance", label: { ru: "Финансы", uz: "Moliya" },
    specs: [
      { key: "accountant", label: { ru: "Бухгалтер", uz: "Buxgalter" }, skills: ["Первичка", "Налоги", "Отчётность", "1С", "МСФО"] },
      { key: "analyst", label: { ru: "Финансовый аналитик", uz: "Moliyaviy tahlilchi" }, skills: ["Финмоделирование", "Excel", "Оценка инвестиций", "Отчётность", "Бюджетирование"] },
    ],
  },
  {
    key: "hr", label: { ru: "HR", uz: "HR" },
    specs: [{ key: "recruiter", label: { ru: "Рекрутер", uz: "Rekruter" }, skills: ["Поиск кандидатов", "Интервью", "Оценка компетенций", "Онбординг", "HR-аналитика"] }],
  },
  {
    key: "support", label: { ru: "Клиентский сервис", uz: "Mijozlarga xizmat" },
    specs: [{ key: "cs", label: { ru: "Специалист поддержки", uz: "Qo‘llab-quvvatlash mutaxassisi" }, skills: ["Работа с жалобами", "Эмпатия", "Скрипты", "SLA", "Тикет-системы"] }],
  },
];

export function findMethodology(key?: string) {
  return METHODOLOGIES.find((m) => m.key === key);
}
export function findSpec(direction?: string, spec?: string) {
  const d = DIRECTIONS.find((x) => x.key === direction);
  return { direction: d, spec: d?.specs.find((s) => s.key === spec) };
}
export function l(v: L10n | undefined, loc: Locale) {
  return v ? v[loc] ?? v.ru : "";
}
