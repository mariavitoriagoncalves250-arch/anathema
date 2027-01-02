/* Sistema de Apadrinhamento: organiza o texto de dados/paginas/apadrinhamento-divino.json (editável no painel).
   Apenas explica: não há sorteio, rolagem, escolha nem registro. */
(function(){
var view=document.getElementById('view');if(!view)return;
var el=function(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
var btn=function(cls,text,fn){var b=el('button',cls,text);b.type='button';b.onclick=function(){fn(b)};return b};
var all=function(s,r){return Array.prototype.slice.call(r.querySelectorAll(s))};
var txt=function(n){return n.textContent.trim()};
var add=function(box,nodes){nodes.forEach(function(n){box.appendChild(n)});return box};
var drawer,bar,spy;
var I={
 selo:'M20 4l4 11 12 1-9 8 3 12-10-7-10 7 3-12-9-8 12-1z',
 rito:'M10 36V18c0-8 4-13 10-15 6 2 10 7 10 15v18M6 36h28M20 14v8',
 dado:'M20 4l14 8v16l-14 8-14-8V12zM20 4l-8 20h16zM6 12l6 12-6 4M34 12l-6 12 6 4M12 24l8 12 8-12',
 elo:'M17 12h-4a8 8 0 0 0 0 16h4M23 12h4a8 8 0 0 1 0 16h-4M14 20h12',
 balanca:'M20 6v28M10 34h20M8 11h24M8 11L3 23h10zM32 11l-5 12h10z',
 troca:'M6 14h25l-7-7M34 26H9l7 7',
 ruptura:'M17 12h-4a8 8 0 0 0 0 16h4M23 12h4a8 8 0 0 1 0 16h-4M22 4l-4 10M18 26l-2 10',
 coroa:'M8 30V12l7 8 5-12 5 12 7-8v18zM8 34h24',
 pergunta:'M14 14c0-9 14-9 13 0 0 5-7 6-7 12M20 32v2',
 escudo:'M20 5l13 5v9c0 9-6 14-13 17-7-3-13-8-13-17v-9z',
 livro:'M8 9c6-2 10-1 12 2 2-3 6-4 12-2v22c-6-2-10-1-12 2-2-3-6-4-12-2zM20 11v22',
 moeda:'M20 7a13 13 0 1 0 .1 0M20 13v14M14 17h12',
 nevoa:'M6 13h20M12 20h24M5 27h18M28 27h6',
 olho:'M4 20c9-14 23-14 32 0-9 14-23 14-32 0zM20 15a5 5 0 1 0 .1 0',
 lamina:'M31 5l-18 20 3 3L35 9V5zM10 23l8 8M13 28l-7 7'};
var icon=function(k){var s=el('span','tr-ico');s.innerHTML='<svg viewBox="0 0 40 40" aria-hidden="true"><path d="'+I[k]+'"/></svg>';return s};
var MODULOS=[[/o que é/i,'O vínculo','selo'],[/rito/i,'O Rito','rito'],[/sorteio das/i,'A escolha','dado'],[/natureza das/i,'Relações divinas','elo'],[/benefícios/i,'Benefícios e riscos','balanca'],[/pedidos/i,'Intervenções e exigências','troca'],[/ruptura do/i,'A ruptura','ruptura'],[/desafio/i,'Desafio e usurpação','coroa'],[/integração/i,'Na prática','livro'],[/perguntas/i,'Dúvidas e consulta','pergunta']];
var CARDS=[[/protetora/i,'escudo',/protetor poderá/i],[/mentoria/i,'livro',/várias delas/i],[/conveniência/i,'moeda'],[/indiferente/i,'nevoa',null,/indiferente/i],[/manipuladora/i,'olho',null,/manipulador/i],[/hostil/i,'lamina',null,/hostil/i]];

function cleanup(){document.body.classList.remove('ap-on');if(drawer&&!drawer.hidden)document.body.classList.remove('cb-lock');[drawer,bar].forEach(function(x){if(x)x.remove()});drawer=bar=null;if(spy){removeEventListener('scroll',spy);spy=null}}
function jump(t){var d=t.closest('details');if(d)d.open=true;t.scrollIntoView()}
var kids=function(s){return all(':scope>*',s.el).filter(function(n){return n.tagName!=='H2'})};
var tag=function(s,t){return kids(s).filter(function(n){return n.tagName===t})};
function groups(s){var g=[],c=null;kids(s).forEach(function(n){if(n.tagName==='H3'){c={h:n,nome:txt(n),itens:[]};g.push(c)}else if(c)c.itens.push(n)});return g}
function rows(t){return t?all('tr',t).slice(1).map(function(r){return all('td',r).map(txt)}):[]}
function box(label,nodes,cls){var d=el('details','tr-more'+(cls?' '+cls:''));d.appendChild(el('summary',null,label));return add(d,nodes)}
function chips(u,cls){if(u)u.classList.add('tr-chips',cls||'ap-c')}
function duo(a,b,seta){var d=el('div','ap-duo');d.appendChild(el('span',null,a));d.appendChild(el('i',null,seta||'→'));d.appendChild(el('span',null,b));return d}
function column(title,cls,nodes){var d=el('div',cls);d.appendChild(el('h3',null,title));return add(d,nodes)}

var BUILD=[
[/regra soberana/i,function(s){s.el.classList.add('tr-law');chips(tag(s,'UL')[0])}],
[/rito/i,function(s){var ol=tag(s,'OL')[0];if(!ol)return;var line=el('ol','tr-time');all('li',ol).forEach(function(li,i){var n=el('li'),h=el('div','tr-step');h.appendChild(el('i',null,String(i+1)));h.appendChild(el('span',null,txt(li)));n.appendChild(h);line.appendChild(n)});ol.remove();s.el.insertBefore(line,s.el.children[1])}],
[/sorteio das/i,function(s){var seen=[];tag(s,'DIV').concat(tag(s,'TABLE')).forEach(function(w){var t=w.tagName==='TABLE'?w:w.querySelector('table');if(!t)return;var g=el('div','ap-dice'),head=txt(t.querySelector('tr').firstElementChild);
  rows(t).forEach(function(r){var dup=seen.indexOf(r[1])>-1;seen.push(r[1]);var f=el('figure',dup?'dup':null);f.appendChild(el('b',null,r[1]));f.appendChild(el('figcaption',null,r[0]+(dup?' · repetido':/nova/i.test(head)?' · '+head.toLowerCase():'')));g.appendChild(f)});w.replaceWith(g)});
  tag(s,'P').forEach(function(p){if(/rolagens oficiais/i.test(txt(p)))p.className='tr-alert'})}],
[/escolhendo/i,function(s){var u=tag(s,'UL')[0];if(!u)return;var g=el('div','ap-cards');g.setAttribute('aria-label','Ilustração: três opções, cada uma com nome e domínio');
  ['I','II','III'].forEach(function(n){var c=el('div');c.appendChild(el('i',null,n));c.appendChild(icon('dado'));all('li',u).forEach(function(li){c.appendChild(el('span',null,txt(li).replace(/^Seu |\.$/g,'')))});g.appendChild(c)});chips(u);u.after(g)}],
[/identidade/i,function(s){chips(tag(s,'UL')[0],'tr-no')}],
[/natureza das/i,function(s,get){var g=el('div','ap-rel'),ex=get(/exemplos/i),exs=ex?groups(ex):[],ps=tag(s,'P');
  groups(s).forEach(function(x){var def=CARDS.filter(function(c){return c[0].test(x.nome)})[0]||[0,'elo'],c=el('article'),more=x.itens.slice(1,2).filter(function(n){return !/^(Essas|Uma mesma|Um padrinho|O relacionamento)/.test(txt(n))});
   c.appendChild(icon(def[1]));c.appendChild(x.h);c.appendChild(x.itens[0]);
   if(def[2]){var f=ps.filter(function(p){return def[2].test(txt(p))})[0];if(f)more.push(f.cloneNode(true))}
   if(def[3]){var e=exs.filter(function(y){return def[3].test(y.nome)})[0];if(e){more.push(el('h4',null,'Exemplo'));e.itens.forEach(function(n){more.push(n.cloneNode(true))})}}
   if(more.length)c.appendChild(box('Saiba mais',more));g.appendChild(c)});
  s.el.insertBefore(g,s.el.querySelector(':scope>p:not(:nth-child(-n+3))'))}],
[/benefícios/i,function(s){var u=tag(s,'UL'),h=tag(s,'H3')[0];if(u.length<2||!h)return;var g=el('div','ap-cmp');u[0].before(g);g.appendChild(column('O que pode oferecer','yes',[u[0]]));g.appendChild(column(txt(h),'no',[u[1]]));h.remove();
  tag(s,'P').forEach(function(p){if(/não existe uma recompensa|não garante/i.test(txt(p)))p.className='tr-alert'})}],
[/pedidos/i,function(s){var u=tag(s,'UL')[0];if(u){chips(u);u.previousElementSibling.before(duo('Apadrinhado pede auxílio','Padrinho decide'))}}],
[/exigências/i,function(s){var u=tag(s,'UL')[0];if(u){chips(u);u.previousElementSibling.before(duo('Padrinho exige','Apadrinhado aceita ou recusa'))}}],
[/ruptura do/i,function(s){var u=tag(s,'UL'),ol=tag(s,'OL')[0];chips(u[0]);if(!ol||u.length<2)return;var f=el('div','ap-flow');all('li',ol).forEach(function(li){f.appendChild(el('span',null,txt(li)))});
  var k=el('div','ap-fork');all('li',u[1]).forEach(function(li){k.appendChild(el('span',null,txt(li)))});f.appendChild(k);ol.replaceWith(f);u[1].remove()}],
[/perda dos/i,function(s){var g=groups(s),own=g.filter(function(x){return /próprios/i.test(x.nome)})[0],giv=g.filter(function(x){return /concedidos/i.test(x.nome)})[0],ex=g.filter(function(x){return /exemplo/i.test(x.nome)})[0];if(!own||!giv)return;
  var w=el('div','ap-cmp');own.h.before(w);w.appendChild(column('✓ '+own.nome,'yes',own.itens));own.h.remove();var tail=giv.itens.splice(2);w.appendChild(column('✕ '+giv.nome,'no',giv.itens));giv.h.remove();
  if(ex){var p=el('div','ap-four');['Caminho','Caminho','Caminho','Padrinho'].forEach(function(n,i){var c=el('span',i===3?'lost':null,n);c.appendChild(el('b',null,i===3?'perdida':'preservada'));p.appendChild(c)});ex.h.after(p)}}],
[/desafio/i,function(s){s.el.classList.add('ap-rise')}],
[/usurpação/i,function(s){s.el.classList.add('ap-rise');chips(tag(s,'UL')[0]);tag(s,'P').forEach(function(p){if(/^(Desafiar|Derrotá|E conquistar)/.test(txt(p)))p.className='ap-verse ap-big'})}],
[/exemplos/i,function(s){var ds=groups(s).map(function(x){var d=box(x.nome,[]);x.h.before(d);add(d,x.itens);x.h.remove();return d});openAll(ds)}],
[/perguntas/i,function(s){var ds=[],cur=null;kids(s).forEach(function(n){var q=n.tagName==='P'&&n.children.length===1&&n.firstElementChild.tagName==='STRONG'&&/\?$/.test(txt(n));
  if(q){cur=box(txt(n),[],'cb-faq');n.replaceWith(cur);ds.push(cur)}else if(cur)cur.appendChild(n)});openAll(ds)}]];
function openAll(ds){if(ds.length<2)return;var b=btn('cb-link','Abrir tudo',function(b){var o=ds.some(function(d){return !d.open});ds.forEach(function(d){d.open=o});b.textContent=o?'Fechar tudo':'Abrir tudo'});ds[0].before(b)}

function enhance(){
 if(!/^#\/apadrinhamento-divino(~|$)/.test(location.hash)){cleanup();return}
 var page=view.querySelector('.an-page'),text=page&&page.querySelector('.an-text');
 if(!text||text.dataset.ap||!text.querySelector('h2'))return;
 cleanup();text.dataset.ap='1';text.classList.add('tr-text','ap-text');document.body.classList.add('ap-on');
 var toc=page.querySelector('.an-toc');if(toc)toc.remove();
 var secs=[],cur=null;
 all(':scope>*',text).forEach(function(n){
  if(n.tagName==='H2'){var m=/^\s*(\d+)\.\s*(.*)$/.exec(n.textContent),num=m?m[1]:'',name=m?m[2]:txt(n);
   cur=el('section','cb-sec');cur.id='apad-'+(secs.length+1);n.textContent='';n.removeAttribute('id');
   if(num)n.appendChild(el('span','cb-num',num));n.appendChild(document.createTextNode(name));cur.appendChild(n);secs.push({el:cur,num:num,name:name});return}
  if(cur)cur.appendChild(n)});
 var get=function(re){return secs.filter(function(s){return re.test(s.name)})[0]};
 all('.cb-sec>p',{querySelectorAll:function(q){return secs.reduce(function(a,s){return a.concat(all(':scope>p',s.el))},[])}}).forEach(function(p){if(/^(Algumas?|Outr[ao]s) /.test(txt(p))&&txt(p).length<110)p.className='ap-verse'});
 BUILD.forEach(function(b){var s=get(b[0]);if(s)b[1](s,get)});
 /* exemplos soltos viram elementos expansíveis */
 secs.forEach(function(s){if(/perda dos/i.test(s.name))return;groups(s).forEach(function(x){if(!/^exemplo/i.test(x.nome))return;var d=box(x.nome,[]);x.h.before(d);add(d,x.itens);x.h.remove();if(d.querySelector('.ap-dice'))d.open=true})});

 var ref=get(/consulta rápida/i),now=el('div','tr-now');
 rows(ref&&ref.el.querySelector('table')).filter(function(r){return /^(Sorteio inicial|Local do|Opções finais|Padrinhos por|Ruptura)/i.test(r[0])}).forEach(function(r){var d=el('div');d.appendChild(el('span',null,r[0]));d.appendChild(el('b',null,r[1]));now.appendChild(d)});
 var hero=el('div','ap-hero');hero.innerHTML='<svg viewBox="0 0 320 170" aria-hidden="true"><g class="r">'+[0,1,2,3,4,5,6,7,8,9,10,11,12].map(function(i){var a=Math.PI*(1+i/12),c=Math.cos(a),n=Math.sin(a),r=i%2?108:132;return '<path d="M'+(160+78*c)+' '+(140+78*n)+'L'+(160+r*c)+' '+(140+r*n)+'"/>'}).join('')+'</g><path d="M92 140a68 68 0 0 1 136 0M106 140a54 54 0 0 1 108 0M40 140h240"/><path class="k" d="M166 70l-9 20 11 9-13 21 6 8-8 12"/><path d="M122 122q38-34 76 0-38 30-76 0zM160 112a9 9 0 1 0 .1 0"/></svg>';

 var mods=[],m=null;
 secs.forEach(function(s){if(/considerações/i.test(s.name)){s.fim=true;s.el.classList.add('tr-end');return}var def=MODULOS.filter(function(x){return x[0].test(s.name)})[0];if(def||!m){def=def||MODULOS[0];m={nome:def[1],ico:def[2],secs:[]};mods.push(m)}m.secs.push(s)});
 var index=el('nav','tr-index');index.setAttribute('aria-label','Sumário do sistema de apadrinhamento');
 mods.forEach(function(x,i){x.head=el('header','tr-mod');x.head.appendChild(icon(x.ico));x.head.appendChild(el('p',null,x.nome));
  var card=el('div');card.appendChild(icon(x.ico));card.appendChild(btn('tr-mtitle',x.nome,function(){jump(x.head)}));
  x.secs.forEach(function(s){card.appendChild(btn(null,s.name,function(){jump(s.el)}))});index.appendChild(card)});
 text.textContent='';add(text,[hero,now,index]);
 mods.forEach(function(x){text.appendChild(x.head);x.secs.forEach(function(s){text.appendChild(s.el)})});
 secs.filter(function(s){return s.fim}).forEach(function(s){text.appendChild(s.el)});
 floating(secs,get(/ruptura do/i),ref);
}

function floating(secs,split,ref){
 bar=el('div','cb-bar');drawer=el('div','cb-drawer');drawer.hidden=true;
 drawer.innerHTML='<div class="cb-shade"></div><div class="cb-panel" role="dialog" aria-modal="true" aria-labelledby="ap-dt"><header><h2 id="ap-dt"></h2><button type="button" class="cb-x" aria-label="Fechar">✕</button></header><div class="cb-body"></div></div>';
 var title=drawer.querySelector('h2'),body=drawer.querySelector('.cb-body'),x=drawer.querySelector('.cb-x'),opener;
 var close=function(){drawer.hidden=true;document.body.classList.remove('cb-lock');if(opener)opener.focus()};
 x.onclick=close;drawer.querySelector('.cb-shade').onclick=close;drawer.addEventListener('keydown',function(e){if(e.key==='Escape')close()});
 var open=function(t,node,from){title.textContent=t;body.textContent='';body.appendChild(node);opener=from;drawer.hidden=false;document.body.classList.add('cb-lock');body.scrollTop=0;x.focus()};
 var b=function(label,fn){var e=btn(null,label,fn);bar.appendChild(e);return e};
 b('Seções',function(from){var n=el('nav','cb-list');secs.forEach(function(s){var a=btn(null,null,function(){close();jump(s.el)});a.appendChild(el('b',null,s.num||'·'));a.appendChild(document.createTextNode(s.name));n.appendChild(a)});open('Seções',n,from)});
 if(split)b('Ruptura',function(){jump(split.el)});
 if(ref)b('Consulta',function(from){var c=ref.el.cloneNode(true);c.removeAttribute('id');c.querySelector('h2').remove();c.className='cb-quick tr-quickref';open('Consulta rápida',c,from)});
 b('↑',function(){window.scrollTo(0,0)}).setAttribute('aria-label','Voltar ao topo');
 document.body.appendChild(bar);document.body.appendChild(drawer);
 spy=function(){bar.classList.toggle('on',window.scrollY>280)};addEventListener('scroll',spy,{passive:true});spy();
}
new MutationObserver(enhance).observe(view,{childList:true});
addEventListener('hashchange',function(){if(!/^#\/apadrinhamento-divino(~|$)/.test(location.hash)&&location.hash.indexOf('#/')===0)cleanup()});
enhance();
})();
