function ANATHEMA(r){
 r=r||document;
 var edit=document.querySelector('.wsite-editor,#wsite-editor');
 r.querySelectorAll('[data-toc]').forEach(function(t){if(t.children.length)return;var hs=t.closest('.an-page').querySelectorAll('.an-text h2,.an-text h3');if(!hs.length){t.parentNode.style.display='none';return}hs.forEach(function(h,i){if(!h.id)h.id='s'+i;var a=document.createElement('a');a.href='#'+h.id;a.textContent=h.textContent;t.appendChild(a)})});
 r.querySelectorAll('a[href^="#"]:not([href^="#/"])').forEach(function(a){a.addEventListener('click',function(e){var x=document.getElementById(a.getAttribute('href').slice(1));if(x){e.preventDefault();var d=x.closest('details');if(d)d.open=true;x.scrollIntoView()}})});
 r.querySelectorAll('[data-filter]').forEach(function(i){i.addEventListener('input',function(){var q=i.value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim().replace(/\s+/g,'-');i.parentNode.querySelectorAll(i.dataset.filter).forEach(function(e){e.style.display=(e.dataset.name||'').indexOf(q)>-1?'':'none'})})});
 if(!edit)r.querySelectorAll('[data-tabs]').forEach(function(t){if(t.querySelector('[role=tablist]'))return;var ss=Array.prototype.slice.call(t.querySelectorAll('[data-tab]')),l=document.createElement('div');l.setAttribute('role','tablist');var bs=ss.map(function(s,n){var b=document.createElement('button');b.type='button';b.setAttribute('role','tab');b.textContent=s.dataset.tab;b.addEventListener('click',function(){sel(n)});l.appendChild(b);return b});function sel(n){ss.forEach(function(s,i){s.hidden=i!==n;bs[i].setAttribute('aria-selected',i===n)})}t.insertBefore(l,t.firstChild);sel(0)});
 if(!edit&&'IntersectionObserver' in window){var o=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('on');o.unobserve(e.target)}})});r.querySelectorAll('.an-row,.an-doors a,.an-houses a,.an-roots a').forEach(function(e){e.classList.add('reveal');o.observe(e)})}
}
(function(){
 var nav=document.querySelector('.an-nav'),b=document.querySelector('.an-burger'),top=document.querySelector('.an-top');
 b.addEventListener('click',function(){b.setAttribute('aria-expanded',nav.classList.toggle('open'))});
 /* no toque, o primeiro toque abre o submenu */
 nav.addEventListener('click',function(e){var a=e.target.closest('a');if(!a)return;var li=a.parentNode,sub=li.querySelector(':scope>.wsite-menu-wrap');if(sub&&window.innerWidth<=1100&&!li.classList.contains('open')){e.preventDefault();li.classList.add('open');return}nav.classList.remove('open');if(document.activeElement)document.activeElement.blur();nav.querySelectorAll('.open').forEach(function(x){x.classList.remove('open')})});
 top.addEventListener('click',function(){window.scrollTo(0,0)});
 addEventListener('scroll',function(){top.classList.toggle('on',window.scrollY>600)},{passive:true});
 if(!document.getElementById('view'))ANATHEMA();
})();
