import type { L10n, MethodologyKey } from "./catalog";

export interface MethodArticle {
  intro: L10n;
  example: { product: L10n; parts: { code: string; text: L10n }[] };
  mistakes: L10n[];
}

export const METHOD_ARTICLES: Record<MethodologyKey, MethodArticle> = {
  PAS: {
    intro: { ru: "PAS — самая короткая формула убеждения: сначала клиент узнаёт свою проблему, затем ощущает её цену, и только потом слышит о решении. Работает, когда боль клиента понятна и измерима.", uz: "PAS — eng qisqa ishontirish formulasi: avval mijoz o‘z muammosini taniydi, keyin uning narxini his qiladi va shundan keyingina yechim haqida eshitadi. Mijoz og‘rig‘i aniq va o‘lchanadigan bo‘lsa, yaxshi ishlaydi." },
    example: {
      product: { ru: "CRM для небольшого магазина", uz: "Kichik do‘kon uchun CRM" },
      parts: [
        { code: "P", text: { ru: "Заявки из Instagram и Telegram теряются между перепиской и блокнотом.", uz: "Instagram va Telegramdan kelgan buyurtmalar yozishmalar va daftar orasida yo‘qoladi." } },
        { code: "A", text: { ru: "Каждый пятый клиент не получает ответа вовремя и уходит к конкуренту — это до 20% выручки в месяц.", uz: "Har beshinchi mijoz o‘z vaqtida javob olmaydi va raqobatchiga ketadi — bu oyiga tushumning 20% gacha." } },
        { code: "S", text: { ru: "Наша CRM собирает все заявки в одно окно и напоминает об ответе. Подключим за день — оставьте номер, покажем на ваших данных.", uz: "Bizning CRM barcha buyurtmalarni bitta oynaga yig‘adi va javob berishni eslatadi. Bir kunda ulaymiz — raqamingizni qoldiring, sizning ma’lumotlaringizda ko‘rsatamiz." } },
      ],
    },
    mistakes: [
      { ru: "Начинать с продукта, а не с проблемы", uz: "Muammodan emas, mahsulotdan boshlash" },
      { ru: "Пугать без цифр и конкретики — усиление становится манипуляцией", uz: "Raqam va aniqliksiz qo‘rqitish — kuchaytirish manipulyatsiyaga aylanadi" },
      { ru: "Не давать следующего шага после решения", uz: "Yechimdan keyin keyingi qadamni bermaslik" },
    ],
  },
  AIDA: {
    intro: { ru: "AIDA описывает путь внимания клиента: зацепить, удержать интерес, вызвать желание и подвести к действию. Универсальна для рекламы, презентаций и первого контакта.", uz: "AIDA mijoz e’tiborining yo‘lini tasvirlaydi: jalb qilish, qiziqishni ushlab turish, istak uyg‘otish va harakatga olib kelish. Reklama, taqdimot va birinchi aloqa uchun universal." },
    example: {
      product: { ru: "Курсы английского для IT-специалистов", uz: "IT mutaxassislar uchun ingliz tili kurslari" },
      parts: [
        { code: "A", text: { ru: "Вакансии с английским в IT платят в среднем на 40% больше.", uz: "IT’da ingliz tili talab qilinadigan vakansiyalar o‘rtacha 40% ko‘proq to‘laydi." } },
        { code: "I", text: { ru: "Мы учим не грамматике, а тому, что нужно на работе: созвоны, код-ревью, переписка с заказчиком.", uz: "Biz grammatikani emas, ishda kerak bo‘lgan narsani o‘rgatamiz: qo‘ng‘iroqlar, kod-revyu, buyurtmachi bilan yozishma." } },
        { code: "D", text: { ru: "Через 3 месяца 8 из 10 выпускников проходят техническое интервью на английском.", uz: "3 oydan keyin 10 bitiruvchidan 8 tasi ingliz tilida texnik intervyudan o‘tadi." } },
        { code: "A", text: { ru: "Запишитесь на бесплатный пробный урок до пятницы — осталось 6 мест.", uz: "Jumagacha bepul sinov darsiga yoziling — 6 ta joy qoldi." } },
      ],
    },
    mistakes: [
      { ru: "Слабый первый экран — без внимания остальное не прочитают", uz: "Kuchsiz birinchi jumla — e’tiborsiz qolganini o‘qishmaydi" },
      { ru: "Перескакивать с внимания сразу к действию", uz: "Diqqatdan to‘g‘ridan-to‘g‘ri harakatga sakrash" },
      { ru: "Размытый призыв: «обращайтесь» вместо конкретного шага", uz: "Noaniq chaqiriq: aniq qadam o‘rniga «murojaat qiling»" },
    ],
  },
  BAB: {
    intro: { ru: "BAB строится на контрасте: как живёт клиент сейчас, как мог бы жить и что его туда приведёт. Хорош в письмах и кейсах, где важна трансформация.", uz: "BAB kontrastga asoslanadi: mijoz hozir qanday yashaydi, qanday yashashi mumkin va uni u yerga nima olib boradi. O‘zgarish muhim bo‘lgan xat va keyslarda yaxshi." },
    example: {
      product: { ru: "Сервис онлайн-записи для салона красоты", uz: "Go‘zallik saloni uchun onlayn yozilish xizmati" },
      parts: [
        { code: "B", text: { ru: "Администратор весь день отвечает на звонки, а мастера простаивают из-за пустых окон.", uz: "Administrator kun bo‘yi qo‘ng‘iroqlarga javob beradi, ustalar esa bo‘sh vaqtlar tufayli ishsiz turadi." } },
        { code: "A", text: { ru: "Клиенты записываются сами в любое время, получают напоминание, а расписание заполнено на неделю вперёд.", uz: "Mijozlar istalgan vaqtda o‘zlari yoziladi, eslatma oladi, jadval esa bir hafta oldindan to‘la." } },
        { code: "B", text: { ru: "Онлайн-запись подключается к вашему Instagram за 15 минут, первый месяц бесплатно.", uz: "Onlayn yozilish Instagram’ingizga 15 daqiqada ulanadi, birinchi oy bepul." } },
      ],
    },
    mistakes: [
      { ru: "«После» описано абстрактно, без картинки", uz: "«Keyin» abstrakt, tasvirsiz tasvirlangan" },
      { ru: "Мост не объясняет, как именно продукт меняет ситуацию", uz: "Ko‘prik mahsulot vaziyatni qanday o‘zgartirishini tushuntirmaydi" },
    ],
  },
  "4P": {
    intro: { ru: "4P (Picture, Promise, Prove, Push) усиливает обещание доказательствами. Подходит для коммерческих предложений, где клиенту нужно поверить в результат.", uz: "4P (Picture, Promise, Prove, Push) va’dani dalillar bilan mustahkamlaydi. Mijoz natijaga ishonishi kerak bo‘lgan tijorat takliflari uchun mos." },
    example: {
      product: { ru: "Солнечные панели для частного дома", uz: "Xususiy uy uchun quyosh panellari" },
      parts: [
        { code: "P", text: { ru: "Представьте: летом кондиционер работает весь день, а счёт за свет — почти ноль.", uz: "Tasavvur qiling: yozda konditsioner kun bo‘yi ishlaydi, elektr hisobi esa deyarli nol." } },
        { code: "P", text: { ru: "Станция на 5 кВт покрывает до 80% потребления дома.", uz: "5 kVt stansiya uy iste’molining 80% gacha qismini qoplaydi." } },
        { code: "P", text: { ru: "Уже 340 семей в регионе; окупаемость по их счетам — 4 года. Гарантия на панели 25 лет.", uz: "Viloyatda allaqachon 340 oila; ularning hisoblari bo‘yicha o‘zini oqlash — 4 yil. Panellarga 25 yil kafolat." } },
        { code: "P", text: { ru: "Бесплатный выезд инженера на этой неделе — запишитесь сегодня.", uz: "Shu hafta muhandisning bepul tashrifi — bugun yoziling." } },
      ],
    },
    mistakes: [
      { ru: "Обещание без доказательств", uz: "Dalilsiz va’da" },
      { ru: "Доказательства общие («мы лучшие»), а не проверяемые", uz: "Dalillar umumiy («biz eng yaxshimiz»), tekshiriladigan emas" },
    ],
  },
  "4U": {
    intro: { ru: "4U — чек-лист для заголовков и первых фраз: польза, срочность, уникальность и конкретика. Сильный заголовок содержит минимум три «U».", uz: "4U — sarlavha va birinchi jumlalar uchun chek-list: foyda, shoshilinchlik, noyoblik va aniqlik. Kuchli sarlavhada kamida uchta «U» bo‘ladi." },
    example: {
      product: { ru: "Интенсив по Excel", uz: "Excel bo‘yicha intensiv" },
      parts: [
        { code: "U1", text: { ru: "Сводные таблицы и отчёты без рутины", uz: "Rutinasiz yig‘ma jadvallar va hisobotlar" } },
        { code: "U2", text: { ru: "— старт в понедельник", uz: "— dushanba kuni boshlanadi" } },
        { code: "U3", text: { ru: "на ваших реальных рабочих файлах", uz: "sizning haqiqiy ish fayllaringizda" } },
        { code: "U4", text: { ru: "за 5 вечеров по 90 минут", uz: "90 daqiqadan 5 kechada" } },
      ],
    },
    mistakes: [
      { ru: "Ложная срочность, которой нет на самом деле", uz: "Aslida mavjud bo‘lmagan soxta shoshilinchlik" },
      { ru: "Перегруз: все четыре «U» в одной длинной фразе", uz: "Ortiqcha yuklama: to‘rtta «U» bitta uzun jumlada" },
    ],
  },
  FAB: {
    intro: { ru: "FAB переводит характеристики на язык выгод: свойство → чем оно лучше → что это даёт клиенту. Главный инструмент презентации товара.", uz: "FAB xususiyatlarni foyda tiliga o‘giradi: xususiyat → nimasi yaxshi → bu mijozga nima beradi. Mahsulot taqdimotining asosiy vositasi." },
    example: {
      product: { ru: "Ноутбук для дизайнера", uz: "Dizayner uchun noutbuk" },
      parts: [
        { code: "F", text: { ru: "Экран с охватом 100% DCI-P3.", uz: "100% DCI-P3 qamrovli ekran." } },
        { code: "A", text: { ru: "Цвета точнее, чем у обычных офисных матриц.", uz: "Ranglar oddiy ofis matritsalariga qaraganda aniqroq." } },
        { code: "B", text: { ru: "Макет на печати будет выглядеть так же, как на экране — меньше переделок для заказчика.", uz: "Maket bosmada ekrandagidek ko‘rinadi — buyurtmachi uchun kamroq qayta ishlash." } },
      ],
    },
    mistakes: [
      { ru: "Перечислять характеристики без выгод", uz: "Foydasiz xususiyatlarni sanab o‘tish" },
      { ru: "Выгода не связана с задачей конкретного клиента", uz: "Foyda aniq mijoz vazifasi bilan bog‘lanmagan" },
    ],
  },
  ACCA: {
    intro: { ru: "ACCA ведёт клиента от осознания к действию через понимание и убеждённость. Нужна, когда продукт сложный или новый и его сначала надо объяснить.", uz: "ACCA mijozni anglashdan harakatga tushunish va ishonch orqali olib boradi. Mahsulot murakkab yoki yangi bo‘lib, avval uni tushuntirish kerak bo‘lganda kerak." },
    example: {
      product: { ru: "Система предиктивного обслуживания станков", uz: "Dastgohlarga bashoratli xizmat ko‘rsatish tizimi" },
      parts: [
        { code: "A", text: { ru: "Внеплановый простой линии стоит заводу до 2 млн сумов в час.", uz: "Liniyaning rejadan tashqari to‘xtashi zavodga soatiga 2 mln so‘mgacha tushadi." } },
        { code: "C", text: { ru: "Датчики вибрации замечают износ подшипника за 2–3 недели до поломки.", uz: "Tebranish datchiklari podshipnik yeyilishini buzilishdan 2–3 hafta oldin sezadi." } },
        { code: "C", text: { ru: "На пилоте у соседнего завода простои сократились на 37% за квартал.", uz: "Qo‘shni zavoddagi pilotda bir chorakda to‘xtashlar 37% ga qisqardi." } },
        { code: "A", text: { ru: "Предлагаем пилот на одной линии на месяц — решение по итогам цифр.", uz: "Bir liniyada bir oylik pilotni taklif qilamiz — qaror raqamlar natijasida." } },
      ],
    },
    mistakes: [
      { ru: "Пропустить этап понимания и сразу убеждать", uz: "Tushunish bosqichini o‘tkazib yuborib, darhol ishontirish" },
      { ru: "Слишком технический язык для лица, принимающего решение", uz: "Qaror qabul qiluvchi uchun haddan tashqari texnik til" },
    ],
  },
  PASTOR: {
    intro: { ru: "PASTOR — развёрнутая версия PAS для длинных текстов: добавляет историю, трансформацию с отзывами и чёткий оффер.", uz: "PASTOR — uzun matnlar uchun PAS ning kengaytirilgan versiyasi: hikoya, sharhlar bilan o‘zgarish va aniq taklif qo‘shadi." },
    example: {
      product: { ru: "Онлайн-курс по финансовой грамотности", uz: "Moliyaviy savodxonlik onlayn kursi" },
      parts: [
        { code: "P", text: { ru: "Зарплата заканчивается раньше месяца.", uz: "Maosh oy tugashidan oldin tugaydi." } },
        { code: "A", text: { ru: "Без подушки любой ремонт машины превращается в кредит под 30%.", uz: "Jamg‘armasiz har qanday mashina ta’miri 30% li kreditga aylanadi." } },
        { code: "S", text: { ru: "Азиз два года жил в долгах, пока не начал вести бюджет по системе «50/30/20».", uz: "Aziz «50/30/20» tizimi bo‘yicha byudjet yuritishni boshlaguncha ikki yil qarzda yashadi." } },
        { code: "T", text: { ru: "Через полгода у него подушка в 3 зарплаты; похожие истории — у 1 200 выпускников.", uz: "Yarim yildan keyin uning 3 oylik maosh miqdorida jamg‘armasi bor; o‘xshash hikoyalar — 1 200 bitiruvchida." } },
        { code: "O", text: { ru: "6 недель, шаблоны бюджета и разборы — 490 000 сумов.", uz: "6 hafta, byudjet shablonlari va tahlillar — 490 000 so‘m." } },
        { code: "R", text: { ru: "Нажмите «Записаться» — первая неделя бесплатно.", uz: "«Yozilish» tugmasini bosing — birinchi hafta bepul." } },
      ],
    },
    mistakes: [
      { ru: "История без героя, с которым клиент себя ассоциирует", uz: "Mijoz o‘zini bog‘laydigan qahramonsiz hikoya" },
      { ru: "Оффер не раскрывает, что именно входит в цену", uz: "Taklif narxga aynan nima kirishini ochmaydi" },
    ],
  },
  QUEST: {
    intro: { ru: "QUEST — формула консультативной продажи: отсеять «не своих», показать понимание, обучить, вдохновить и перевести в клиента.", uz: "QUEST — maslahatli sotuv formulasi: «o‘zimiznikilar emas»ni saralash, tushunishni ko‘rsatish, o‘rgatish, ilhomlantirish va mijozga aylantirish." },
    example: {
      product: { ru: "Бухгалтерский аутсорсинг", uz: "Buxgalteriya autsorsingi" },
      parts: [
        { code: "Q", text: { ru: "Если у вас ООО на упрощёнке и до 20 сотрудников —", uz: "Agar sizda soddalashtirilgan tizimdagi MChJ va 20 tagacha xodim bo‘lsa —" } },
        { code: "U", text: { ru: "вы знаете, как сложно найти бухгалтера, который не уйдёт перед сдачей отчётов.", uz: "hisobot topshirishdan oldin ketib qolmaydigan buxgalter topish qanchalik qiyinligini bilasiz." } },
        { code: "E", text: { ru: "Команда из трёх специалистов ведёт вас вместе: отпуск или болезнь одного не останавливает учёт.", uz: "Uch mutaxassisdan iborat jamoa sizni birga yuritadi: birining ta’tili yoki kasalligi hisobni to‘xtatmaydi." } },
        { code: "S", text: { ru: "Никаких штрафов за просрочку — мы берём их на себя по договору.", uz: "Kechikish uchun jarimalar yo‘q — shartnoma bo‘yicha ularni o‘z zimmamizga olamiz." } },
        { code: "T", text: { ru: "Пришлите последнюю отчётность — бесплатно проверим ошибки за 2 дня.", uz: "Oxirgi hisobotni yuboring — 2 kunda xatolarni bepul tekshiramiz." } },
      ],
    },
    mistakes: [
      { ru: "Нет квалификации — текст обращается «ко всем»", uz: "Saralash yo‘q — matn «hammaga» qaratilgan" },
      { ru: "Обучающая часть превращается в лекцию без связи с клиентом", uz: "O‘rgatuvchi qism mijoz bilan bog‘liqsiz ma’ruzaga aylanadi" },
    ],
  },
  SLAP: {
    intro: { ru: "SLAP — формула для импульсных решений: остановить, заставить посмотреть, побудить к действию и снять барьеры к покупке.", uz: "SLAP — impulsiv qarorlar uchun formula: to‘xtatish, qarashga majbur qilish, harakatga undash va xarid oldidagi to‘siqlarni olib tashlash." },
    example: {
      product: { ru: "Доставка обедов в офис", uz: "Ofisga tushlik yetkazib berish" },
      parts: [
        { code: "S", text: { ru: "Опять пропустили обед?", uz: "Yana tushlikni o‘tkazib yubordingizmi?" } },
        { code: "L", text: { ru: "Горячий бизнес-ланч за 35 000 сумов — у вашей двери через 30 минут.", uz: "35 000 so‘mlik issiq biznes-lanch — 30 daqiqada eshigingiz oldida." } },
        { code: "A", text: { ru: "Закажите в Telegram-боте в два нажатия.", uz: "Telegram-botda ikki bosishda buyurtma bering." } },
        { code: "P", text: { ru: "Оплата при получении, первая доставка бесплатно.", uz: "Qabul qilganda to‘lov, birinchi yetkazib berish bepul." } },
      ],
    },
    mistakes: [
      { ru: "Сложный путь к покупке убивает импульс", uz: "Xaridga murakkab yo‘l impulsni o‘ldiradi" },
      { ru: "Использовать SLAP для дорогих продуктов с долгим решением", uz: "SLAP ni uzoq qaror talab qiladigan qimmat mahsulotlar uchun ishlatish" },
    ],
  },
  STAR: {
    intro: { ru: "STAR (Situation, Task, Action, Result) — структура истории успеха. В продажах это кейс клиента, на собеседовании — рассказ о своём опыте. Ключ — измеримый результат.", uz: "STAR (Situation, Task, Action, Result) — muvaffaqiyat hikoyasi tuzilmasi. Sotuvda bu mijoz keysi, suhbatda — o‘z tajribangiz haqida hikoya. Kalit — o‘lchanadigan natija." },
    example: {
      product: { ru: "Кейс внедрения CRM в сети аптек", uz: "Dorixonalar tarmog‘ida CRM joriy etish keysi" },
      parts: [
        { code: "S", text: { ru: "Сеть из 12 аптек теряла повторных клиентов — карты лояльности были бумажными.", uz: "12 ta dorixonadan iborat tarmoq takroriy mijozlarni yo‘qotayotgan edi — sodiqlik kartalari qog‘ozda edi." } },
        { code: "T", text: { ru: "Нужно было за квартал поднять долю повторных покупок.", uz: "Bir chorakda takroriy xaridlar ulushini oshirish kerak edi." } },
        { code: "A", text: { ru: "Мы перевели карты в CRM, настроили SMS о пополнении лекарств и обучили фармацевтов.", uz: "Kartalarni CRM ga o‘tkazdik, dori to‘ldirish haqida SMS sozladik va farmatsevtlarni o‘qitdik." } },
        { code: "R", text: { ru: "Повторные покупки выросли с 31% до 46% за 3 месяца.", uz: "Takroriy xaridlar 3 oyda 31% dan 46% gacha o‘sdi." } },
      ],
    },
    mistakes: [
      { ru: "Результат без цифр («стало лучше»)", uz: "Raqamsiz natija («yaxshiroq bo‘ldi»)" },
      { ru: "Действия описаны от «мы», а не от вашей роли (на собеседовании)", uz: "Harakatlar sizning rolingizdan emas, «biz» nomidan tasvirlangan (suhbatda)" },
    ],
  },
  HSO: {
    intro: { ru: "HSO (Hook, Story, Offer) — формула контента: крючок удерживает внимание, история создаёт доверие, оффер превращает интерес в действие.", uz: "HSO (Hook, Story, Offer) — kontent formulasi: ilmoq e’tiborni ushlab turadi, hikoya ishonch yaratadi, taklif qiziqishni harakatga aylantiradi." },
    example: {
      product: { ru: "Фитнес-клуб у дома", uz: "Uy yonidagi fitnes-klub" },
      parts: [
        { code: "H", text: { ru: "Я купил абонемент в зал 4 раза — и ни разу не дошёл дальше второй недели.", uz: "Men zalga 4 marta abonement oldim — va hech qachon ikkinchi haftadan nariga o‘tmadim." } },
        { code: "S", text: { ru: "Всё изменилось, когда тренер стал писать мне перед каждой тренировкой и составил план на 20 минут.", uz: "Murabbiy har bir mashg‘ulotdan oldin menga yoza boshlaganida va 20 daqiqalik reja tuzganida hammasi o‘zgardi." } },
        { code: "O", text: { ru: "В нашем клубе так работает каждый абонемент. Первая неделя — 0 сумов, ссылка в профиле.", uz: "Bizning klubda har bir abonement shunday ishlaydi. Birinchi hafta — 0 so‘m, havola profilda." } },
      ],
    },
    mistakes: [
      { ru: "Крючок обещает то, чего нет в истории", uz: "Ilmoq hikoyada yo‘q narsani va’da qiladi" },
      { ru: "История без связи с оффером", uz: "Taklif bilan bog‘lanmagan hikoya" },
    ],
  },
};

export interface Guide {
  slug: string;
  title: L10n;
  lead: L10n;
  sections: { title: L10n; body: L10n }[];
}

export const GUIDES: Guide[] = [
  {
    slug: "interview-star",
    title: { ru: "Как отвечать на поведенческие вопросы", uz: "Xulq-atvor savollariga qanday javob berish" },
    lead: { ru: "Вопросы «расскажите о случае, когда…» проверяют реальный опыт. Лучшая структура ответа — STAR.", uz: "«…bo‘lgan holat haqida aytib bering» savollari haqiqiy tajribani tekshiradi. Eng yaxshi javob tuzilmasi — STAR." },
    sections: [
      { title: { ru: "Структура", uz: "Tuzilma" }, body: { ru: "Ситуация — 1–2 предложения контекста. Задача — за что отвечали лично вы. Действие — 3–4 конкретных шага от первого лица. Результат — цифра и вывод, что вы сделали бы иначе.", uz: "Vaziyat — 1–2 jumla kontekst. Vazifa — shaxsan siz nima uchun javobgar edingiz. Harakat — birinchi shaxsdan 3–4 aniq qadam. Natija — raqam va nimani boshqacha qilgan bo‘lardingiz degan xulosa." } },
      { title: { ru: "Длина", uz: "Uzunlik" }, body: { ru: "Оптимально 1,5–2 минуты. Большая часть времени — на действия, а не на контекст.", uz: "Optimal 1,5–2 daqiqa. Vaqtning katta qismi kontekstga emas, harakatlarga." } },
      { title: { ru: "Заготовки", uz: "Tayyorgarlik" }, body: { ru: "Подготовьте 5–6 историй: успех, провал, конфликт, сложный дедлайн, инициатива, обучение новому. Каждая подходит к нескольким вопросам.", uz: "5–6 ta hikoya tayyorlang: muvaffaqiyat, muvaffaqiyatsizlik, nizo, qiyin muddat, tashabbus, yangi narsani o‘rganish. Har biri bir nechta savolga mos keladi." } },
    ],
  },
  {
    slug: "interview-formats",
    title: { ru: "Пять форматов собеседования", uz: "Suhbatning beshta formati" },
    lead: { ru: "Что проверяет каждый формат тренажёра и как к нему готовиться.", uz: "Trenajyorning har bir formati nimani tekshiradi va unga qanday tayyorlanish kerak." },
    sections: [
      { title: { ru: "Свободный ответ", uz: "Erkin javob" }, body: { ru: "Проверяет глубину знаний. Начинайте с короткого определения, затем объясните, как это работает, и приведите пример из практики.", uz: "Bilim chuqurligini tekshiradi. Qisqa ta’rifdan boshlang, keyin qanday ishlashini tushuntiring va amaliyotdan misol keltiring." } },
      { title: { ru: "Тест", uz: "Test" }, body: { ru: "Проверяет точность. Сначала отбросьте заведомо неверные варианты, затем сравните оставшиеся по ключевому отличию.", uz: "Aniqlikni tekshiradi. Avval aniq noto‘g‘ri variantlarni chiqarib tashlang, keyin qolganlarini asosiy farq bo‘yicha solishtiring." } },
      { title: { ru: "Симуляция", uz: "Simulyatsiya" }, body: { ru: "Интервьюер переспрашивает о самом слабом месте ответа. Не спорьте с уточнением — признайте пробел и покажите, как бы вы его закрыли.", uz: "Intervyuer javobning eng zaif joyi haqida qayta so‘raydi. Aniqlashtirish bilan bahslashmang — bo‘shliqni tan oling va uni qanday yopishingizni ko‘rsating." } },
      { title: { ru: "Кейс", uz: "Keys" }, body: { ru: "Проговорите допущения, разбейте задачу на части, оцените риски и предложите измеримый результат. Структура важнее «правильного» ответа.", uz: "Taxminlarni ayting, vazifani qismlarga bo‘ling, xavflarni baholang va o‘lchanadigan natija taklif qiling. Tuzilma «to‘g‘ri» javobdan muhimroq." } },
      { title: { ru: "Поиск ошибок", uz: "Xatolarni topish" }, body: { ru: "Читайте решение построчно, проверьте граничные случаи, безопасность и формулы. Для каждой ошибки укажите: где, почему ошибка и как исправить.", uz: "Yechimni qatorma-qator o‘qing, chegaraviy holatlar, xavfsizlik va formulalarni tekshiring. Har bir xato uchun ko‘rsating: qayerda, nega xato va qanday tuzatish kerak." } },
    ],
  },
  {
    slug: "objections",
    title: { ru: "Работа с возражениями", uz: "E’tirozlar bilan ishlash" },
    lead: { ru: "Универсальный алгоритм, который сочетается с любой методикой.", uz: "Har qanday metodika bilan mos keladigan universal algoritm." },
    sections: [
      { title: { ru: "1. Выслушать и присоединиться", uz: "1. Tinglash va qo‘shilish" }, body: { ru: "Не перебивайте. Признайте право клиента на сомнение: «Понимаю, цена — важный критерий».", uz: "Gapni bo‘lmang. Mijozning shubhaga haqqini tan oling: «Tushunaman, narx — muhim mezon»." } },
      { title: { ru: "2. Уточнить", uz: "2. Aniqlashtirish" }, body: { ru: "Выясните, что стоит за возражением: «С чем сравниваете?», «Что кроме цены важно?». Часто «дорого» означает «не вижу ценности».", uz: "E’tiroz ortida nima turganini aniqlang: «Nima bilan solishtiryapsiz?», «Narxdan tashqari nima muhim?». Ko‘pincha «qimmat» «qiymatni ko‘rmayapman» degani." } },
      { title: { ru: "3. Аргументировать", uz: "3. Asoslash" }, body: { ru: "Ответьте на истинную причину выгодами и доказательствами (FAB, кейс по STAR).", uz: "Haqiqiy sababga foyda va dalillar bilan javob bering (FAB, STAR bo‘yicha keys)." } },
      { title: { ru: "4. Проверить и закрыть", uz: "4. Tekshirish va yopish" }, body: { ru: "«Это снимает вопрос?» — и сразу следующий шаг: встреча, тест, счёт.", uz: "«Bu savolni yopadimi?» — va darhol keyingi qadam: uchrashuv, sinov, hisob." } },
    ],
  },
];
