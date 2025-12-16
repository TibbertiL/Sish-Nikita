document.addEventListener('DOMContentLoaded', () => {
  const facts = [
    'Сварка использовалась ещё в бронзовом веке для соединения металлов.',
    'MIG/MAG был разработан для массового производства из-за высокой скорости наплавки.',
    'TIG даёт очень чистый шов и подходит для алюминия и нержавеющей стали.',
    'Контроль скорости движения электрода сильно влияет на качество шва.',
    'Шов теряет прочность при перегреве — важен баланс энергии.',
    'Для тонких листов часто используют короткую дугу и низкий ток.',
    'Сварка в защитной газовой среде уменьшает пористость шва.',
    'Хорошая подготовка кромок упрощает получение ровного шва.',
    'Полярность и выбор электрода критичны для конкретного металла.',
    'Импульсная сварка помогает контролировать тепловложение на тонких деталях.',
    'Сварочные швы тестируют рентгеном или ультразвуком в ответственных конструкциях.',
    'Аргон часто используется как защитный газ для TIG-сварки.',
    'Неправильная техника может привести к подрезам и пористости шва.',
    'Сварочный шов может менять механические свойства материала возле зоны термического влияния.',
    'Соблюдение техники безопасности и маски обязательно — ультрафиолет вреден.',
    'Холодная сварка — метод для некоторых сплавов без расплавления металла.',
    'Качество подачи проволоки влияет на стабильность дуги в MIG-процессах.',
    'Электродные покровы у сварочных электродов улучшают защиту шва.',
    'Сварочные технологии продолжают развиваться с применением роботов и автоматизации.',
    'Приспособления и прихватки ускоряют сборку перед сваркой и уменьшают деформацию.',
    'Шероховатая поверхность кромок может вызывать дефекты шва.',
    'Охлаждение и последовательность швов важны для крупных конструкций.',
    'Сварка нержавейки требует специальных флюсов и температурного режима.',
    'Обучение и практика критичны: техника рук и глаз определяет качество шва.'
  ];

  const boxes = Array.from(document.querySelectorAll('.fact-box'));
  const total = facts.length;
  const showCount = boxes.length;

  // current shown indices
  const current = new Set();

  function getRandomIndexNotIn(set) {
    if (set.size >= total) {
      return Math.floor(Math.random() * total);
    }
    let r;
    do { r = Math.floor(Math.random() * total); } while (set.has(r));
    return r;
  }

  function initBoxes() {
    current.clear();
    const picked = [];
    while (picked.length < showCount) {
      const idx = getRandomIndexNotIn(current);
      current.add(idx);
      picked.push(idx);
    }
    boxes.forEach((box, i) => {
      const idx = picked[i];
      box.dataset.index = String(idx);
      box.textContent = facts[idx];
    });
  }

  boxes.forEach((box) => {
    box.addEventListener('click', () => {
      const old = parseInt(box.dataset.index || '-1', 10);
      if (!isNaN(old)) current.delete(old);
      const nxt = getRandomIndexNotIn(current);
      current.add(nxt);
      box.dataset.index = String(nxt);
      box.textContent = facts[nxt];
      box.classList.add('flash');
      setTimeout(() => box.classList.remove('flash'), 350);
    });
  });

  initBoxes();
});
