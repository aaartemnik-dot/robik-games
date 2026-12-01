/* =====================================================================
   ВСЁ СОДЕРЖИМОЕ САЙТА — ЗДЕСЬ. Правь этот файл и загружай сайт заново.

   ▸ Новая игра:   положи её в папку  games/<id>/index.html
                   и добавь объект в GAMES.
   ▸ Новость:      добавь объект В НАЧАЛО списка NEWS. У каждой новости
                   должен быть свой уникальный id — по нему сайт
                   понимает, что новость новая, и показывает её
                   посетителям с колокольчиком 🔔.
   ▸ Обложка и трейлер: положи кадры игры (.jpg) в media/<id>/ и
                   перечисли их в поле media. Первый кадр — обложка.
   ▸ Скоро:        список будущих обновлений с прогрессом (0–100).
   ===================================================================== */

window.SITE = {
  title: "Игры Робика",
  tagline: "Небольшие игры, которые я делаю сам. Работают прямо в браузере, без установки и регистрации.",
  featured: "day-city", // id игры для большого баннера наверху
  // Каналы с новостями игр (кнопки на сайте)
  max: "https://max.ru/join/UaPUQ2AF6-SZJd1f6csbJUfQSeixj6hW9tbetxnV3Gw",
  telegram: "https://t.me/fjfjf64",
  tiktok: "https://www.tiktok.com/@extrim_ai",
};

window.GAMES = [
  {
    id: "day-city",
    title: "Day City",
    desc: "Гоняй по городу на машине: сюжет, заезды с соперником и свободная езда. Скоро — онлайн-гонки 1 на 1 с другом.",
    tags: ["Гонки", "3D"],
    emoji: "🏎️", deco: ["🏙️", "🚦", "💨"],
    colors: ["#ff8a3d", "#ff2e63"],
    cover: "media/day-city/cover-3.jpg", // обложка на сайте
    trailer: "media/day-city/trailer.mp4",
    media: ["media/day-city/1.jpg", "media/day-city/2.jpg", "media/day-city/3.jpg", "media/day-city/4.jpg", "media/day-city/5.jpg"], // 1-й кадр — обложка, остальные — трейлер
    version: "бета",
    device: "all",          // "pc" — компьютер, "all" — телефон и компьютер
  },
  {
    id: "warsim",
    title: "WarSim: городской бой",
    desc: "Бой в разрушаемом городе: солдаты с физикой тел, умный ИИ, медики и танки. Игра для Windows — скачай и играй.",
    tags: ["Шутер", "3D", "Windows"],
    emoji: "🪖", deco: ["💥", "🏚️", "🛡️"],
    colors: ["#ff8a3d", "#c2402a"],
    cover: "media/warsim/cover-1.jpg",
    media: ["media/warsim/1.jpg", "media/warsim/2.jpg", "media/warsim/3.jpg", "media/warsim/4.jpg"],
    version: "скачать",
    device: "pc",
  },
  {
    id: "war-of-island",
    title: "Армия: Война с высоты",
    desc: "Собирай армию, улучшай бойцов и освобождай остров. Ракетные удары, боссы и битвы за земли Запада.",
    tags: ["Стратегия"],
    emoji: "⚔️", deco: ["🏝️", "🚀", "🛡️"],
    colors: ["#2f80ed", "#00c9a7"],
    cover: "media/war-of-island/cover-2.jpg", // обложка на сайте
    trailer: "media/war-of-island/trailer.mp4",
    media: ["media/war-of-island/1.jpg", "media/war-of-island/2.jpg", "media/war-of-island/3.jpg", "media/war-of-island/4.jpg"], // 1-й кадр — обложка, остальные — трейлер
    version: "v32",
    device: "all",
  },
  {
    id: "my-city",
    title: "Мой город",
    desc: "Строй свой 3D-город: дороги, дома и общественный транспорт. Можно играть вдвоём с другом и снимать таймлапс.",
    tags: ["Строительство", "3D", "2 игрока"],
    emoji: "🏗️", deco: ["🏘️", "🚍", "🌳"],
    colors: ["#56ab2f", "#11998e"],
    cover: "media/my-city/cover-1.jpg", // обложка на сайте
    trailer: "media/my-city/trailer.mp4",
    media: ["media/my-city/1.jpg", "media/my-city/2.jpg", "media/my-city/3.jpg", "media/my-city/4.jpg"], // 1-й кадр — обложка, остальные — трейлер
    version: "v12",
    device: "all",
  },
  {
    id: "tribe-kingdom",
    title: "Племя и Королевство",
    desc: "Начни с племени в каменном веке и вырасти до королевства. Соперники-боты, торговля, эпохи и торнадо.",
    tags: ["Стратегия", "Строительство"],
    emoji: "🛖", deco: ["👑", "🌪️", "🪓"],
    colors: ["#e0a04a", "#9b4a1c"],
    cover: "media/tribe-kingdom/cover-1.jpg", // обложка на сайте
    trailer: "media/tribe-kingdom/trailer.mp4",
    media: ["media/tribe-kingdom/1.jpg", "media/tribe-kingdom/2.jpg", "media/tribe-kingdom/3.jpg", "media/tribe-kingdom/4.jpg"], // 1-й кадр — обложка, остальные — трейлер
    version: "v2",
    device: "all",
  },
  {
    id: "bob",
    title: "Симулятор болезни: Боб",
    desc: "Следи за здоровьем Боба и поставь ему диагноз: анализы, УЗИ, ЭКГ, МРТ. Учебная модель с режимом обучения.",
    tags: ["Симулятор", "Обучение"],
    emoji: "🩺", deco: ["🧪", "❤️", "💊"],
    colors: ["#8e54e9", "#e9458f"],
    cover: "media/bob/cover-1.jpg", // обложка на сайте
    trailer: "media/bob/trailer.mp4",
    media: ["media/bob/1.jpg", "media/bob/2.jpg", "media/bob/3.jpg"], // 1-й кадр — обложка, остальные — трейлер
    version: "",
    device: "all",
  },
];

/* type: "release" — новая игра, "update" — обновление, "announce" — анонс */
window.NEWS = [
  {
    id: "2026-12-01-warsim",
    date: "2026-12-01",
    game: "warsim",
    type: "release",
    title: "Новая игра: WarSim — городской бой",
    text: "Солдаты с настоящей физикой тел, умный ИИ, медики, танки и город, который рушится по кусочкам. Это первая игра для Windows: открой её страницу и нажми «Скачать для Windows».",
  },
  {
    id: "2026-11-30-phone",
    date: "2026-11-30",
    game: "day-city",
    type: "update",
    title: "Игры на телефоне — и скоро онлайн!",
    text: "Во всех играх теперь можно выбрать интерфейс: телефон или компьютер. В Day City на телефоне — экранный руль, газ, тормоз и нитро. А ещё у каждой игры появилась обложка и трейлер на сайте. Скоро — онлайн-гонки с другом!",
  },
  {
    id: "2026-11-28-daycity-beta",
    date: "2026-11-28",
    game: "day-city",
    type: "release",
    title: "Day City вышла в бету!",
    text: "Новая игра про гонки по городу. Уже есть сюжет, заезды с соперником на разных уровнях сложности, свободная езда и миникарта всего города.",
  },
  {
    id: "2026-11-18-tribe-tornado",
    date: "2026-11-18",
    game: "tribe-kingdom",
    type: "update",
    title: "Племя и Королевство: жители убегают от торнадо",
    text: "Жители теперь сами спасаются от бури и возвращаются к работе, когда опасность миновала. На высоких уровнях торнадо по-прежнему опасен. Звуки вынесены в отдельные файлы.",
  },
  {
    id: "2026-11-06-war-v32",
    date: "2026-11-06",
    game: "war-of-island",
    type: "update",
    title: "Армия: Война с высоты — версия 32",
    text: "Свежая версия стратегии: ракетные удары, боссы и битвы за освобождение острова.",
  },
  {
    id: "2026-11-01-city-v12",
    date: "2026-11-01",
    game: "my-city",
    type: "update",
    title: "Мой город — версия 12",
    text: "Общественный транспорт, таймлапс развития города и игра вдвоём с другом по приглашению.",
  },
  {
    id: "2026-10-25-bob",
    date: "2026-10-25",
    game: "bob",
    type: "release",
    title: "Симулятор болезни: Боб",
    text: "Учебный симулятор с режимом «Поставь диагноз»: назначай анализы и находи болезнь. Работает и на телефоне.",
  },
];

/* Будущие обновления. progress — сколько процентов готово. */
window.UPCOMING = [
  {
    game: "day-city",
    title: "Day City — онлайн-гонки 1 на 1",
    text: "Создаёшь комнату, отправляешь другу код — и вы на одной трассе.",
    progress: 80,
    eta: "Скоро",
  },
  {
    game: "my-city",
    title: "Мой город — онлайн и облако",
    text: "Игра с другом по короткому коду без VPN и сохранения в облаке.",
    progress: 80,
    eta: "Скоро",
  },
  {
    game: "day-city",
    title: "Day City — полная версия",
    text: "Выход из беты: доработка сюжета и новых заездов.",
    progress: 60,
    eta: "Позже",
  },
];
