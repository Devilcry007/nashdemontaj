'use strict';
(() => {
  const $ = sel => document.querySelector(sel);
  const all = sel => [...document.querySelectorAll(sel)];
  const svg = name => '<svg class="ico" aria-hidden="true"><use href="#'+name+'"/></svg>';
  const nav = $('#nav'), burger = $('.burger');
  function menu(open) {
    nav.classList.toggle('show',open);
    burger.setAttribute('aria-expanded',String(open));
    burger.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню');
  }
  burger.onclick = () => menu(!nav.classList.contains('show'));
  document.addEventListener('click', e => { if (!burger.contains(e.target)) menu(false) });
  document.addEventListener('focusin', e => {if (!e.target.closest('.header')) menu(false)});
  document.addEventListener('keydown', e => {
    if(e.key==='Escape' && nav.classList.contains('show')) {menu(false);burger.focus()}
  });
  const detail = $('#detail'), gallery = $('#gallery'), demo = $('#demo');
  all('[data-close]').forEach(button => button.onclick = () => button.closest('dialog').close());
  all('dialog').forEach(box => {
    box.addEventListener('click', e => {
      if(e.target!==box) return;
      const r=box.getBoundingClientRect();
      if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) box.close();
    });
  });
  // Только указанный владельцем российский номер может включить прямой набор.
  const digits=String(window.COMPANY_PHONE||'').replace(/\D/g,'').replace(/^[78](?=\d{10}$)/,'');
  if(/^\d{10}$/.test(digits)&&digits!=='8005553535') {
    const display = '+7 '+digits.slice(0,3)+' '+digits.slice(3,6)+'-'+digits.slice(6,8)+'-'+digits.slice(8);
    all('[data-phone]').forEach(n => n.textContent=display);
    all('.call').forEach(a => {a.href='tel:+7'+digits;a.setAttribute('aria-label','Позвонить по номеру '+display)});
    demo.remove();
  } else {
    all('.call').forEach(a => {
      a.setAttribute('aria-haspopup','dialog');
      a.onclick=event=>{event.preventDefault();demo.showModal()};
    });
  }
  const grid=$('#grid'), more=$('#more'), cats=all('[data-cat]');
  const names=['До','В работе','Результат'];
  let cat='all',expanded=false,object=null,index=0;
  const items = projects.map(item => {
    const card = document.createElement('button');
    card.className='project';
    card.setAttribute('aria-haspopup','dialog');
    card.setAttribute('aria-label',item.name+'. '+item.place+'. '+item.photos.length+' фото');
    const location=['Квартира','Нежилое помещение'].includes(item.place)?'':svg('pin');
    card.innerHTML='<span class="preview"><img loading="lazy" decoding="async" alt="" width="760" height="510" src="assets/thumb-'+item.cover+'.webp"><span class="qty">'+svg('photos')+item.photos.length+' фото</span></span><b>'+item.name+'</b><span class="place">'+location+item.place+'</span>';
    card.onclick=()=>openProject(item);
    grid.appendChild(card);
    return {card,item};
  });
  function filter() {
    cats.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.cat===cat)));
    let found=0;
    for(const {card,item} of items) {
      const match = cat==='all' || cat===item.cat;
      if(match) found++;
      card.hidden=!match || (cat==='all'&&!expanded&&found>3);
    }
    more.hidden=cat!=='all'||found<=3;
    more.textContent=expanded?'Свернуть работы':'Показать ещё '+(found-3)+' работ';
    more.setAttribute('aria-expanded',String(expanded));
    more.setAttribute('aria-controls','grid');
  }
  cats.forEach(b=>b.onclick=()=>{cat=b.dataset.cat;expanded=false;filter()});
  more.onclick=()=>{
    expanded=!expanded;filter();
    if(!expanded) {
      $('#works').scrollIntoView();
      cats[0].focus({preventScroll:true});
    } else {
      items[3].card.focus({preventScroll:true});
      items[3].card.scrollIntoView({block:'nearest'});
    }
  };
  filter();
  all('[data-service]').forEach(btn=>{
    btn.setAttribute('aria-haspopup','dialog');
    btn.onclick=()=>{
      const [title,scope,hint,key]=services[+btn.dataset.service];
      $('#detail-title').textContent=title;
      $('.service-icon use').setAttribute('href',btn.querySelector('use').getAttribute('href'));
      $('#scope').textContent=scope;
      $('#hint').textContent=hint;
      $('#example').onclick=()=>openProject(projects.find(x=>x.key===key));
      detail.showModal();
      detail.scrollTop=0;
    };
  });
  const stage=$('.stage'), image=$('#shot'), phases=$('#phases');
  function openProject(item){
    object=item;
    $('#project-title').textContent=object.name;
    $('#description').textContent=object.text;
    phases.replaceChildren();
    for(const phase of new Set(item.photos.map(p=>p[1]))) {
      const b=document.createElement('button');
      b.dataset.phase=phase;
      b.textContent=names[phase];
      b.onclick=()=>show(item.photos.findIndex(p=>p[1]===phase));
      phases.append(b);
    }
    phases.hidden=phases.childElementCount<2;
    show(0);
    gallery.showModal();
    gallery.scrollTop=0;
  }
  function show(n){
    const count=object.photos.length;
    index=(n+count)%count;
    const [file,phase,caption]=object.photos[index];
    image.alt=caption;
    image.src='assets/work/'+file+'.webp';
    $('#counter').textContent=(index+1)+' / '+count;
    $('#caption').textContent=caption;
    [...phases.children].forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.phase===phase)));
    if(!navigator.connection?.saveData) {
      const neighbor=new Image();
      neighbor.src='assets/work/'+object.photos[(index+1)%count][0]+'.webp';
    }
  }
  $('.prev').onclick=()=>show(index-1);
  $('.next').onclick=()=>show(index+1);
  gallery.addEventListener('keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft') {
      e.preventDefault();show(index+(e.key==='ArrowRight'?1:-1));
    }
  });
  let touch=null;
  stage.addEventListener('touchstart',e=>{
    touch=e.touches.length===1 && !e.target.closest('button')?e.touches[0]:null;
  },{passive:true});
  stage.addEventListener('touchend',e=>{
    if(!touch)return;
    const dx=e.changedTouches[0].clientX-touch.clientX;
    const dy=e.changedTouches[0].clientY-touch.clientY;
    if(Math.abs(dx)>40 && Math.abs(dx)>Math.abs(dy)*1.35) show(index+(dx<0?1:-1));
    touch=null;
  },{passive:true});
  stage.addEventListener('touchcancel',()=>touch=null,{passive:true});
})();
