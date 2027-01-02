/* Sistema de Magia: organiza o texto de dados/paginas/magia.json (editável no painel).
   Novo Caminho = um título "Caminho de ..." (Título 3) na seção dos Caminhos: vira cartão sozinho.
   O diagrama é desenhado a partir da tabela "Caminho | Neutraliza". Só age em #/magia. */
(function(){
var view=document.getElementById('view');if(!view)return;
var el=function(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
var btnEl=function(cls,text,fn){var b=el('button',cls,text);b.type='button';b.onclick=function(){fn(b)};return b};
var all=function(s,r){return Array.prototype.slice.call(r.querySelectorAll(s))};
var key=function(t){return String(t).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()};
var drawer,bar,spy;

/* sinais próprios: cada Caminho tem um desenho, para não depender de cor */
var G={
 alma:'<path d="M20 5C28 15 31 21 31 26a11 11 0 0 1-22 0c0-5 3-11 11-21z"/><circle cx="20" cy="26" r="3.5"/>',
 ordem:'<path d="M8 8h24v24H8zM20 8v24M8 20h24"/>',
 realidade:'<path d="M20 4l14 8v16l-14 8-14-8V12zM6 12l14 8 14-8M20 20v16"/>',
 fim:'<path d="M9 7h22L9 33h22zM6 20h6M28 20h6"/>',
 caos:'<path d="M20 20L7 5M20 20l15 3M20 20L11 35M20 20l9-15M20 20L5 24M20 20l8 13"/>',
 destino:'<circle cx="20" cy="20" r="14"/><path d="M4 31C16 30 14 10 36 9"/><circle cx="20" cy="20" r="2.5"/>',
 outro:'<path d="M20 4l5 11 11 5-11 5-5 11-5-11-11-5 11-5z"/>'};
var glyph=function(name){return '<svg viewBox="0 0 40 40" aria-hidden="true">'+(G[key(name)]||G.outro)+'</svg>'};

function cleanup(){document.body.classList.remove('mg-on');[drawer,bar].forEach(function(x){if(x)x.remove()});drawer=bar=null;if(spy){removeEventListener('scroll',spy);spy=null}}
function jump(t){if(t.tagName==='DETAILS')t.open=true;t.scrollIntoView()}

/* separa os filhos de uma seção em blocos iniciados por um Título 3 */
function groups(sec,test){var out=[],cur=null;all(':scope>*',sec).forEach(function(n){
 if(n.tagName==='H3'){cur=test(n.textContent)?[n]:null;if(cur)out.push(cur);return}
 if(n.tagName==='H2')cur=null;else if(cur)cur.push(n)});return out}

function cycle(sec){var rows=[];all('table',sec).some(function(t){var tr=all('tr',t);if(tr.length<2||!/neutraliza/i.test(tr[0].textContent))return false;
  tr.slice(1).forEach(function(r){var c=all('td',r).map(function(x){return x.textContent.trim()});if(c[0]&&c[1])rows.push([c[0],c[1]])});return true});
 var next={},names=[],order=[],seen={};
 rows.forEach(function(r){next[r[0]]=r[1];r.forEach(function(n){if(names.indexOf(n)<0)names.push(n)})});
 for(var n=names[0];n&&!seen[n];n=next[n]){seen[n]=1;order.push(n)}
 names.forEach(function(n){if(!seen[n])order.push(n)});
 return {rows:rows,order:order,
  beats:function(a){return rows.filter(function(r){return r[0]===a}).map(function(r){return r[1]})},
  loses:function(a){return rows.filter(function(r){return r[1]===a}).map(function(r){return r[0]})}}}

/* ---------- diagrama circular ---------- */
function wheel(c,reasons){
 var box=el('figure','mg-cycle'),stage=el('div','mg-stage'),info=el('div','mg-info'),N=c.order.length,R=148,rad=Math.PI/180;
 info.setAttribute('aria-live','polite');
 var ang=function(i){return -90+i*360/N},pt=function(a,r){return [200+r*Math.cos(a*rad),200+r*Math.sin(a*rad)]},f=function(p){return p[0].toFixed(1)+' '+p[1].toFixed(1)};
 var head=function(tip,dir){var s=13,l=pt(0,0),a=(dir+152)*rad,b=(dir-152)*rad;return '<path class="h" d="M'+f(tip)+'L'+f([tip[0]+s*Math.cos(a),tip[1]+s*Math.sin(a)])+'L'+f([tip[0]+s*Math.cos(b),tip[1]+s*Math.sin(b)])+'Z"/>'};
 var svg='<svg viewBox="0 0 400 400" aria-hidden="true">';
 c.rows.forEach(function(r){var i=c.order.indexOf(r[0]),j=c.order.indexOf(r[1]),path,tip,dir;
  if(j===(i+1)%N){var gap=Math.min(19,360/N*.33),a=ang(i)+gap,b=ang(i)+360/N-gap;
   tip=pt(b,R);dir=b+90;path='M'+f(pt(a,R))+'A'+R+' '+R+' 0 0 1 '+f(pt(b-3,R))}
  else{var p=pt(ang(i),R),q=pt(ang(j),R),d=Math.atan2(q[1]-p[1],q[0]-p[0]);dir=d/rad;tip=[q[0]-44*Math.cos(d),q[1]-44*Math.sin(d)];path='M'+f([p[0]+44*Math.cos(d),p[1]+44*Math.sin(d)])+'L'+f(tip)}
  svg+='<g data-from="'+i+'" data-to="'+j+'"><path class="l" d="'+path+'"/>'+head(tip,dir)+'</g>'});
 stage.innerHTML=svg+'</svg>';
 stage.appendChild(el('p','mg-center','A seta aponta para quem é neutralizado'));
 var nodes=c.order.map(function(name,i){var p=pt(ang(i),R),b=btnEl('mg-node',null,function(){pick(i)});
  b.innerHTML=glyph(name);b.appendChild(el('span',null,name));b.style.left=p[0]/4+'%';b.style.top=p[1]/4+'%';
  b.setAttribute('aria-label',name+': neutraliza '+c.beats(name).join(', ')+'; vulnerável a '+c.loses(name).join(', '));stage.appendChild(b);return b});
 function pick(i){var name=c.order[i],beats=c.beats(name),loses=c.loses(name);
  nodes.forEach(function(b,k){var n=c.order[k];b.setAttribute('aria-pressed',k===i);b.classList.toggle('beaten',beats.indexOf(n)>-1);b.classList.toggle('beats',loses.indexOf(n)>-1)});
  all('g',stage).forEach(function(g){g.setAttribute('class',+g.dataset.from===i?'out':+g.dataset.to===i?'in':'')});
  info.textContent='';info.appendChild(el('h4',null,name));
  var dl=el('dl');[['Neutraliza',beats],['É vulnerável a',loses]].forEach(function(x){dl.appendChild(el('dt',null,x[0]));dl.appendChild(el('dd',null,x[1].join(', ')||'Nenhuma relação no ciclo'))});info.appendChild(dl);
  beats.forEach(function(t){var why=reasons[key(name)+'>'+key(t)];if(why)all(':scope>p',why).forEach(function(p){info.appendChild(p.cloneNode(true))})})}
 box.appendChild(stage);
 box.appendChild(el('figcaption',null,'Toque em um Caminho. Linha cheia: quem ele neutraliza. Linha tracejada: quem o neutraliza.'));
 box.appendChild(info);
 if(N)pick(0);
 return box}

function enhance(){
 if(!/^#\/magia(~|$)/.test(location.hash)){cleanup();return}
 var page=view.querySelector('.an-page'),text=page&&page.querySelector('.an-text');
 if(!text||text.dataset.mg||!text.querySelector('h2'))return;
 cleanup();text.dataset.mg='1';text.classList.add('mg-text');document.body.classList.add('mg-on');
 var toc=page.querySelector('.an-toc');if(toc)toc.remove();

 var intro=el('div','cb-intro'),secs=[],cur=null;
 all(':scope>*',text).forEach(function(n){
  if(n.tagName==='H2'){var m=/^\s*(\d+)\.\s*(.*)$/.exec(n.textContent),num=m?m[1]:'',name=m?m[2]:n.textContent;
   cur=el('section','cb-sec');cur.id='magia-'+(secs.length+1);n.textContent='';n.removeAttribute('id');
   if(num)n.appendChild(el('span','cb-num',num));n.appendChild(document.createTextNode(name));
   cur.appendChild(n);secs.push({el:cur,num:num,name:name});return}
  (cur||intro).appendChild(n)});
 var find=function(re){return secs.filter(function(s){return re.test(s.name)})[0]};

 var law=find(/regra soberana/i);if(law)law.el.classList.add('mg-law');

 var index=el('nav','cb-index');index.setAttribute('aria-label','Seções do sistema de magia');
 secs.forEach(function(s){var b=btnEl(null,null,function(){jump(s.el)});b.appendChild(el('b',null,s.num||'·'));b.appendChild(document.createTextNode(s.name));index.appendChild(b)});

 var cyc=find(/neutraliza/i),c=cyc?cycle(cyc.el):null,reasons={},figure=null;

 /* cartões dos Caminhos */
 secs.forEach(function(s){var g=groups(s.el,function(t){return /^\s*Caminho d/i.test(t)});if(!g.length)return;
  var grid=el('div','mg-paths'),notes=[];g[0][0].before(grid);
  g.forEach(function(nodes){var h=nodes[0],name=h.textContent.replace(/^\s*Caminho d[aoe]s?\s+/i,'').trim(),card=el('article','mg-path mg-'+key(name).replace(/\W+/g,'-'));
   var sig=el('div','mg-glyph');sig.innerHTML=glyph(name);card.appendChild(sig);
   nodes.forEach(function(n){if(/^Todos os exemplos/.test(n.textContent.trim())){notes.push(n);return}
    if(n.tagName==='P'&&/^Natureza:/.test(n.textContent.trim()))n.classList.add('mg-nature');card.appendChild(n)});
   if(c&&(c.beats(name).length||c.loses(name).length)){var rel=el('p','mg-rel');rel.appendChild(el('span',null,'Neutraliza '+(c.beats(name).join(', ')||'—')));rel.appendChild(el('span',null,'Vulnerável a '+(c.loses(name).join(', ')||'—')));card.appendChild(rel)}
   grid.appendChild(card)});
  notes.forEach(function(n){n.classList.add('cb-alert');grid.after(n)})});

 if(cyc&&c&&c.rows.length){
  all('details',cyc.el).forEach(function(d){var m=/(?:A|O)\s+(\S+)\s+neutraliza\s+(?:o|a)\s+([^\s.]+)/i.exec(d.querySelector('summary').textContent);if(m)reasons[key(m[1])+'>'+key(m[2])]=d});
  figure=wheel(c,reasons);figure.id='ciclo';
  var sub=all(':scope>h3',cyc.el)[0];if(sub)sub.before(figure);else cyc.el.appendChild(figure);
  var formula=all(':scope>p',cyc.el).filter(function(p){return p.textContent.indexOf('→')>-1})[0];if(formula)formula.classList.add('cb-formula')}

 var multi=find(/múltiplos/i);if(multi){multi.el.classList.add('mg-warn');all(':scope>p',multi.el).forEach(function(p){var s=p.querySelector(':scope>strong');if(s&&p.childNodes.length===1&&/permanentes/i.test(p.textContent))p.classList.add('mg-permanent')})}

 secs.forEach(function(s){
  var ex=groups(s.el,function(t){return /^\s*Exemplo/i.test(t)});
  ex.forEach(function(nodes){var a=el('article','mg-ex');nodes[0].before(a);nodes.forEach(function(n){a.appendChild(n)})});
  var ds=all(':scope>details',s.el);
  if(ds.length>1){var t=btnEl('cb-link','Abrir tudo',function(b){var open=ds.some(function(d){return !d.open});ds.forEach(function(d){d.open=open});b.textContent=open?'Fechar tudo':'Abrir tudo'});ds[0].before(t)}
  if(/utiliza/i.test(s.name)&&/magia/i.test(s.name)){var a=el('a','cb-link mg-go','Consultar o Sistema de Combate →');a.href='#/combate';s.el.appendChild(a)}});

 /* fecho: a regra soberana, depois do último traço */
 var last=secs[secs.length-1],hrs=last?all(':scope>i.an-div',last.el):[],end=null;
 if(hrs.length){var line=hrs[hrs.length-1];end=el('div','mg-end');while(line.nextSibling)end.appendChild(line.nextSibling);line.remove()}

 text.textContent='';text.appendChild(intro);
 secs.forEach(function(s){text.appendChild(s.el);if(s===law||(!law&&s===secs[0]))text.appendChild(index)});
 if(end)text.appendChild(end);

 floating(secs,figure,find(/resumo/i));
}

function floating(secs,figure,summary){
 bar=el('div','cb-bar');drawer=el('div','cb-drawer');drawer.hidden=true;
 drawer.innerHTML='<div class="cb-shade"></div><div class="cb-panel" role="dialog" aria-modal="true" aria-labelledby="mg-dt"><header><h2 id="mg-dt"></h2><button type="button" class="cb-x" aria-label="Fechar">✕</button></header><div class="cb-body"></div></div>';
 var title=drawer.querySelector('h2'),body=drawer.querySelector('.cb-body'),x=drawer.querySelector('.cb-x'),opener,current=0;
 var close=function(){drawer.hidden=true;document.body.classList.remove('cb-lock');if(opener)opener.focus()};
 x.onclick=close;drawer.querySelector('.cb-shade').onclick=close;drawer.addEventListener('keydown',function(e){if(e.key==='Escape')close()});
 var open=function(t,node,from){title.textContent=t;body.textContent='';body.appendChild(node);opener=from;drawer.hidden=false;document.body.classList.add('cb-lock');body.scrollTop=0;x.focus()};
 var btn=function(label,fn){var b=btnEl(null,label,fn);bar.appendChild(b);return b};
 btn('Seções',function(b){var n=el('nav','cb-list');secs.forEach(function(s,i){var a=btnEl(i===current?'on':null,null,function(){close();jump(s.el)});a.appendChild(el('b',null,s.num||'·'));a.appendChild(document.createTextNode(s.name));n.appendChild(a)});open('Seções',n,b)});
 if(figure)btn('Ciclo',function(){jump(figure)});
 if(summary)btn('Resumo',function(b){var copy=summary.el.cloneNode(true);copy.removeAttribute('id');copy.querySelector('h2').remove();copy.className='cb-quick mg-quick';open('Resumo rápido',copy,b)});
 btn('↑',function(){window.scrollTo(0,0)}).setAttribute('aria-label','Voltar ao topo');
 document.body.appendChild(bar);document.body.appendChild(drawer);
 spy=function(){current=0;secs.forEach(function(s,i){if(s.el.getBoundingClientRect().top<innerHeight*.4)current=i});bar.classList.toggle('on',window.scrollY>280)};
 addEventListener('scroll',spy,{passive:true});spy();
}

new MutationObserver(enhance).observe(view,{childList:true});
addEventListener('hashchange',function(){if(!/^#\/magia(~|$)/.test(location.hash)&&location.hash.indexOf('#/')===0)cleanup()});
enhance();
})();
