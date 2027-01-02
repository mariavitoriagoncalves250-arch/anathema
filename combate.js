/* Sistema de Combate: organiza o texto de dados/paginas/combate.json (editável no painel)
   em seções navegáveis, resumo rápido, perguntas e simulador opcional. Só age na página #/combate. */
(function(){
var view=document.getElementById('view');if(!view)return;
var el=function(tag,cls,html){var e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e};
var all=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var drawer,bar,spy;

function cleanup(){document.body.classList.remove('cb-on');[drawer,bar].forEach(function(x){if(x)x.remove()});drawer=bar=null;if(spy){removeEventListener('scroll',spy);spy=null}}

function enhance(){
 if(!/^#\/combate(~|$)/.test(location.hash)){cleanup();return}
 var page=view.querySelector('.an-page'),text=page&&page.querySelector('.an-text');
 if(!text||text.dataset.cb||!text.querySelector('h2'))return;
 cleanup();text.dataset.cb='1';document.body.classList.add('cb-on');
 var toc=page.querySelector('.an-toc');if(toc)toc.remove();

 /* 1. separar em seções a partir de cada título */
 var intro=el('div','cb-intro'),secs=[],cur=null;
 all(':scope>*',text).forEach(function(n){
  if(n.tagName==='H2'){var m=/^\s*(\d+)\.\s*(.*)$/.exec(n.textContent),num=m?m[1]:'',name=m?m[2]:n.textContent;
   cur=el('section','cb-sec cb-s'+(num?+num:'x'));cur.id='regra-'+(num?+num:secs.length+1);
   n.innerHTML='';if(num)n.appendChild(el('span','cb-num',num));n.appendChild(document.createTextNode(name));
   n.removeAttribute('id');cur.appendChild(n);secs.push({el:cur,num:num,name:name});return}
  (cur||intro).appendChild(n)});

 /* 2. a regra soberana em destaque, no topo */
 var hero=el('div','cb-law'),q=intro.querySelector('blockquote');
 hero.appendChild(el('p','an-kicker','A regra soberana'));
 if(q)hero.appendChild(q);
 var first=secs[0];
 if(first){var resumo=all(':scope>p',first.el).filter(function(p){return /^Em resumo:/.test(p.textContent.trim())})[0];
  if(resumo){var partes=resumo.textContent.trim().replace(/^Em resumo:\s*/,'').split(';');
   var flow=el('div','cb-flow');flow.appendChild(el('p','cb-flow-t','Em resumo:'));var ol=el('ol');
   partes.forEach(function(t,i){var li=el('li');li.textContent=t.trim()+(i<partes.length-1?';':'');ol.appendChild(li)});
   flow.appendChild(ol);hero.appendChild(flow);resumo.remove()}
  var go=el('button','cb-link','Ler a regra completa ↓');go.type='button';go.onclick=function(){jump(first.el)};hero.appendChild(go)}

 /* 3. índice de seções */
 var index=el('nav','cb-index');index.setAttribute('aria-label','Seções do sistema de combate');
 secs.forEach(function(s){var b=el('button');b.type='button';b.appendChild(el('b',null,s.num||'·'));b.appendChild(document.createTextNode(s.name));b.onclick=function(){jump(s.el)};index.appendChild(b)});

 text.textContent='';text.appendChild(hero);text.appendChild(intro);text.appendChild(index);
 secs.forEach(function(s){text.appendChild(s.el)});

 decorate(text,secs);
 var sim=simulator(),s8=secs.filter(function(s){return +s.num===8})[0];
 if(s8)s8.el.after(sim);else text.appendChild(sim);
 floating(secs,sim);
}

function jump(target){var d=target.tagName==='DETAILS'?target:null;if(d)d.open=true;target.scrollIntoView()}

function decorate(text,secs){
 all('p',text).forEach(function(p){var t=p.textContent.trim(),s=p.querySelector(':scope>strong');
  if(/^Exemplo( de| completo)?\b/.test(t)||(s&&/^Exemplo/.test(s.textContent)))p.classList.add('cb-ex');
  else if(s&&p.firstChild===s&&/^(Importante|Caso especial)/.test(s.textContent))p.classList.add('cb-alert');
  else if(s&&p.childNodes.length===1&&t.length>60)p.classList.add('cb-motto');
  else if(s&&p.firstChild===s&&/^Resultado final =/.test(s.textContent))p.classList.add('cb-formula')});
 all('table',text).forEach(function(t){
  var head=all('tr:first-child th',t).map(function(c){return c.textContent.trim()});
  if(head.length===7)t.classList.add('cb-sheet');
  if(head[0]==='Atributo'||head[0]==='Dificuldade'||head[0]==='Situação'||head[0]==='Condição ilustrativa')t.classList.add('cb-stack');
  if(head[0]==='Resultado final')t.classList.add('cb-grades');
  if(head[0]==='Recurso')t.classList.add('cb-slots');
  all('tr',t).forEach(function(r,i){if(!i)return;all('td',r).forEach(function(c,k){c.setAttribute('data-l',head[k]||'');
   var v=c.textContent.trim();if(v==='Sim'||v==='Não')c.classList.add(v==='Sim'?'cb-yes':'cb-no');
   var m=/^\+(\d) dados?: (\d)d20$/.exec(v);if(m){var pips=el('span','cb-dice');for(var n=0;n<+m[2];n++)pips.appendChild(el('i'));pips.setAttribute('aria-hidden','true');c.appendChild(pips)}})})});
 /* perguntas: botão para abrir ou fechar todas */
 var faq=secs.filter(function(s){return +s.num===17})[0];
 if(faq){var ds=all('details',faq.el);if(ds.length){var b=el('button','cb-link','Abrir todas as respostas');b.type='button';
  b.onclick=function(){var open=ds.some(function(d){return !d.open});ds.forEach(function(d){d.open=open});b.textContent=open?'Fechar todas as respostas':'Abrir todas as respostas'};
  faq.el.querySelector('h2').after(b)}}
}

/* barra fixa: índice, resumo e simulador sempre à mão durante as tramas */
function floating(secs,sim){
 bar=el('div','cb-bar');drawer=el('div','cb-drawer');drawer.hidden=true;
 drawer.innerHTML='<div class="cb-shade"></div><div class="cb-panel" role="dialog" aria-modal="true" aria-labelledby="cb-dt"><header><h2 id="cb-dt"></h2><button type="button" class="cb-x" aria-label="Fechar">✕</button></header><div class="cb-body"></div></div>';
 var title=drawer.querySelector('h2'),body=drawer.querySelector('.cb-body'),opener,current=0;
 var close=function(){drawer.hidden=true;document.body.classList.remove('cb-lock');if(opener)opener.focus()};
 drawer.querySelector('.cb-x').onclick=close;drawer.querySelector('.cb-shade').onclick=close;
 drawer.addEventListener('keydown',function(e){if(e.key==='Escape')close()});
 var open=function(t,node,from){title.textContent=t;body.textContent='';body.appendChild(node);opener=from;drawer.hidden=false;document.body.classList.add('cb-lock');body.scrollTop=0;drawer.querySelector('.cb-x').focus()};
 var btn=function(label,fn){var b=el('button',null,label);b.type='button';b.onclick=function(){fn(b)};bar.appendChild(b);return b};
 btn('Seções',function(b){var n=el('nav','cb-list');secs.forEach(function(s,i){var a=el('button',i===current?'on':null);a.type='button';a.appendChild(el('b',null,s.num||'·'));a.appendChild(document.createTextNode(s.name));a.onclick=function(){close();jump(s.el)};n.appendChild(a)});open('Seções',n,b)});
 btn('Resumo',function(b){var r=secs.filter(function(s){return +s.num===18})[0]||secs[secs.length-1],c=r.el.cloneNode(true);c.removeAttribute('id');c.querySelector('h2').remove();c.className='cb-quick';open('Resumo rápido',c,b)});
 btn('Simulador',function(){jump(sim)});
 btn('↑',function(){window.scrollTo(0,0)}).setAttribute('aria-label','Voltar ao topo');
 document.body.appendChild(bar);document.body.appendChild(drawer);
 spy=function(){current=0;secs.forEach(function(s,i){if(s.el.getBoundingClientRect().top<innerHeight*.4)current=i});bar.classList.toggle('on',window.scrollY>280)};
 addEventListener('scroll',spy,{passive:true});spy();
}

/* ---------- regras do simulador, fiéis ao manual ---------- */
function modifier(v){return v>=6?3:v>=4?2:v>=2?1:0}
function grade(total){return total>=20?'Resultado crítico':total>=16?'Sucesso elevado':total>=11?'Sucesso':total>=6?'Falha ou sucesso parcial, quando cabível':'Falha grave'}
function d20(){if(window.crypto&&crypto.getRandomValues){var a=new Uint32Array(1),max=4294967280;do{crypto.getRandomValues(a)}while(a[0]>=max);return a[0]%20+1}return 1+Math.floor(Math.random()*20)}
function roll(side,random){var net=side.adv-side.dis,n=1+Math.abs(net),dice=[],i;for(i=0;i<n;i++)dice.push(random());
 var kept=net<0?Math.min.apply(null,dice):Math.max.apply(null,dice),mod=modifier(side.attr);
 return {dice:dice,net:net,kept:kept,mod:mod,total:kept+mod+side.bonus-side.penalty,bonus:side.bonus,penalty:side.penalty}}
window.COMBATE_REGRAS={modifier:modifier,grade:grade,roll:roll};

function simulator(){
 var d=el('details','cb-sim');d.id='simulador';
 var field=function(k,label,value,max){return '<label><span>'+label+'</span><input type="number" inputmode="numeric" name="'+k+'" value="'+value+'" min="0"'+(max!=null?' max="'+max+'"':'')+'></label>'};
 var grades=['Mortais e sobrenaturais comuns','Divindades Menores','Divindades Superiores','Divindades Ancestrais','Potestades','Primordiais'];
 var side=function(k,title){return '<fieldset data-side="'+k+'"><legend>'+title+'</legend>'+field('attr','Valor do atributo (0 a 6)',2,6)+field('bonus','Bônus autorizados',0)+field('penalty','Penalidades',0)+field('adv','Vantagens',0)+field('dis','Desvantagens',0)+
  '<label class="cb-wide"><span>Grau manifestado</span><select name="grau">'+grades.map(function(g,i){return '<option value="'+i+'">'+i+' · '+g+'</option>'}).join('')+'</select></label></fieldset>'};
 d.innerHTML='<summary>Simulador de rolagem <em>opcional</em></summary><div class="cb-simbody"><p>Para entender a matemática antes de sofrer com ela. Não substitui o narrador: as rolagens oficiais seguem o canal ou meio indicado pela narração.</p>'+
 '<form novalidate><div class="cb-mode" role="radiogroup" aria-label="Tipo de teste"><label><input type="radio" name="mode" value="vs" checked> Ataque contra defesa</label><label><input type="radio" name="mode" value="dc"> Dificuldade fixa</label></div>'+
 '<div class="cb-sides">'+side('a','Ataque ou teste')+side('b','Defesa')+'</div>'+
 '<label class="cb-dc" hidden><span>Dificuldade anunciada</span><select name="dc">'+[[5,'Muito fácil'],[8,'Fácil'],[11,'Moderada'],[14,'Difícil'],[17,'Muito difícil'],[20,'Extrema'],[23,'Sobrenatural extraordinária'],[26,'Transcendental']].map(function(x){return '<option value="'+x[0]+'"'+(x[0]===11?' selected':'')+'>'+x[0]+' · '+x[1]+'</option>'}).join('')+'</select></label>'+
 '<label class="cb-check cb-hier"><input type="checkbox" name="hier" checked> A superioridade hierárquica se aplica a esta ação</label>'+
 '<button type="submit" class="an-btn">Rolar</button></form><div class="cb-out" aria-live="polite"></div></div>';
 var form=d.querySelector('form'),out=d.querySelector('.cb-out');
 form.addEventListener('change',function(e){if(e.target.name==='mode'){var dc=e.target.value==='dc';form.querySelector('[data-side=b]').hidden=dc;form.querySelector('.cb-dc').hidden=!dc;form.querySelector('.cb-hier').hidden=dc;form.querySelector('[data-side=a] [name=grau]').closest('label').hidden=dc;out.textContent=''}});
 var read=function(k){var f=form.querySelector('[data-side='+k+']'),n=function(name,max){var i=f.querySelector('[name='+name+']'),v=Math.max(0,Math.min(max,Math.floor(+i.value||0)));i.value=v;return v};
  return {attr:n('attr',6),bonus:n('bonus',99),penalty:n('penalty',99),adv:n('adv',30),dis:n('dis',30),grau:+f.querySelector('[name=grau]').value}};
 var show=function(name,r,h){var used=false;return '<div class="cb-res"><h3>'+name+'</h3><p class="cb-kind">'+r.dice.length+'d20'+(r.net>0?', conserva o maior':r.net<0?', conserva o menor':'')+(h?' · inclui +'+h+' de hierarquia':'')+'</p><div class="cb-rolls">'+
  r.dice.map(function(v){var k=!used&&v===r.kept;if(k)used=true;return '<span'+(k?' class="kept"':'')+'>'+v+'</span>'}).join('')+'</div><p class="cb-sum">'+r.kept+' (dado) + '+r.mod+' (modificador)'+(r.bonus?' + '+r.bonus+' (bônus)':'')+(r.penalty?' − '+r.penalty+' (penalidades)':'')+' = <b>'+r.total+'</b></p>'+
  '<p class="cb-grade">'+(r.kept===20&&r.total<20?'20 natural: desempenho crítico':grade(r.total))+(r.kept===1?' · 1 natural: desempenho particularmente ruim, sem derrota automática em confronto':'')+'</p></div>'};
 form.addEventListener('submit',function(e){e.preventDefault();
  var vs=form.querySelector('[name=mode]:checked').value==='vs',a=read('a'),b=vs?read('b'):null,ha=0,hb=0;
  if(vs&&form.querySelector('[name=hier]').checked){if(a.grau>b.grau){ha=a.grau-b.grau;a.adv+=ha}else if(b.grau>a.grau){hb=b.grau-a.grau;b.adv+=hb}}
  var ra=roll(a,d20),verdict,html;
  if(vs){var rb=roll(b,d20);verdict=ra.total>rb.total?'A ofensiva supera a defesa.':ra.total<rb.total?'A defesa prevalece.':'Empate: em regra, favorece a defesa.';html=show('Ataque',ra,ha)+show('Defesa',rb,hb)}
  else{var dc=+form.querySelector('[name=dc]').value;verdict=ra.total>=dc?'Alcança a dificuldade '+dc+'.':'Não alcança a dificuldade '+dc+'.';html=show('Teste',ra,0)}
  out.innerHTML='<div class="cb-pair">'+html+'</div><p class="cb-verdict">'+verdict+'</p><p class="cb-note">O grau indicado é uma referência de qualidade. Efeito, consequências e possibilidade cosmológica cabem ao narrador. A coerência, como sempre, tem a última palavra.</p>'});
 return d}

new MutationObserver(enhance).observe(view,{childList:true});
addEventListener('hashchange',function(){if(!/^#\/combate(~|$)/.test(location.hash)&&location.hash.indexOf('#/')===0)cleanup()});
enhance();
})();
