'use strict';
const $ = s => document.querySelector(s);
const all = s => Array.from(document.querySelectorAll(s));
const icon = name => '<svg aria-hidden="true"><use href="#i-'+name+'"/></svg>';
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const header = $('header');
const menu = $('#menu');
function menuOpen(open) {
  header.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', open);
  menu.innerHTML = icon(open ? 'x' : 'menu');
}
menu.onclick = () => menuOpen(!header.classList.contains('open'));
document.addEventListener('click', e => {
  if (!e.composedPath().includes(menu) && header.classList.contains('open')) menuOpen(false);
});
const links = all('nav a');
const sections = links.map(a => $(a.hash));
function track() {
  header.classList.toggle('scrolled', scrollY > 32);
  const position = sections.findLastIndex(section => section.getBoundingClientRect().top <= innerHeight * .42);
  links.forEach((a,i)=> {
    if(i===position) a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  });
  $('.scenery').style.setProperty('--shift', reduced.matches ? '0px' : Math.min(scrollY,innerHeight)*.16+'px');
}
addEventListener('scroll',track,{passive:true});
addEventListener('resize',track);
track();

const modules = [
 ['gamepad-2','Online Fix','Настройка сетевой игры и профилей Steam и EOS.','Проверьте AppID и путь к исполняемому файлу. В модуле можно просмотреть конфигурацию поддерживаемой игры, сохранить профиль и восстановить исходные файлы.'],
 ['archive','Сохранения','Поиск прогресса и резервные копии в ZIP и RAR.','Проверьте найденные папки, количество файлов и размер будущего архива. Поддерживаемые резервные копии можно восстановить по исходным путям. Для RAR требуется WinRAR.'],
 ['puzzle','DLC Unlocker','Список дополнений и выбор отдельных DLC для игры.','Модуль определяет архитектуру выбранного приложения и показывает доступные настройки дополнений. Перед изменениями проверьте совместимость и резервную копию.'],
 ['blocks','CrocLua','Библиотека манифестов и интеграция со Steam.','Поиск по названию и AppID, импорт локальных файлов и карточки с обложками. На отдельной вкладке собраны настройки Steam, локальное облако и плагин Crocodile Manifest для Millennium.'],
 ['cpu','Гипервизор','Игровые ярлыки и состояние виртуализации Windows.','В одном разделе собраны профили запуска, информация о системных компонентах и состоянии VBS. Некоторые действия меняют параметры безопасности Windows и требуют перезагрузки.'],
 ['folder-down','Кряки','Каталог файлов, загрузки и работа с архивами.','Просматривайте сведения о сборках, размер и статус загрузки. Перед распаковкой проверяйте источник и целевую папку.'],
 ['wrench','Утилиты','Подборка программ и руководств для игроков.','Здесь собраны вспомогательные инструменты и материалы по их использованию. У сторонних программ свои требования и лицензии.'],
 ['users','Партнёры','Сообщества и проекты партнёров студии.','Читайте о проектах и переходите в их сообщества. Обновить список партнёров можно прямо в приложении.'],
 ['scan-line','OptiScaler','Настройка DLSS, FSR, XeSS и генерации кадров.','Проверьте библиотеки разных лаунчеров, выберите игру и настройте графические компоненты. Для установленных версий доступны проверка обновлений и групповое обновление.']
];
const modal = $('dialog');
function show(content, photo=false) {
  modal.classList.toggle('photo',photo);
  $('.content').innerHTML=content;
  modal.showModal();
  modal.scrollTop=0;
}
$('.close').onclick=()=>modal.close();
modal.onclick=e=>{
  const r=modal.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close();
};
modules.forEach(([symbol,title,brief,desc])=>{
  const card=document.createElement('button');
  card.className='card reveal';
  card.innerHTML=icon(symbol)+'<strong>'+title+'</strong><small>'+brief+'</small>'+icon('arrow-up-right');
  card.onclick=()=>show(icon(symbol)+'<h3>'+title+'</h3><p>'+desc+'</p>');
  card.onpointermove=e=>{
    const rect=card.getBoundingClientRect();
    card.style.setProperty('--x',e.clientX-rect.left+'px');
    card.style.setProperty('--y',e.clientY-rect.top+'px');
  };
  $('.cards').append(card);
});
const observer = new IntersectionObserver(entries=>{
  for(const entry of entries) if(entry.isIntersecting){
    entry.target.classList.remove('pending');
    observer.unobserve(entry.target);
  }
},{rootMargin:'0px 0px 30px'});
all('.reveal').forEach(el=>{
  el.classList.add('pending');
  observer.observe(el);
});

let hero=0, slide=0;
const articles=all('.copy article'), lands=all('.land');
const pages=articles.map((_,i)=>{
  const button=document.createElement('button');
  button.setAttribute('aria-label','Слайд '+(i+1));
  button.onclick=()=>selectHero(i);
  $('.steps').append(button);
  return button;
});
function selectHero(n){
  hero=(n+pages.length)%pages.length;
  pages.forEach((b,i)=>{
    b.setAttribute('aria-pressed',i===hero);
    articles[i].hidden=i!==hero;
    lands[i].classList.toggle('active',i===hero);
  });
  $('#current').textContent=String(hero+1).padStart(2,'0');
}
selectHero(0);
$('#prev').onclick=()=>selectHero(hero-1);
$('#next').onclick=()=>selectHero(hero+1);
// Sidebar order is shared with the module cards. Subviews stay beside their parent.
const groups = [
  ['home', 'Главная'],
  ...['fix','saves','dlc','lua','hypervisor','files','utilities','partners','optiscaler']
    .map((key,i)=>[key, modules[i][1]]),
  ['settings','Настройки'],
  ['social','Соцсети']
];
const subviews = {
  lua: [['lua','Игры'],['steam','Настройки Steam']],
  hypervisor: [['hypervisor','Гипервизор'],['anticheat','Античиты'],['vbs','VBS']],
  settings: [['settings','Настройки'],['home-light','Светлая тема']]
};
const screens = groups.flatMap(([key,title]) =>
  (subviews[key] || [[key,title]]).map(([file,label])=>({key,file,label,title}))
);
const goToScreen = file => selectSlide(screens.findIndex(item=>item.file===file));
const tabs=groups.map(([key,title])=>{
  const b=document.createElement('button');
  b.textContent=title;
  b.onclick=()=>goToScreen(key);
  $('.tabs').append(b);
  return b;
});
const variants=$('.variants');
function selectSlide(n){
  slide=(n+screens.length)%screens.length;
  const {key,file,label,title}=screens[slide];
  tabs.forEach((b,i)=>b.setAttribute('aria-pressed',groups[i][0]===key));
  if(variants.dataset.group!==key){
    variants.dataset.group=key;
    variants.replaceChildren();
    for(const [id,name] of subviews[key] || []){
      const choice=document.createElement('button');
      choice.textContent=name;
      choice.dataset.screen=id;
      choice.onclick=()=>goToScreen(id);
      variants.append(choice);
    }
    if(!subviews[key]) variants.textContent=title;
  }
  for(const choice of variants.children) choice.setAttribute('aria-pressed',choice.dataset.screen===file);
  const number=String(slide+1).padStart(2,'0')+' / '+screens.length;
  $('.position').textContent=number;
  const image=$('#zoom img');
  image.src='assets/'+file+'-ru-6.0.1.webp';
  image.alt=(label===title?title:title+' · '+label)+' — Crocodile Gena Studio';
  if(modal.open) $('.content').replaceChildren(image.cloneNode());
  else if(!reduced.matches) image.animate([{opacity:.4,transform:'scale(1.02)'},{opacity:1,transform:'none'}],{duration:420});
}
selectSlide(0);
$('[data-slide]').onclick=e=>goToScreen(e.currentTarget.dataset.slide);

$('#zoom').onclick=()=>show($('#zoom img').outerHTML,true);
$('#back').onclick=()=>selectSlide(slide-1);
$('#forward').onclick=()=>selectSlide(slide+1);
function swipe(el,move){
  let x,y;
  el.addEventListener('touchstart',e=>{x=e.touches[0].clientX;y=e.touches[0].clientY},{passive:true});
  el.addEventListener('touchend',e=>{
    const dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y;
    if(Math.abs(dx)>55 && Math.abs(dx)>Math.abs(dy)*1.6)move(dx>0?-1:1);
  });
}
swipe($('#home'),d=>selectHero(hero+d));
swipe($('.showcase'),d=>selectSlide(slide+d));
swipe(modal,d=>{if(modal.classList.contains('photo'))selectSlide(slide+d)});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape')menuOpen(false);
  if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
  const dir=e.key==='ArrowLeft'?-1:1;
  if(modal.open ? modal.classList.contains('photo') : links[2].hasAttribute('aria-current')) selectSlide(slide+dir);
  else if(!modal.open && links[0].hasAttribute('aria-current')) selectHero(hero+dir);
});

// Draw only while the scene is visible. Positions stay relative to the viewport.
const canvas=$('canvas'), ctx=canvas.getContext('2d'), weather=$('#weather');
const crystal=new Image();
crystal.src='assets/crystal.svg';
let snow=!reduced.matches,frame,visible=true,last=0,wind=0;
try{snow=!reduced.matches && localStorage.getItem('cgs-snow')!=='off'}catch{}
const flakes=Array.from({length:220},(_,i)=>({
  x:Math.random(),y:Math.random(),s:Math.random(),angle:Math.random()*6,star:i%15===0
}));
function size(){
  const density=Math.min(devicePixelRatio,1.6);
  canvas.width=canvas.clientWidth*density;canvas.height=canvas.clientHeight*density;
  ctx.setTransform(density,0,0,density,0,0);
}
function tick(time){
  const dt=Math.min(.05,(time-last)/1000);last=time;
  const w=canvas.clientWidth,h=canvas.clientHeight;
  ctx.clearRect(0,0,w,h);ctx.fillStyle='#e2f8ff';
  wind*=.976;
  for(const f of flakes.slice(0,Math.min(220,Math.round(w*.18)))){
    f.angle+=dt*.42;
    f.x=(1+f.x+dt*(Math.sin(f.angle)*9+wind)*(f.s+.3)/w)%1;
    f.y=(f.y+dt*(12+f.s*42)/h)%1;
    ctx.globalAlpha=.2+f.s*.57;
    const x=w*f.x,y=h*f.y,r=.5+f.s*1.6;
    if(f.star&&crystal.naturalWidth){
      ctx.save();ctx.translate(x,y);ctx.rotate(f.angle);ctx.drawImage(crystal,-6*r,-6*r,12*r,12*r);ctx.restore();
    }else{
      ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
    }
  }
  frame=requestAnimationFrame(tick);
}
function refresh(){
  cancelAnimationFrame(frame);
  canvas.hidden=!snow;
  weather.setAttribute('aria-pressed',snow);
  weather.title=snow?'Отключить снегопад':'Включить снегопад';
  if(snow && visible && !document.hidden){size();frame=requestAnimationFrame(tick)}
}
weather.onclick=()=>{
  snow=!snow;refresh();
  try{localStorage.setItem('cgs-snow',snow?'on':'off')}catch{}
};
$('#home').onpointermove=e=>{wind=Math.max(-65,Math.min(65,wind+e.movementX*.7))};
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh()}).observe($('#home'));
addEventListener('resize',refresh);
document.addEventListener('visibilitychange',refresh);
reduced.addEventListener('change',()=>{snow=!reduced.matches;refresh();track()});
refresh();

// The stable download URL works even when the public API is rate-limited.
fetch('https://api.github.com/repos/LeoBanned/crocodile-gena-studio-releases/releases/latest')
  .then(r=>r.ok?r.json():null).then(release=>{
    if(!release)return;
    const asset=release.assets.find(a=>a.name==='CrocodileGenaStudio.exe');
    if(/^v?\d+\.\d+\.\d+$/.test(release.tag_name)) $('[data-version]').textContent=release.tag_name;
    if(!asset) all('[data-download]').forEach(a=>a.href='https://github.com/LeoBanned/crocodile-gena-studio-releases/releases/latest');
  }).catch(()=>{});
