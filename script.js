const topics = [
  {id:1,level:1,title:'Практические задачи',desc:'Проценты, кредиты, смеси и движение',count:180,icon:'%',color:'#f6cdbf',problem:'Цена товара после скидки 20% стала равна 1 440 ₽. Найдите первоначальную цену.',answers:['1800']},
  {id:2,level:1,title:'Графики и таблицы',desc:'Чтение графиков, диаграмм и формул',count:140,icon:'⌁',color:'#cfe6da',problem:'Для линейной функции y = 2x − 3 найдите значение y при x = 4.',answers:['5']},
  {id:3,level:1,title:'Вероятность',desc:'Классика, геометрия, условия',count:160,icon:'P',color:'#ded8f3',problem:'В коробке 7 белых и 3 чёрных шара. Наугад выбирают один. Найдите вероятность выбрать белый.',answers:['0,7','0.7','7/10']},
  {id:4,level:2,title:'Квадратные уравнения',desc:'Дискриминант, Виет, замена переменной',count:220,icon:'x²',color:'#f4dda6',problem:'Решите уравнение: x² − 5x + 6 = 0.',answers:['2;3','3;2','2,3','3,2']},
  {id:5,level:2,title:'Степени и логарифмы',desc:'Свойства, ОДЗ, показательные уравнения',count:210,icon:'log',color:'#f3cfc8',problem:'Решите уравнение: log₂(x − 1) = 3.',answers:['9']},
  {id:6,level:2,title:'Тригонометрия',desc:'Формулы, окружность, отбор корней',count:230,icon:'sin',color:'#d6e7df',problem:'Решите на отрезке [0; 2π]: sin x = 1/2.',answers:['π/6;5π/6','5π/6;π/6','pi/6;5pi/6']},
  {id:7,level:3,title:'Планиметрия',desc:'Треугольники, окружности, площади',count:260,icon:'△',color:'#dcd7f1',problem:'В прямоугольном треугольнике катеты равны 6 и 8. Найдите радиус описанной окружности.',answers:['5']},
  {id:8,level:3,title:'Стереометрия',desc:'Объёмы, сечения, углы в пространстве',count:240,icon:'◈',color:'#f4d8a1',problem:'Найдите объём прямой призмы, если площадь основания равна 12, а высота равна 5.',answers:['60']},
  {id:9,level:4,title:'Производная',desc:'Экстремумы, касательные, исследование',count:250,icon:'ƒ′',color:'#cce4d7',problem:'Найдите точки экстремума функции f(x) = x³ − 3x. Запишите абсциссы через точку с запятой.',answers:['-1;1','1;-1']},
  {id:10,level:4,title:'Экономические задачи',desc:'Вклады, кредиты, оптимизация',count:230,icon:'₽',color:'#f5cec3',problem:'Вклад 100 000 ₽ ежегодно увеличивается на 10%. Какая сумма будет через 2 года?',answers:['121000','121 000']},
  {id:11,level:4,title:'Параметры',desc:'Графический метод, интервалы, случаи',count:270,icon:'a',color:'#ded8f2',problem:'При каких a уравнение |x − a| = x² имеет ровно два корня?',answers:['-1<a<1','-1 < a < 1']},
  {id:12,level:4,title:'Задача №19',desc:'Числа, делимость, логика, оценка',count:250,icon:'19',color:'#f4dfa9',problem:'Какой остаток при делении на 4 даёт число n² + 3n при n = 1?',answers:['0']}
];

let shown = 12, filter = 'all', query = '', solvedToday = 1, xp = 120;
const grid = document.getElementById('topicGrid');
const count = document.getElementById('catalogCount');
const modal = document.getElementById('modalBackdrop');
let currentTopic, taskAwarded = false;

function filteredTopics(){ return topics.filter(t => (filter === 'all' || String(t.level) === filter) && (t.title + t.desc).toLowerCase().includes(query)); }
function renderTopics(){
  const list = filteredTopics();
  grid.innerHTML = list.slice(0, shown).map(t => `<article class="topic-card" data-id="${t.id}" style="--bubble:${t.color}"><div class="topic-bubble">${t.icon}</div><span class="topic-level">УРОВЕНЬ ${t.level}</span><h3>${t.title}</h3><p>${t.desc}</p><div class="topic-footer"><b>Открыть тему →</b><span>${t.count} материалов</span></div></article>`).join('') || '<p class="no-results">Ничего не найдено. Попробуйте другую тему.</p>';
  const total = list.reduce((sum, t) => sum + t.count, 0);
  count.textContent = `Показано ${Math.min(shown,list.length)} из ${total.toLocaleString('ru-RU')} материалов`;
  document.getElementById('loadMore').style.visibility = shown >= list.length ? 'hidden' : 'visible';
  document.querySelectorAll('.topic-card').forEach(c => c.onclick = () => openTask(topics.find(t => t.id === +c.dataset.id)));
}
function hints(topic){
  const geometryTopic = ['Планиметрия', 'Стереометрия'].includes(topic.title);
  const generic = [
    ['Подсказка 1', 'Выпиши, что дано, и выдели искомую величину. Не начинай вычисления, пока не понял(а), какую формулу связывает эти данные.'],
    ['Подсказка 2', geometryTopic ? 'Сделай чертёж или схему. Отметь все известные углы, длины и связи между фигурами.' : 'Проверь условия применимости формулы и преобразуй выражение по одному действию за раз.'],
    ['Полный разбор', solutionFor(topic)]
  ];
  return generic.map(([name,text],i) => `<button class="hint ${i===0?'open':''}"><b>${name}</b><span>＋</span><div class="hint-content">${text}</div></button>`).join('');
}
function solutionFor(t){
  const solutions = {
    'Квадратные уравнения':'Переносить ничего не нужно: a = 1, b = −5, c = 6. D = b² − 4ac = 25 − 24 = 1. Тогда x₁ = (5 + 1)/2 = 3, x₂ = (5 − 1)/2 = 2. Ответ: 2; 3.',
    'Практические задачи':'После скидки осталось 80% исходной цены. Поэтому исходная цена равна 1440 / 0,8 = 1800. Ответ: 1800.',
    'Вероятность':'Благоприятствующих исходов 7, всего шаров 10. P = 7/10 = 0,7. Ответ: 0,7.',
    'Степени и логарифмы':'По определению логарифма x − 1 = 2³ = 8. Следовательно, x = 9. Проверка ОДЗ: x − 1 > 0, условие выполнено.',
    'Тригонометрия':'На единичной окружности синус равен 1/2 в I и II четвертях: x = π/6 и x = 5π/6. Оба корня лежат на данном отрезке.',
    'Планиметрия':'Гипотенуза равна √(6² + 8²) = 10. В прямоугольном треугольнике радиус описанной окружности равен половине гипотенузы: R = 5.',
    'Стереометрия':'Для прямой призмы V = Sосн · h. Подставляем: V = 12 · 5 = 60.',
    'Производная':'f′(x) = 3x² − 3 = 3(x − 1)(x + 1). Критические точки: −1 и 1. Изменение знака производной покажет: в −1 максимум, в 1 минимум.',
    'Экономические задачи':'Каждый год сумма умножается на 1,1. Через два года: 100000 · 1,1² = 121000 ₽.',
    'Графики и таблицы':'Найди на оси x точку 4, проведи вертикаль до пересечения с графиком и считай соответствующую ординату. Всегда проверяй масштаб осей.',
    'Параметры':'Раздели решение на случаи по положению параметра. Удобнее рассмотреть графики y = |x − a| и y = x²: число корней — это число их пересечений.',
    'Задача №19':'Разложи n² + 3n = n(n + 3). Исследуй остатки n при делении на 4: 0, 1, 2, 3. Такой перебор — корректный способ доказать условие делимости.'
  }; return solutions[t.title] || 'Разберите условие на части, выразите неизвестную через известные величины и обязательно проверьте полученный ответ.';
}
function openTask(topic){
  currentTopic = topic;
  document.getElementById('modalMeta').textContent = `Уровень ${topic.level} · ${topic.count} вариантов в банке`;
  document.getElementById('modalTitle').textContent = topic.title;
  document.getElementById('problemBox').textContent = topic.problem;
  document.getElementById('hintSteps').innerHTML = hints(topic);
  document.getElementById('answerInput').value = '';
  document.getElementById('answerInput').disabled = false;
  document.getElementById('checkAnswer').disabled = false;
  document.getElementById('checkAnswer').textContent = 'Проверить';
  document.getElementById('answerFeedback').textContent = '';
  document.getElementById('answerFeedback').className = 'answer-feedback';
  taskAwarded = false;
  modal.hidden = false; document.body.style.overflow='hidden';
  document.querySelectorAll('.hint').forEach(h => h.onclick = () => h.classList.toggle('open'));
}
function closeTask(){modal.hidden=true;document.body.style.overflow=''}
function addXp(){if(!taskAwarded){xp += 20; document.getElementById('topXp').textContent=xp; taskAwarded=true;}closeTask(); const toast=document.getElementById('toast');toast.classList.add('visible');setTimeout(()=>toast.classList.remove('visible'),2600)}
function normalizeAnswer(value){return value.toLowerCase().replaceAll(' ','').replaceAll('−','-').replaceAll('π','pi').replaceAll(',', '.');}
function checkAnswer(){
  const input = document.getElementById('answerInput');
  const feedback = document.getElementById('answerFeedback');
  const entered = normalizeAnswer(input.value);
  if(!entered){feedback.textContent='Введите ответ, чтобы проверить его.';feedback.className='answer-feedback bad';return;}
  const correct = currentTopic.answers.some(answer => normalizeAnswer(answer) === entered);
  feedback.textContent = correct ? 'Верно! Отличная работа — можно переходить к следующей задаче.' : 'Пока нет. Воспользуйтесь подсказкой и попробуйте ещё раз.';
  feedback.className = `answer-feedback ${correct ? 'good' : 'bad'}`;
  if(correct){if(!taskAwarded){xp += 20; document.getElementById('topXp').textContent=xp; taskAwarded=true;}input.disabled=true; document.getElementById('checkAnswer').disabled=true; document.getElementById('checkAnswer').textContent='Верно ✓';}
}

document.getElementById('filters').onclick = e => { if(!e.target.matches('.filter'))return; document.querySelectorAll('.filter').forEach(x=>x.classList.remove('selected'));e.target.classList.add('selected');filter=e.target.dataset.filter;shown=12;renderTopics() };
document.getElementById('taskSearch').oninput = e => {query=e.target.value.trim().toLowerCase();shown=12;renderTopics()};
document.getElementById('loadMore').onclick=()=>{shown+=6;renderTopics()};
document.getElementById('closeModal').onclick=closeTask; modal.onclick=e=>{if(e.target===modal)closeTask()};
document.getElementById('showSolution').onclick=()=>document.querySelectorAll('.hint').forEach(h=>h.classList.add('open'));
document.getElementById('solveTask').onclick=addXp;
document.getElementById('checkAnswer').onclick=checkAnswer;
document.getElementById('answerInput').onkeydown=e=>{if(e.key==='Enter')checkAnswer()};
document.getElementById('randomTask').onclick=()=>openTask(topics[Math.floor(Math.random()*topics.length)]);
document.querySelectorAll('[data-open-stage]').forEach(btn=>btn.onclick=()=>{filter='2';document.querySelectorAll('.filter').forEach(x=>x.classList.toggle('selected',x.dataset.filter==='2'));document.getElementById('library').scrollIntoView();renderTopics()});
document.querySelectorAll('.daily-task:not(.checked)').forEach(task=>task.onclick=()=>{if(!task.classList.contains('checked')){task.classList.add('checked');solvedToday++;document.getElementById('todayProgress').textContent=solvedToday;document.getElementById('wideProgress').style.width=`${solvedToday/3*100}%`;if(task.dataset.topic)openTask(topics.find(t=>t.title===task.dataset.topic))}});
renderTopics();
document.addEventListener('DOMContentLoaded',()=>{const footer=document.querySelector('.footer .container');const links=document.createElement('div');links.innerHTML='<a href="/sites/physics/">Физика ↗</a><a href="/sites/russian/">Русский ↗</a>';links.style.cssText='display:flex;gap:12px;margin-left:auto';links.querySelectorAll('a').forEach(a=>a.style.cssText='font-size:9px;font-weight:800;color:#ca7c65;text-decoration:none');footer.querySelector('p').after(links);footer.lastElementChild.style.marginLeft='0'});
setTimeout(()=>{const f=document.querySelector('.footer .container');if(f&&!f.querySelector('a[href="/sites/physics/"]')){const d=document.createElement('div');d.innerHTML='<a href="/sites/physics/">Физика ↗</a><a href="/sites/russian/">Русский ↗</a>';d.style.cssText='display:flex;gap:12px;margin-left:auto';d.querySelectorAll('a').forEach(a=>a.style.cssText='font-size:9px;font-weight:800;color:#ca7c65;text-decoration:none');f.querySelector('p').after(d);f.lastElementChild.style.marginLeft='0'}},100);
setTimeout(()=>{const checkWithAnswer=()=>{const input=document.getElementById('answerInput'),feedback=document.getElementById('answerFeedback'),entered=normalizeAnswer(input.value);if(!entered){feedback.textContent='Введите ответ, чтобы проверить его.';feedback.className='answer-feedback bad';return}const correct=currentTopic.answers.some(answer=>normalizeAnswer(answer)===entered),right=currentTopic.answers[0];feedback.textContent=correct?`Верно! Правильный ответ: ${right}.`:`Пока нет. Правильный ответ: ${right}. Откройте разбор, чтобы увидеть ход решения.`;feedback.className=`answer-feedback ${correct?'good':'bad'}`;if(correct){if(!taskAwarded){xp+=20;document.getElementById('topXp').textContent=xp;taskAwarded=true}input.disabled=true;document.getElementById('checkAnswer').disabled=true;document.getElementById('checkAnswer').textContent='Верно ✓'}};document.getElementById('checkAnswer').onclick=checkWithAnswer;document.getElementById('answerInput').onkeydown=e=>{if(e.key==='Enter')checkWithAnswer()};},150);
setTimeout(()=>{const f=document.querySelector('.footer .container');const groups=[...f.querySelectorAll('div')].filter(d=>d.querySelector('a[href^="/sites/"]'));groups.slice(1).forEach(d=>d.remove())},400);
