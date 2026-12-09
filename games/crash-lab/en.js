/* Краш-Полигон: английская версия. Язык — в настройках (Карты → Язык), хранится в localStorage cl_lang. */
(function () {
  const saved = localStorage.getItem('cl_lang');
  const LANG = saved || (/^(ru|uk|be|kk)/i.test(navigator.language || 'ru') ? 'ru' : 'en');
  window.CL_LANG = LANG;
  window.T = s => s;
  window.setLang = l => { localStorage.setItem('cl_lang', l); location.reload(); };
  if (LANG !== 'en') return;
  document.documentElement.lang = 'en';

  const D = {
    // ---- меню и панели ----
    'Скорость игры: 1× / 0.75× / 0.5× / 0.25× / 2× (Q)': 'Game speed: 1× / 0.75× / 0.5× / 0.25× / 2× (Q)',
    'Камера следит (F)': 'Camera follows (F)', 'Звук': 'Sound', 'Кровь вкл/выкл': 'Blood on/off',
    'Убрать манекенов, тачки и ядра': 'Remove dummies, cars and cannonballs', 'Губка: убрать обломки и трупы': 'Sponge: clean up debris and bodies',
    'Карты (M)': 'Maps (M)', 'Всё заново (R)': 'Restart (R)', 'Восстановить карту (R)': 'Restore map (R)', 'Восстановить карту': 'Restore map', 'Как играть': 'How to play',
    'Краш-Полигон': 'Crash Lab', '💥 Краш-Полигон': '💥 Crash Lab', 'Загрузка полигона…': 'Loading the lab…',
    'Переломы': 'Fractures', '🔍 Подробнее': '🔍 Details', 'Подробнее': 'Details', 'Рекорд переломов:': 'Fracture record:', 'Разрушено блоков:': 'Blocks destroyed:', 'Помятых тачек:': 'Cars dented:',
    'ТОРМОЗ': 'BRAKE', 'ГАЗ': 'GAS', '🚪 Выйти из-за руля': '🚪 Get out of the car', 'БЕГ': 'RUN', '🚪 Выйти из игры': '🚪 Leave play mode', 'ПРЫЖОК': 'JUMP', 'НОГОЙ': 'KICK', 'ПРИКАЗ': 'ORDER', 'РУКА': 'HAND', 'ПРИСЕСТЬ': 'CROUCH', 'ПРИЦЕЛ': 'AIM',
    '🗺 Карты': '🗺 Maps', 'Город': 'City', 'Закрыть': 'Close', 'Настройки': 'Settings',
    'Физическая песочница: манекены для краш-тестов, кирпичные стены, дом из блоков и тачки, которые мнутся. Ломай всё и смотри, что будет!': 'A physics sandbox: crash-test dummies, brick walls, a block house and cars that crumple. Break everything and see what happens!',
    '— люди с лицами, причёсками и характером (или 🧍 манекен). Поведение: 😐 нулевое, 🏃 убегает, если ударить, 🫡 подчиняется тебе, 🛡️ даёт сдачи, 😡 нападает сам. Можно скинуть с высоты до 60 м.': '— people with faces, hairstyles and personality (or a 🧍 dummy). Behaviour: 😐 neutral, 🏃 runs away when hit, 🫡 obeys you, 🛡️ fights back, 😡 attacks first. You can drop them from up to 60 m.',
    '🕹 Играть': '🕹 Play', '— ты сам человек: ходи, бегай, дерись.': '— you are a person yourself: walk, run, fight.',
    '📍 Приказ': '📍 Order', '— куда идти «подчиняющимся» или на кого напасть.': '— where the “obedient” people should go or whom to attack.',
    '🏁 Краш-тест': '🏁 Crash test', '— тачка с манекеном разгоняется и врезается в стену. Выбери скорость и ремень.': '— a car with a dummy speeds up and hits a wall. Pick the speed and the seat belt.',
    '🚗 Тачка': '🚗 Car', '— седан, спорт-купе или хэтчбек. Поставь и рули сам (кнопки на экране или WASD).': '— sedan, sports coupe or hatchback. Place it and drive yourself (on-screen buttons or WASD).',
    '🔫 Оружие': '🔫 Weapons', '— бита, кувалда, пистолет, пушка, базука, граната, динамит, мега-бомба, хлопушка. Выбери и нажми на цель.': '— bat, sledgehammer, pistol, cannon, bazooka, grenade, dynamite, mega bomb, firecracker. Pick one and tap the target.',
    'В': 'In', '🕹 Игре': '🕹 Play mode',
    '— оружие в руках, вид от 1-го и 3-го лица и 🚁 дрон, который летает над городом и сбрасывает бомбы (кнопка «Вид» или V, оружие — кнопкой или 1–0).': '— weapons in hand, first- and third-person view and a 🚁 drone that flies over the city and drops bombs (“View” button or V; weapons — button or 1–0).',
    '✋ Рука': '✋ Hand', '— хватай манекенов, блоки и тачки и кидай их.': '— grab dummies, blocks and cars and throw them.',
    '🗺 — выбор карты: Полигон, Город, Обрыв (30 м) и Трамплины.': '🗺 — choose a map: Test Site, City, Cliff (30 m) and Ramps.',
    'Камера: тяни мышкой — поворот, колесо — приближение, правая кнопка — сдвиг. ⏱ — замедление.': 'Camera: drag the mouse to rotate, wheel to zoom, right button to pan. ⏱ — slow motion.',
    'Камера: веди пальцем — поворот, два пальца — приближение и сдвиг. ⏱ — замедление.': 'Camera: drag a finger to rotate, two fingers to zoom and pan. ⏱ — slow motion.',
    'Травмы зависят от силы удара: царапины и ссадины, ушибы, переломы. Сбитый машиной может отлететь, а может попасть под колёса.': 'Injuries depend on the impact: scratches and scrapes, bruises, fractures. Someone hit by a car may fly off or end up under the wheels.',
    'Внимание: в игре есть кровь.': 'Warning: this game contains blood.',
    'Порезы, раны, брызги и лужи крови при ударах, авариях и переломах — довольно реалистично. Если не хочешь это видеть — выбери «Без крови» (потом можно переключить кнопкой 🩸 слева).': 'Cuts, wounds, splashes and pools of blood from hits, crashes and fractures — fairly realistic. If you don’t want to see it, choose “No blood” (you can switch later with the 🩸 button on the left).',
    '🩸 С кровью': '🩸 With blood', '🚫 Без крови': '🚫 No blood', 'Погнали!': 'Let’s go!',
    // ---- карты ----
    'Полигон': 'Test Site', 'Краш-стена с отбойником, дом из блоков, башня 50 м, трамплин и ящики': 'Crash wall with a barrier, block house, 50 m tower, ramp and crates',
    'Большой город': 'Big City', 'Кварталы высоток, парк с фонтаном и детской площадкой, гипермаркет с покупателями и кассами. Краш-тест — в стену в конце улицы': 'High-rise blocks, a park with a fountain and playground, a hypermarket with shoppers and checkouts. Crash test — into the wall at the end of the street',
    'Обрыв': 'Cliff', 'Скала высотой 30 м. Разгонись по краю и улети вниз — на стены, дом и ящики': 'A 30 m cliff. Speed along the edge and fly down onto walls, a house and crates',
    'Трамплины': 'Ramps', 'Огромный трамплин: перелети ряд машин и врежься в ящики': 'A huge ramp: jump over a row of cars and smash into crates',
    // ---- камера и игра ----
    '3-е лицо': '3rd person', '1-е лицо': '1st person', 'Дрон': 'Drone',
    '👁 1-е лицо — мышь: смотреть, левая кнопка: удар/выстрел, Esc: отпустить мышь': '👁 1st person — mouse: look, left button: hit/shoot, Esc: release the mouse',
    '— джойстик: лететь, щипок: высота, нажми на землю — огонь': '— joystick: fly, pinch: altitude, tap the ground to fire',
    '— WASD: лететь, колесо: высота, клик по земле — огонь': '— WASD: fly, wheel: altitude, click the ground to fire',
    'ВЫС': 'ALT', 'СКОР': 'SPD', 'Выйти из игры': 'Leave play mode', 'Выйти из-за руля': 'Get out of the car',
    'Человек': 'Person', '🧑 Человек': '🧑 Person', 'Играть': 'Play', 'Приказ': 'Order', 'Краш-тест': 'Crash test', 'Тачка': 'Car', 'Оружие': 'Weapon', 'Рука': 'Hand',
    'Модель:': 'Model:', 'Случайная': 'Random', 'Манекен': 'Dummy', 'Поведение:': 'Behaviour:', 'Высота:': 'Height:', 'Земля': 'Ground', 'Скорость:': 'Speed:',
    'Джойстик — ходить (до упора — бег), УДАР — рукой, НОГОЙ — пнуть': 'Joystick — walk (push all the way to run), HIT — punch, KICK — kick',
    'WASD — ходить, Shift — бег, клик — удар, G — удар ногой, Esc — выйти': 'WASD — walk, Shift — run, click — punch, G — kick, Esc — exit',
    'Нажми на землю — «🫡 подчиняющиеся» идут туда. Нажми на человека — нападают на него': 'Tap the ground — the “🫡 obedient” go there. Tap a person — they attack them',
    'Ремень': 'Seat belt', 'Без ремня': 'No seat belt', 'ПУСК': 'START', 'С водителем': 'With a driver', 'С манекеном': 'With a dummy', 'Без водителя': 'No driver',
    'Нажми, где поставить. Сесть — в игре (E)': 'Tap where to place it. Get in — in play mode (E)',
    'Нажми на человека — удар': 'Tap a person to hit them', 'Нажми, куда стрелять': 'Tap where to shoot', 'Нажми, куда бросить': 'Tap where to throw',
    'Хватай и бросай: манекенов, блоки, тачки': 'Grab and throw: dummies, blocks, cars', 'Слишком много всего — нажми 🧹': 'Too much stuff — press 🧹',
    'Разгон до': 'Accelerating to', 'км/ч…': 'km/h…', 'км/ч!': 'km/h!', 'км/ч': 'km/h',
    '🚗 Машина стоит. Чтобы сесть: «Играть» → подойди → «СЕСТЬ»': '🚗 The car is parked. To get in: “Play” → walk up → “GET IN”',
    '🚗 Машина стоит. Чтобы сесть: «Играть» → подойди → E': '🚗 The car is parked. To get in: “Play” → walk up → E',
    'Приказ:': 'Order:', 'человек': 'people', 'Иди за мной': 'Follow me', 'Уйди': 'Go away', 'Стой тут': 'Stay here', 'Ударь…': 'Hit…', 'Убей…': 'Kill…',
    'Сядь в машину': 'Get in the car', 'Веди машину, я сяду': 'Drive, I’ll get in', 'Меня': 'Me', 'Рядом никого нет': 'Nobody nearby', 'Убить': 'Kill', 'Ударить': 'Hit', 'кого?': 'whom?',
    'Рядом нет машины': 'No car nearby', 'Рядом нет людей': 'No people nearby', 'Нет «🫡 подчиняющихся»': 'No “🫡 obedient” people', '👊 Взять:': '👊 Target:', '🫡 Идут туда': '🫡 On their way',
    '🕹 Ты в игре! Кнопка «Вид» — 1-е/3-е лицо и дрон': '🕹 You’re in! The “View” button switches 1st/3rd person and the drone',
    '🕹 WASD, Shift — бег, Пробел — прыжок, C — присесть, ЛКМ — удар/огонь, ПКМ — прицел, 1–0 — оружие, V — вид': '🕹 WASD, Shift — run, Space — jump, C — crouch, LMB — hit/fire, RMB — aim, 1–0 — weapons, V — view',
    'Рука: хватай и бросай мышкой/пальцем (H — выключить)': 'Hand: grab and throw with the mouse/finger (H — turn off)', 'Рука выключена': 'Hand off',
    'В таком состоянии за руль не сесть': 'You can’t drive in this state', 'Без руки или ноги за руль не сесть': 'You can’t drive without an arm or a leg',
    'Машина лежит на боку — сначала переверни': 'The car is on its side — flip it first',
    '🚗 Ты за рулём! «Выйти из-за руля» — выйти': '🚗 You’re driving! “Get out of the car” to exit', '🚗 Ты за рулём! WASD — ехать, Пробел — тормоз, E — выйти': '🚗 You’re driving! WASD — drive, Space — brake, E — exit',
    'Место пассажира занято': 'The passenger seat is taken', 'Ты пассажир. «Выйти» — выйти': 'You’re a passenger. “Exit” to get out', 'Ты пассажир. E — выйти': 'You’re a passenger. E — get out',
    'ВЫЙТИ': 'EXIT', 'ЗА РУЛЬ': 'DRIVE', 'СЕСТЬ ПАССАЖИРОМ': 'RIDE ALONG', 'СЕСТЬ': 'GET IN', 'Вид': 'View', 'Вид:': 'View:', 'УДАР': 'HIT', 'ОГОНЬ': 'FIRE', 'БРОСОК': 'THROW', 'ОРУЖИЕ': 'WEAPON',
    'Скорость игры:': 'Game speed:', '🧽 Чисто!': '🧽 All clean!', '🧽 Убирать нечего': '🧽 Nothing to clean', '🩸 Кровь включена': '🩸 Blood on', 'Кровь выключена': 'Blood off', '— как новенький': '— good as new',
    'Машины ездят сами': 'Self-driving traffic', 'Агрессивные прохожие': 'Aggressive passers-by', 'Озвучка реплик': 'Voiced lines', 'Язык: русский': 'Language: English',
    'С дрона — только стрельба и бомбы': 'From the drone — only shooting and bombs', 'Нажми на человека или предмет': 'Tap a person or an object',
    'Ближний бой': 'Melee', 'Стрелять': 'Guns', 'Бомбы': 'Bombs', 'Удар ногой': 'Kick',
    // ---- состояние и травмы ----
    '🔧 Сломан': '🔧 Broken', '🔧 Потёртости': '🔧 Scuffed', '✅ Цел': '✅ Intact', '💀 Умер': '💀 Dead', '🆘 На грани смерти': '🆘 Near death', '🚑 Тяжело ранен': '🚑 Badly hurt', '🩹 Ранен': '🩹 Hurt',
    '🤕 Незначительные травмы': '🤕 Minor injuries', 'Незначительные травмы': 'Minor injuries', '🩹 Мелкие травмы': '🩹 Small injuries', 'Мелкие травмы': 'Small injuries', '✅ Здоров': '✅ Healthy', 'Здоров': 'Healthy',
    'Выбери человека': 'Pick a person', 'Кровь': 'Blood', 'Объём крови': 'Blood volume', 'л из 5': 'L of 5', 'Кровотечение': 'Bleeding', 'мл/мин': 'ml/min', 'нет': 'no',
    'Сознание и голова': 'Consciousness and head', 'Сознание': 'Consciousness', 'в сознании': 'conscious', 'без сознания': 'unconscious', 'Сотрясение': 'Concussion', 'да': 'yes',
    'Органы': 'Organs', 'цел': 'intact', 'ушиб': 'bruise', 'повреждён': 'damaged', 'разрыв': 'ruptured', 'Кости': 'Bones', 'оторвана': 'torn off', 'цела': 'intact', 'ссадина': 'scrape', 'перелом': 'fracture',
    'Травмы': 'Injuries', 'Ушибы / ссадины': 'Bruises / scrapes', 'Перегрузка': 'G-force', 'Скорость удара': 'Impact speed', 'Высота падения': 'Fall height', 'Что случилось': 'What happened',
    '🕹 Ты ·': '🕹 You ·', 'Ты': 'You', 'ТЫ': 'YOU', 'Это ты': 'That’s you', 'ЭТО ТЫ': 'THAT’S YOU', 'из': 'of',
    'сотрясение': 'concussion', 'внутренние травмы': 'internal injuries', 'смертельная травма: сбила машина': 'fatal injury: hit by a car',
    '🚗 ПЕРЕЕХАЛО!': '🚗 RUN OVER!', '🏚️ Здание рухнуло!': '🏚️ The building collapsed!', '🧱 Обвалилось перекрытие': '🧱 A floor caved in',
    'Шея': 'Neck', 'Ключица Л': 'Collarbone L', 'Ключица П': 'Collarbone R', 'Плечо Л': 'Upper arm L', 'Плечо П': 'Upper arm R', 'Предплечье Л': 'Forearm L', 'Предплечье П': 'Forearm R', 'Рёбра': 'Ribs', 'Таз': 'Pelvis',
    'Бедро Л': 'Thigh L', 'Бедро П': 'Thigh R', 'Голень Л': 'Shin L', 'Голень П': 'Shin R', 'Череп': 'Skull', 'Позвоночник': 'Spine', 'Голова': 'Head',
    'Вылетел через лобовое! 😵': 'Flew through the windshield! 😵', 'Манекен №': 'Dummy #', 'ХРУСТЬ!': 'CRUNCH!', '😵 Без сознания': '😵 Unconscious', '💀 Ты не выжил': '💀 You didn’t survive', '🤕 Сотрясение': '🤕 Concussion',
    'разрыв органов': 'ruptured organs', '🩸 Внутренние травмы': '🩸 Internal injuries', 'внутреннее кровотечение': 'internal bleeding',
    'Нулевое': 'Neutral', 'Убегает': 'Runs away', 'Подчиняется': 'Obeys', 'Обороняется': 'Fights back', 'Агрессивный': 'Aggressive',
    '💥 НОКАУТ!': '💥 KNOCKOUT!', 'мозг': 'brain', 'сердце': 'heart', 'лёгкие': 'lungs', 'печень': 'liver', 'желудок': 'stomach', 'кишечник': 'intestines', 'почки': 'kidneys',
    'Мозг': 'Brain', 'Сердце': 'Heart', 'Лёгкие': 'Lungs', 'Печень': 'Liver', 'Желудок': 'Stomach', 'Кишечник': 'Intestines', 'Почки': 'Kidneys',
    'артериальное кровотечение': 'arterial bleeding', 'смертельная кровопотеря': 'fatal blood loss', 'теряет сознание от кровопотери': 'passes out from blood loss', 'оторвана:': 'torn off:', '💥 Оторвало!': '💥 Ripped off!',
    '☢️ Мега-бомба! Беги!': '☢️ Mega bomb! Run!', '💥 Удар на': '💥 Impact at', 'контузия': 'blast trauma', 'баротравма': 'barotrauma', 'контузия, внутренние травмы': 'blast trauma, internal injuries',
    'пулевое:': 'gunshot:', 'касательное в голову': 'grazing head wound', 'огнестрел:': 'gunshot:',
    // ---- машины и оружие ----
    'Седан': 'Sedan', 'Купе': 'Coupe', 'Хэтчбек': 'Hatchback', 'Ничего': 'Nothing', 'Бита': 'Bat', 'Кувалда': 'Sledgehammer', 'Нож': 'Knife', 'Топор': 'Axe', 'Катана': 'Katana', 'Монтировка': 'Crowbar', 'Мачете': 'Machete', 'Бензопила': 'Chainsaw',
    'Пистолет': 'Pistol', 'Револьвер': 'Revolver', 'Дробовик': 'Shotgun', 'Автомат': 'Assault rifle', 'Снайперка': 'Sniper rifle', 'Миниган': 'Minigun', 'Пистолет-пулемёт': 'SMG', 'Обрез': 'Sawed-off', 'Винтовка': 'Rifle', 'Гранатомёт': 'Grenade launcher',
    'Пушка': 'Cannon', 'Базука': 'Bazooka', 'Граната': 'Grenade', 'Динамит': 'Dynamite', 'Мега-бомба': 'Mega bomb', 'Хлопушка': 'Firecracker', 'C4 (пульт)': 'C4 (remote)', 'Мина': 'Mine', 'Авиаудар': 'Air strike', 'Кассетная граната': 'Cluster grenade', 'Атомная бомба': 'Atomic bomb', 'Ядерная бомба': 'Nuclear bomb',
    '☢️ Бомба уже летит!': '☢️ The bomb is already on its way!', '💥 Ядерный удар! 15 секунд — беги как можно дальше!': '💥 Nuclear strike! 15 seconds — run as far as you can!', '☢️ Атомный удар! 15 секунд — беги!': '☢️ Atomic strike! 15 seconds — run!',
    '💥 ЯДЕРНЫЙ УДАР': '💥 NUCLEAR STRIKE', '☢️ АТОМНЫЙ УДАР': '☢️ ATOMIC STRIKE', 'воздушная тревога — уходи из зоны!': 'air-raid alert — leave the zone!', 'ядерный взрыв': 'nuclear blast', '💥 Ядерный взрыв': '💥 Nuclear blast', '☢️ Атомный взрыв': '☢️ Atomic blast',
    '📡 Авиаудар через 2 секунды — беги!': '📡 Air strike in 2 seconds — run!',
    // ---- город, магазин ----
    'ПРОДУКТЫ': 'GROCERIES', 'МАГАЗИН': 'SHOP', '24 ЧАСА': '24 HOURS', 'ПОДЪЕЗД': 'ENTRANCE', 'ГИПЕРМАРКЕТ': 'HYPERMARKET', 'МАРКЕТ': 'MARKET', 'Кассир': 'Cashier', 'Лифт': 'Elevator',
    'Сказать: «Отдавай деньги, живо!»': 'Say: “Hand over the money, now!”', 'Держи — забрать деньги': 'Hold — take the money', 'Удерживай E — забрать деньги': 'Hold E — take the money',
    'Лифт — куда едем?': 'Elevator — which floor?', '1 этаж': 'Floor 1', '2 этаж': 'Floor 2', 'Крыша (': 'Roof (', 'эт.)': 'fl.)', 'Отмена': 'Cancel', 'Крыша': 'Roof', 'этаж': 'floor',
    'Удачное ограбление! +': 'Successful robbery! +',
    // ---- реплики людей ----
    'Привет!': 'Hi!', 'Здравствуйте!': 'Hello!', 'О, привет!': 'Oh, hi!', 'Хорошего дня!': 'Have a nice day!', 'Как дела?': 'How are you?', 'Готово.': 'Done.', 'Тут занято.': 'This seat’s taken.', 'Садись, поехали!': 'Hop in, let’s go!',
    'Не стреляй!': 'Don’t shoot!', 'Пожалуйста, не надо!': 'Please, don’t!', 'Я ничего не сделал!': 'I didn’t do anything!', 'Не стреляйте!': 'Don’t shoot!', 'Отпусти меня!': 'Let me go!', 'Не бей!': 'Don’t hit me!', 'Не надо, пожалуйста!': 'Please don’t!',
    'Стой, стой!': 'Wait, wait!', 'Не трогай меня!': 'Don’t touch me!', 'А-а-а!': 'Aaah!', 'Больно!': 'Ouch, it hurts!', 'Помогите!': 'Help!', 'Ай!': 'Ow!', 'А-а-а-а!': 'Aaaah!',
    'Вот, всё на кассе!': 'Here, it’s all at the register!', 'Отдавай деньги, живо!': 'Hand over the money, now!', 'Не стреляйте! Сейчас всё отдам!': 'Don’t shoot! I’ll give you everything!', 'Только не стреляйте!': 'Just don’t shoot!', 'Хорошо, хорошо! Вот!': 'Okay, okay! Here!',
    'Ещё чего!': 'No way!', 'Сам иди!': 'Go yourself!', 'Отвали!': 'Back off!', 'Сделаю.': 'Will do.', 'Понял.': 'Got it.', 'Ну держись...': 'You’re in for it...', 'Ладно.': 'Okay.', 'Сейчас.': 'Right away.', 'Без проблем.': 'No problem.', 'Иду.': 'Coming.',
    'За тобой.': 'Right behind you.', 'Хорошо.': 'Fine.', 'Ухожу, ухожу.': 'I’m going, I’m going.', 'Ладно...': 'Okay...', 'Всё, ушёл.': 'Fine, I’m gone.', 'Стою.': 'Staying.', 'Сейчас подгоню.': 'I’ll bring it round.', 'Сажусь.': 'Getting in.',
    // ---- Робик ----
    'Привет! Ты меня видишь? Меня тут почти никогда не бывает.': 'Hi! Can you see me? I’m almost never here.',
    'Я Робик. Это я сделал этот полигон. Нравится?': 'I’m Robik. I made this crash lab. Do you like it?',
    'Меня нельзя победить. Я бессмертный, так что даже не пробуй.': 'You can’t beat me. I’m immortal, so don’t even try.',
    'Совет: губка убирает обломки и трупы. Очень удобно!': 'Tip: the sponge cleans up debris and bodies. Very handy!',
    'Попробуй ядерную бомбу. Только отойди подальше!': 'Try the nuclear bomb. Just stand well back!',
    'Правой кнопкой мыши можно целиться из снайперки и водить прицелом.': 'Hold the right mouse button to aim the sniper rifle and move the scope.',
    'У каждого человечка тут есть косточки и органы. Будь с ними помягче.': 'Every little person here has bones and organs. Be gentle with them.',
    'Машины лучше не угонять… ладно, угоняй, это же игра.': 'Better not steal cars… oh fine, go ahead, it’s a game.',
    'Шанс встретить меня — один процент. Тебе повезло!': 'There’s a one percent chance to meet me. Lucky you!',
    'Заходи на сайт «Игры Робика», там ещё много игр.': 'Visit the “Robik Games” site, there are lots more games.',
    'Ладно, побегу дальше. Может, ещё встретимся!': 'Okay, I’ll run along. Maybe we’ll meet again!',
    'Ой, громко!': 'Whoa, that’s loud!', 'Аккуратнее с этой штукой!': 'Careful with that thing!', 'Пиу-пиу!': 'Pew-pew!', 'Эй! Пули меня не берут, я бессмертный!': 'Hey! Bullets can’t hurt me, I’m immortal!', 'Щекотно!': 'That tickles!', 'Мимо! Ну, почти.': 'Missed! Well, almost.',
    'Ой… он же был живой!': 'Oh… he was alive!', 'Зачем ты так?': 'Why would you do that?', 'Скорая уже едет… наверное.': 'The ambulance is coming… probably.', 'Ба-бах!': 'Ka-boom!', 'Вот это взрыв!': 'What an explosion!', 'У меня жабры дрожат!': 'My gills are shaking!',
    'Уиии! Я лечу!': 'Wheee! I’m flying!', 'Я в порядке! Я же бессмертный!': 'I’m fine! I’m immortal, remember?', 'Опять полетел…': 'Flying again…', 'Там же кто-то жил!': 'Somebody lived there!', 'Строители будут недовольны.': 'The builders won’t be happy.',
    'Это не твоя машина!': 'That’s not your car!', 'Угонщик! Ну ты даёшь.': 'Car thief! Wow, really?', 'Это что, ЯДЕРКА?! Бежим!': 'Is that a NUKE?! Run!', 'Сирена! Все в укрытие!': 'Siren! Everyone take cover!', 'Ай! Смотри на дорогу!': 'Ow! Watch the road!',
    'Меня сбили! Но мне не больно.': 'I got hit! But it doesn’t hurt.', 'Не гони!': 'Slow down!', 'Вжууух!': 'Vroooom!', 'Ты как, живой?': 'You okay? Still alive?', 'Ой, это было больно.': 'Ouch, that looked painful.', 'Чистота — залог здоровья!': 'Cleanliness is next to healthiness!',
    'Вот это порядок!': 'Now that’s tidy!', 'Ай! За что?': 'Ow! What was that for?', 'Я бессмертный, но всё равно обидно!': 'I’m immortal, but that still hurts my feelings!', 'О, привет! Ты меня заметил?': 'Oh, hi! You noticed me?', 'Тсс… меня тут вообще-то нет.': 'Shh… I’m not actually here.',
    '💬 Поговорить с Робиком': '💬 Talk to Robik', '👀 Мерещится, что ли? Это же Робик!': '👀 Am I seeing things? It’s Robik!', 'Робик': 'Robik', 'Робика': 'Robik',
    // ---- ачивки ----
    'Удачное ограбление': 'Successful robbery', 'В Краш-Полигоне ограбь кассу гипермаркета и забери деньги': 'In Crash Lab, rob a hypermarket checkout and take the money',
    'Садист': 'Sadist', 'В Краш-Полигоне убей больше 10 человек': 'In Crash Lab, kill more than 10 people',
    'Оппенгеймер': 'Oppenheimer', 'В Краш-Полигоне взорви или обрушь больше 10 домов': 'In Crash Lab, blow up or collapse more than 10 buildings',
    'Мерещится, что ли?': 'Am I seeing things?', 'В Краш-Полигоне встреть Робика — он появляется очень редко': 'In Crash Lab, meet Robik — he shows up very rarely',
    'Все игры Робика': 'All Robik games', 'Все игры': 'All games', 'Меню': 'Menu', 'Р 0Б 1К': 'R0B 1K', 'Полный экран': 'Full screen', 'Карты': 'Maps', 'Язык': 'Language', 'Русский': 'Russian', 'русский': 'Russian',
    'Достижение получено!': 'Achievement unlocked!', 'Ачивка': 'Achievement',
    // ---- полиция, город, убежище ----
    "ЛКМ": "LMB", "ПКМ": "RMB", "1–9 / колесо": "1–9 / wheel", "Скорость": "Speed", "Камера": "Camera", "Убрать": "Clear", "Губка": "Sponge", "Полиция": "Police", "Режим полиции: розыск, погони, перестрелки": "Police mode: wanted level, chases, shootouts", "Заново": "Restart", "Помощь": "Help", "Пробел": "Space", "В убежище, быстро!": "To the shelter, quick!", "Сирена! Бежим!": "Siren! Run!", "Все в бункер!": "Everyone to the bunker!", "Мамочки, бомба!": "Oh no, a bomb!", "Не стой, беги!": "Don't just stand there, run!", "нападение на полицейского": "assaulting an officer", "драка": "fighting", "🔥 Катайся — так огонь гаснет быстрее": "🔥 Roll around — the fire goes out faster", "Универсал": "Wagon", "Внедорожник": "SUV", "Пикап": "Pickup", "Минивэн": "Minivan", "Полиция: седан": "Police: sedan", "Полиция: джип": "Police: SUV", "Полиция: таран": "Police: rammer", "Стоять! Полиция!": "Freeze! Police!", "Руки вверх!": "Hands up!", "Ни с места!": "Don't move!", "Бросай оружие!": "Drop the weapon!", "Лежать лицом в пол!": "Face down on the ground!", "Мы тебя окружили!": "You're surrounded!", "Объект уходит, нужна поддержка!": "Suspect fleeing, need backup!", "Огонь на поражение!": "Shoot to kill!", "Сдавайся, хуже будет!": "Give up, it'll only get worse!", "Не двигаться!": "Stay still!", "Всем постам: подозреваемый в центре": "All units: suspect downtown", "Код три, выезжаем": "Code three, responding", "Принял, иду на перехват": "Copy, moving to intercept", "Подозреваемый вооружён!": "Suspect is armed!", "Перекрываем улицу": "Blocking the street", "ПОЛИЦИЯ": "POLICE", "🚨 Розыск:": "🚨 Wanted:", "Розыск:": "Wanted:", "РОЗЫСК": "WANTED", "Офицер": "Officer", "Ты задержан. Руки за спину!": "You're under arrest. Hands behind your back!", "🚔 Ты задержан! Наручники надеты. Заново через пару секунд…": "🚔 You're under arrest! Cuffed. Restarting in a few seconds…", "🔄 Новая попытка": "🔄 New attempt", "🚔 Патруль задержал нарушителя": "🚔 Patrol arrested an offender", "наезд на человека": "hitting a pedestrian", "✅ Розыск снят — полиция потеряла тебя": "✅ Wanted level cleared — the police lost you", "💀 Полиция тебя застрелила. Заново через пару секунд…": "💀 The police shot you. Restarting in a few seconds…", "📻 Патруль: задерживаем нарушителя": "📻 Patrol: arresting an offender", "Огнемёт": "Flamethrower", "стрельба": "shooting", "стрельба по полиции": "shooting at police", "стрельба по людям": "shooting at people", "Квартиры,": "Apartments,", "эт.": "fl.", "АВТОБУС": "BUS", "ТЕЛЕФОН": "PHONE", "ГАЗЕТЫ": "NEWS", "УБЕЖИЩЕ": "SHELTER", "🗺️ Карта города": "🗺️ City map", "— M или клик, чтобы закрыть": "— M or click to close", "🔺 ты": "🔺 you", "● машины": "● cars", "● люди": "● people", "■ высотки": "■ high-rises", "■ парки": "■ parks", "☢️ убежище": "☢️ shelter", "🛒 гипермаркет": "🛒 hypermarket", "ПАРК": "PARK", "СКВЕР": "SQUARE", "С ↑": "N ↑", "КОФЕ": "COFFEE", "ЦВЕТЫ": "FLOWERS", "ШАУРМА": "SHAWARMA", "МОРОЖЕНОЕ": "ICE CREAM", "Кварталы высоток, парк с фонтаном и детской площадкой, гипермаркет с покупателями и кассами. Остановки, ларьки, будки и автоматы на тротуарах": "High-rise blocks, a park with a fountain and playground, a hypermarket with shoppers and checkouts. Bus stops, kiosks, booths and vending machines on the sidewalks", "☢️ Бомбы рушат дома": "☢️ Bombs destroy buildings", "Бомбы рушат дома": "Bombs destroy buildings", "Бомбы не рушат дома — только стёкла": "Bombs don't destroy buildings — only windows", "🚓 Режим полиции включён: нарушай — и за тобой приедут (только в городе)": "🚓 Police mode on: break the law and they will come for you (city only)", "🚓 Режим полиции выключен": "🚓 Police mode off", "🔥 Ты горишь! Падай и катайся (или жди, пока потухнет)": "🔥 You're on fire! Drop and roll (or wait for it to go out)", "ожоги 3–4 степени": "3rd–4th degree burns", "сильные ожоги": "severe burns", "лучевая болезнь": "radiation sickness", "☢️ Лучевая болезнь — ты получил смертельную дозу": "☢️ Radiation sickness — you got a lethal dose", "умер от лучевой болезни": "died of radiation sickness", "ЛЕЧЬ": "LIE DOWN", "ГРАНАТА": "GRENADE", "Я ничего не сделал!": "I didn't do anything!",
    // ---- части слов / единицы ----
    'м': 'm', 'л': 'L', 'с': 's', 'Л': 'L', 'П': 'R', 'км': 'km', 'g': 'g',
  };
  // отдельные слова — запасной вариант
  const W = { 'и': 'and', 'в': 'in', 'на': 'on', 'от': 'from', 'с': 'with', 'по': 'by', 'до': 'to', 'за': 'for', 'не': 'not', 'это': 'this', 'ты': 'you', 'я': 'I', 'Игры': 'Games', 'игры': 'games', 'Играть': 'Play', 'Выйти': 'Exit', 'Назад': 'Back', 'Ещё': 'More', 'Все': 'All', 'Главная': 'Home', 'Достижения': 'Achievements', 'сек': 'sec' };
  const TR = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'zh', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'kh', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'shch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya' };
  const translit = w => { let r = ''; for (const ch of w) { const lo = ch.toLowerCase(), t = TR[lo]; if (t == null) { r += ch; continue } r += ch !== lo ? (t.charAt(0).toUpperCase() + t.slice(1)) : t } return r };
  // фразы с эмодзи: в интерфейсе эмодзи заменяются иконками и текст режется на куски — переводим и куски
  const EMO = /\p{Extended_Pictographic}(?:️|‍\p{Extended_Pictographic})*️?/gu;
  for (const k of Object.keys(D)) { if (!EMO.test(k)) continue; EMO.lastIndex = 0; const a = k.split(EMO), b = D[k].split(EMO); EMO.lastIndex = 0; if (a.length !== b.length) continue; a.forEach((f, i) => { const t = f.trim(), u = b[i].trim(); if (t && /[А-Яа-яЁё]/.test(t) && D[t] == null) D[t] = u }) }
  const CYR = /[А-Яа-яЁё]/, esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const keys = Object.keys(D).sort((a, b) => b.length - a.length);
  const RX = new RegExp('(?<![А-Яа-яЁё])(' + keys.map(esc).join('|') + ')(?![А-Яа-яЁё])', 'g');
  const cache = new Map();
  function tr(s) {
    if (typeof s !== 'string' || !CYR.test(s)) return s;
    let r = cache.get(s); if (r !== undefined) return r;
    const t = s.trim();
    if (D[t] != null) r = s.replace(t, D[t]);
    else { r = s.replace(RX, m => D[m]); if (CYR.test(r)) (window.TRMISS || (window.TRMISS = new Set())).add(s), r = r.replace(/[А-Яа-яЁё]+/g, w => W[w] || W[w.toLowerCase()] || translit(w)) }
    if (cache.size > 6000) cache.clear(); cache.set(s, r); return r;
  }
  window.T = tr;
  // текст на canvas (миникарта, подписи, иконки)
  const C2 = CanvasRenderingContext2D.prototype;
  for (const k of ['fillText', 'strokeText']) { const o = C2[k]; C2[k] = function (t, ...a) { return o.call(this, tr(String(t)), ...a) } }
  const mt = C2.measureText; C2.measureText = function (t) { return mt.call(this, tr(String(t))) };
  for (const k of ['alert', 'confirm', 'prompt']) { const o = window[k]; window[k] = (t, ...a) => o.call(window, tr(String(t)), ...a) }
  // DOM: текстовые узлы и атрибуты
  const ATTR = ['title', 'placeholder', 'aria-label', 'data-tip'];
  function walk(n) {
    if (n.nodeType === 3) { const v = n.data; if (CYR.test(v)) { const r = tr(v); if (r !== v) n.data = r } return }
    if (n.nodeType !== 1) return; const tg = n.tagName; if (tg === 'SCRIPT' || tg === 'STYLE') return;
    for (const a of ATTR) { const v = n.getAttribute(a); if (v && CYR.test(v)) n.setAttribute(a, tr(v)) }
    for (let c = n.firstChild; c; c = c.nextSibling) walk(c);
  }
  const mo = new MutationObserver(ms => { for (const m of ms) { if (m.type === 'characterData') walk(m.target); else if (m.type === 'attributes') walk(m.target); else for (const n of m.addedNodes) walk(n) } });
  const start = () => { document.title = tr(document.title); walk(document.body); mo.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTR }); new MutationObserver(() => { if (CYR.test(document.title)) document.title = tr(document.title) }).observe(document.querySelector('title'), { childList: true }) };
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
