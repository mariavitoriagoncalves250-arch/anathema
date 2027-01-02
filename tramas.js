/* Sistema de Tramas: transforma o texto de dados/paginas/tramas.json (editável no painel)
   em módulos visuais. O checklist é só do jogador: nada é enviado nem salvo. Só age em #/tramas. */
(function(){
var view=document.getElementById('view');if(!view)return;
var el=function(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
var btn=function(cls,text,fn){var b=el('button',cls,text);b.type='button';b.onclick=function(){fn(b)};return b};
var all=function(s,r){return Array.prototype.slice.call(r.querySelectorAll(s))};
var txt=function(n){return n.textContent.trim()};
var clones=function(box,nodes){nodes.forEach(function(n){box.appendChild(n.cloneNode(true))});return box};
var add=function(box,nodes){nodes.forEach(function(n){box.appendChild(n)});return box};
var drawer,bar,spy;

var I={
 livro:'M8 9c6-2 10-1 12 2 2-3 6-4 12-2v22c-6-2-10-1-12 2-2-3-6-4-12-2zM20 11v22',
 turno:'M11 6h18v28H11zM16 14h8M16 20h8M15 27l3 3 6-6',
 ampulheta:'M11 6h18M11 34h18M13 6c0 9 14 10 14 14s-14 5-14 14M27 6c0 9-14 10-14 14s14 5 14 14',
 coroa:'M8 30V12l7 8 5-12 5 12 7-8v18zM8 34h24',
 calice:'M11 7h18c0 10-4 15-9 15s-9-5-9-15zM20 22v11M13 34h14',
 pergunta:'M14 14c0-9 14-9 13 0 0 5-7 6-7 12M20 32v2',
 coerencia:'M4 20c9-14 23-14 32 0-9 14-23 14-32 0zM20 15a5 5 0 1 0 .1 0',
 estrategia:'M20 5l13 8v14l-13 8-13-8V13zM20 5v30M7 13l26 14M33 13L7 27',
 criatividade:'M20 4l4 12 12 4-12 4-4 12-4-12-12-4 12-4z',
 impacto:'M20 17a3 3 0 1 0 .1 0M20 11a9 9 0 1 0 .1 0M20 5a15 15 0 1 0 .1 0',
 ofensiva:'M31 5l-18 20 3 3L35 9V5zM10 23l8 8M13 28l-7 7',
 suporte:'M20 5l13 5v9c0 9-6 14-13 17-7-3-13-8-13-17v-9z',
 adaptacao:'M31 15a12 12 0 0 0-22-1M9 25a12 12 0 0 0 22 1M9 7v8h8M31 33v-8h-8',
 equipe:'M15 12a9 9 0 1 0 .1 0M25 12a9 9 0 1 0 .1 0',
 qualidade:'M31 6C18 9 12 19 10 34c12-4 20-13 21-28zM10 34l14-18'};
var icon=function(k){var s=el('span','tr-ico');s.innerHTML='<svg viewBox="0 0 40 40" aria-hidden="true"><path d="'+I[k]+'"/></svg>';return s};
var pickIcon=function(name){var m=[['coer','coerencia'],['estrat','estrategia'],['criativ','criatividade'],['impacto','impacto'],['defensiv|protetor','suporte'],['ofensiv|combatente','ofensiva'],['adapta|falhou','adaptacao'],['equipe','equipe'],['qualidade','qualidade'],['investig','coerencia']];
 for(var i=0;i<m.length;i++)if(new RegExp(m[i][0],'i').test(name))return icon(m[i][1]);return icon('criatividade')};

var MODULOS=[[/tramas de/i,'Funcionamento das tramas','livro'],[/validade/i,'Validação dos turnos','turno'],[/inatividade/i,'Inatividade','ampulheta'],[/despertar/i,'Evolução e ranking','coroa'],[/recompensas/i,'Recompensas e destaques','calice'],[/perguntas/i,'Dúvidas e consulta','pergunta']];

function cleanup(){document.body.classList.remove('tr-on');[drawer,bar].forEach(function(x){if(x)x.remove()});drawer=bar=null;if(spy){removeEventListener('scroll',spy);spy=null}}
function jump(t){var d=t.closest('details');if(d)d.open=true;t.scrollIntoView()}
var kids=function(s){return all(':scope>*',s.el).filter(function(n){return n.tagName!=='H2'})};
var tag=function(list,t){return list.filter(function(n){return n.tagName===t})};
/* blocos iniciados por Título 3 */
function groups(s){var g=[],c=null;kids(s).forEach(function(n){if(n.tagName==='H3'){c={h:n,nome:txt(n),itens:[]};g.push(c)}else if(c)c.itens.push(n)});return g}
function rows(s){var t=s&&s.el.querySelector('table');return t?all('tr',t).slice(1).map(function(r){return all('td',r).map(txt)}):[]}
function box(label,nodes,cls){var d=el('details','tr-more'+(cls?' '+cls:''));d.appendChild(el('summary',null,label));return add(d,nodes)}
/* o essencial fica visível; os demais parágrafos vão para "Entenda melhor" */
function fold(s,keep,wit){var hide=[];tag(kids(s),'P').forEach(function(p,i){var t=txt(p);if(wit&&wit.test(t)){p.classList.add('tr-wit');return}
 if(i===0||/:$/.test(t)||(keep&&keep.test(t))||(p.children.length===1&&p.firstElementChild.tagName==='STRONG'&&txt(p.firstElementChild)===t))return;hide.push(p)});
 if(hide.length){var d=box('Entenda melhor',[]),first=s.el.querySelector(':scope>.tr-wit');s.el.insertBefore(d,first);add(d,hide)}}
function chips(s,cls){tag(kids(s),'UL').forEach(function(u){u.classList.add('tr-chips');if(cls)u.classList.add(cls)})}
function openAll(ds,before){if(ds.length<2)return;var b=btn('cb-link','Abrir tudo',function(b){var o=ds.some(function(d){return !d.open});ds.forEach(function(d){d.open=o});b.textContent=o?'Fechar tudo':'Abrir tudo'});before.before(b)}

var BUILD=[
[/tramas de/i,function(s){chips(s);fold(s,/^Semanalmente/,/^(Nem toda trama|Em algumas)/)}],
[/regra soberana/i,function(s){s.el.classList.add('tr-law');chips(s);fold(s,null,/^A sorte pode/)}],
[/organização/i,function(s,get){var ol=s.el.querySelector(':scope>ol');if(!ol)return;
  var prazos=get(/prazos/i),sub=prazos?groups(prazos):[],tab=rows(prazos),div=get(/divulgação/i);
  var find=function(re){var g=sub.filter(function(x){return re.test(x.nome)})[0];return g?g.itens.filter(function(n){return !n.classList.contains('tr-wit')}):[]};
  var time=function(re){var r=tab.filter(function(x){return re.test(x[0])})[0];return r?r[1]:''};
  var MAP=[[/entrada dos/i,time(/entrada inicial/i),find(/entrada inicial/i)],[/rodada de respostas/i,time(/respostas a cada/i),find(/rodadas/i)],[/encerramento da rodada/i,time(/encerramento das/i),[]],[/nova narração/i,time(/próxima neutra/i),find(/respostas da narração/i)],
   [/repetição/i,'',tag(kids(s),'P').filter(function(p){return /quantidade de rodadas|orientações específicas/.test(txt(p))})],[/ranking/i,'',div?tag(kids(div),'P').slice(0,2):[]]];
  var line=el('ol','tr-time'),loop=false;
  all(':scope>li',ol).forEach(function(li,i){var name=txt(li),m=MAP.filter(function(x){return x[0].test(name)})[0],item=el('li'),head;
   if(/narração coletiva/i.test(name))loop=true;
   if(loop)item.className='tr-loop';if(/repetição/i.test(name))loop=false;
   head=el(m&&m[2].length?'summary':'div','tr-step');head.appendChild(el('i',null,String(i+1)));head.appendChild(el('span',null,name));if(m&&m[1])head.appendChild(el('b',null,m[1]));
   if(m&&m[2].length){var d=el('details');d.appendChild(head);var inner=el('div','tr-inner');clones(inner,m[2]);d.appendChild(inner);item.appendChild(d)}else item.appendChild(head);
   line.appendChild(item)});
  ol.replaceWith(line);
  var hint=el('div','tr-hint','Toque nas etapas com ▸ para ver os detalhes. A barra à esquerda marca o trecho que se repete.');line.before(hint);
  MAP.filter(function(x){return String(x[0]).indexOf('repeti')>-1})[0][2].forEach(function(p){if(line.textContent.indexOf(txt(p))>-1)p.remove()});
  fold(s,null,null)}],
[/prazos/i,function(s){var t=s.el.querySelector('table');if(t){var g=el('div','tr-tiles');rows(s).forEach(function(r){var d=el('div');d.appendChild(el('b',null,r[1]));d.appendChild(el('span',null,r[0]));g.appendChild(d)});(t.closest('.an-scroll')||t).replaceWith(g);g.before(el('p','tr-sub','Prazo habitual'))}
  groups(s).forEach(function(x){var wit=x.itens.filter(function(n){var w=/^(Assim como a administração|Os narradores)/.test(txt(n));if(w)n.classList.add('tr-wit');return w});
   var d=box(x.nome,x.itens.filter(function(n){return wit.indexOf(n)<0}));x.h.replaceWith(d);var after=d;wit.forEach(function(w){after.after(w);after=w})})}],
[/cronograma/i,function(s){var t=s.el.querySelector('table');if(!t)return;var w=el('ol','tr-week');
  rows(s).forEach(function(r){var li=el('li',/folga/i.test(r[1])?'off':/trama geral/i.test(r[1])?'main':/evento/i.test(r[1])?'ev':'free');li.appendChild(el('b',null,r[0]));var box=el('div');r[1].split('·').forEach(function(x,i){box.appendChild(el('span',i?'due':null,x.trim()))});li.appendChild(box);w.appendChild(li)});
  (t.closest('.an-scroll')||t).replaceWith(w)}],
[/duração/i,function(s){fold(s,/^Eventos particularmente/,null)}],
[/validade/i,function(s){var u=s.el.querySelector(':scope>ul');if(u){var wrap=el('div','tr-check'),count=el('p','tr-count'),meter=el('div','tr-meter'),fill=el('i'),inputs=[];count.setAttribute('aria-live','polite');meter.appendChild(fill);
   var upd=function(){var n=inputs.filter(function(i){return i.checked}).length;fill.style.width=(100*n/inputs.length)+'%';count.textContent=n===inputs.length?'Tudo conferido. Envie antes do encerramento da rodada.':n+' de '+inputs.length+' itens conferidos';wrap.classList.toggle('done',n===inputs.length)};
   all(':scope>li',u).forEach(function(li){var l=el('label'),c=el('input');c.type='checkbox';c.onchange=upd;inputs.push(c);l.appendChild(c);l.appendChild(el('span',null,txt(li)));wrap.appendChild(l)});
   wrap.appendChild(meter);wrap.appendChild(count);
   wrap.appendChild(el('p','tr-hint','Não usou poder, habilidade ou item? Informe isso no resumo e marque. Este checklist é só seu: não envia, não salva e não aprova nada.'));
   wrap.appendChild(btn('cb-link','Desmarcar tudo',function(){inputs.forEach(function(i){i.checked=false});upd()}));
   u.replaceWith(wrap);upd()}
  fold(s,/^Turnos que não/,/^A administração aprecia/);
  tag(kids(s),'P').forEach(function(p){if(/^Turnos que não/.test(txt(p)))p.classList.add('tr-alert')})}],
[/modelo/i,function(s){var ps=tag(kids(s),'P'),a=-1,z=ps.length;ps.forEach(function(p,i){if(a<0&&/^RESUMO DO TURNO/.test(txt(p)))a=i;if(/^Caso nenhuma/.test(txt(p)))z=i});if(a<0)return;
  var nodes=ps.slice(a,z),model=nodes.map(function(p){var d=el('div');d.innerHTML=p.innerHTML.replace(/<br[^>]*>/gi,'\n');return d.textContent.split('\n').map(function(x){return x.trim()}).join('\n').trim()}).join('\n\n');
  var sheet=el('div','tr-sheet'),status=el('span','tr-copied');status.setAttribute('aria-live','polite');
  var copy=btn('an-btn','Copiar modelo',function(){var ok=function(){status.textContent='Modelo copiado. Agora falta a parte difícil: preencher.'};
   var old=function(){var t=el('textarea');t.value=model;t.style.position='fixed';t.style.opacity=0;document.body.appendChild(t);t.select();var done=false;try{done=document.execCommand('copy')}catch(e){}t.remove();if(done)ok();else status.textContent='Não foi possível copiar. Selecione o texto e copie manualmente.'};
   if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(model).then(ok,old);else old()});
  nodes[0].before(sheet);add(sheet,nodes);sheet.after(copy);copy.after(status);s.el.dataset.model=model}],
[/exemplos de resumos/i,function(s){var g=el('div','tr-versus'),gs=groups(s);if(!gs.length)return;gs[0].h.before(g);gs.forEach(function(x){var a=el('article',/inadequado/i.test(x.nome)?'tr-bad':'tr-good');a.appendChild(x.h);var tail=x.itens.filter(function(n){return /^O segundo resumo/.test(txt(n))});add(a,x.itens.filter(function(n){return tail.indexOf(n)<0}));g.appendChild(a);tail.forEach(function(n){n.classList.add('tr-wit');g.after(n)})})}],
[/inatividade/i,function(s){var gs=groups(s),by=function(re){return gs.filter(function(x){return re.test(x.nome)})[0]},um=by(/primeira/i),dois=by(/segunda/i),zera=by(/reinício/i);if(!um||!dois||!zera)return;
  var ps=tag(dois.itens,'P'),core=ps.filter(function(p){return /^(Caso o jogador|A inconsciência)/.test(txt(p))}),rest=ps.filter(function(p){return core.indexOf(p)<0});
  var node=function(cls,title,nodes){var d=el('div','tr-node '+cls);d.appendChild(el('h3',null,title));return add(d,nodes)};
  var flow=el('div','tr-flow');
  flow.appendChild(node('start','Uma rodada sem resposta',[]));
  flow.appendChild(node('one',um.nome,um.itens));
  flow.appendChild(el('div','tr-ask','Respondeu à rodada seguinte?'));
  var fork=el('div','tr-fork'),sim=el('div'),nao=el('div');sim.appendChild(el('em',null,'Sim'));nao.appendChild(el('em',null,'Não'));
  sim.appendChild(node('reset',zera.nome,tag(zera.itens,'P').slice(0,1)));nao.appendChild(node('two',dois.nome,core));fork.appendChild(sim);fork.appendChild(nao);flow.appendChild(fork);
  var h2=s.el.querySelector(':scope>h2'),intro=[];kids(s).some(function(n){if(n===um.h)return true;intro.push(n)});
  var extra=tag(zera.itens,'P').slice(1),wit=extra.filter(function(p){return /^O personagem pode ser imortal/.test(txt(p))}),note=extra.filter(function(p){return wit.indexOf(p)<0&&!/^Exemplo:?$/.test(txt(p))});
  var tab=rows(s),rounds=el('ol','tr-rounds');tab.forEach(function(r){var li=el('li',/não/i.test(r[1])?'miss':'ok');li.appendChild(el('i',null,r[0]));li.appendChild(el('b',null,r[1]));li.appendChild(el('span',null,r[2]));rounds.appendChild(li)});
  var more=rest.length?box('Por que essa regra existe',rest):null;
  s.el.textContent='';s.el.appendChild(h2);add(s.el,intro);s.el.appendChild(flow);if(more)s.el.appendChild(more);
  s.el.appendChild(el('p','tr-sub','Exemplo de contagem'));s.el.appendChild(rounds);add(s.el,note);wit.forEach(function(w){w.classList.add('tr-wit');s.el.appendChild(w)})}],
[/despertar/i,function(s){chips(s);fold(s,/^(Os despertares naturais|Os narradores terão)/,null)}],
[/ranking semanal/i,function(s){fold(s,/^(O que será|O ranking não representa)/,null)}],
[/critérios de avaliação/i,function(s,get){var ex=get(/atuações relevantes/i),exs=ex?groups(ex):[],gs=groups(s);if(!gs.length)return;
  var LINK={'estrat':/estrategista/i,'defensiv':/protetor/i,'^atuação ofensiva':/combatente/i,'impacto':/investigador/i,'criativ':/falhou/i};
  var g=el('div','tr-cards'),after=[];gs[0].h.before(g);
  gs.forEach(function(x){var tail=x.itens.filter(function(n){return /^(Não haverá uma tabela|Os critérios serão)/.test(txt(n))});after=after.concat(tail);
   var a=el('article');a.appendChild(pickIcon(x.nome));a.appendChild(x.h);var d=box('Ver explicação',x.itens.filter(function(n){return tail.indexOf(n)<0}));
   Object.keys(LINK).forEach(function(k){if(!new RegExp(k,'i').test(x.nome))return;var e=exs.filter(function(y){return LINK[k].test(y.nome)})[0];if(!e)return;d.querySelector('summary').textContent='Explicação e exemplo';var q=el('div','tr-eg');q.appendChild(el('strong',null,'Exemplo: '+e.nome));clones(q,e.itens);d.appendChild(q)});
   a.appendChild(d);g.appendChild(a)});
  var last=g;after.forEach(function(n){n.classList.add('tr-wit');last.after(n);last=n})}],
[/não determina/i,function(s){chips(s,'tr-no');fold(s,null,/^O ranking é de relevância/)}],
[/recompensas/i,function(s){var t=s.el.querySelector('table');if(t){var p=el('ol','tr-podium');rows(s).forEach(function(r,i){var li=el('li','p'+(i+1));li.appendChild(icon(i?'criatividade':'coroa'));li.appendChild(el('b',null,r[0]));li.appendChild(el('span',null,r[1]));p.appendChild(li)});(t.closest('.an-scroll')||t).replaceWith(p)}
  var warn=tag(kids(s),'P').filter(function(p){return /^Receber outro poder ativo/.test(txt(p))});
  var ds=groups(s).map(function(x){var d=box(x.nome,x.itens.filter(function(n){return warn.indexOf(n)<0}));x.h.replaceWith(d);return d});
  warn.forEach(function(w){w.classList.add('tr-alert');s.el.appendChild(w)});if(ds[0])openAll(ds,ds[0])}],
[/consecutivas/i,function(s){fold(s,/^(Não haverá sistema|Cada trama)/,null)}],
[/divulgação/i,function(s){var gs=groups(s);if(gs.length){var g=el('div','tr-awards'),tail=[];gs.forEach(function(x){var a=el('article');a.appendChild(x.h);var t=x.itens.filter(function(n){return /^(Essas denominações|Os três colocados)/.test(txt(n))});tail=tail.concat(t);add(a,x.itens.filter(function(n){return t.indexOf(n)<0}));g.appendChild(a)});
   var label=tag(kids(s),'P').filter(function(p){return /^Exemplo ilustrativo/.test(txt(p))});label.forEach(function(p){p.remove()});
   s.el.appendChild(box('Ver um exemplo ilustrativo de divulgação',[g].concat(tail)))}
  fold(s,/^A divulgação/,null)}],
[/atuações relevantes/i,function(s){var gs=groups(s);if(!gs.length)return;var g=el('div','tr-roles');gs[0].h.before(g);gs.forEach(function(x){var d=el('details'),sm=el('summary');sm.appendChild(pickIcon(x.nome));sm.appendChild(el('span',null,x.nome));x.h.remove();d.appendChild(sm);add(d,x.itens);g.appendChild(d)});openAll(all('details',g),g)}],
[/integração/i,function(s){chips(s);var n=el('p','tr-links');[['Sistema de Combate','#/combate'],['Sistema de Magia','#/magia']].forEach(function(x){var a=el('a','an-btn',x[0]);a.href=x[1];n.appendChild(a)});s.el.appendChild(n)}],
[/perguntas/i,function(s){var ds=all(':scope>details',s.el);if(ds[0])openAll(ds,ds[0])}],
[/consulta rápida/i,function(s){s.el.classList.add('tr-quickref')}]
];

function enhance(){
 if(!/^#\/tramas(~|$)/.test(location.hash)){cleanup();return}
 var page=view.querySelector('.an-page'),text=page&&page.querySelector('.an-text');
 if(!text||text.dataset.tr||!text.querySelector('h2'))return;
 cleanup();text.dataset.tr='1';text.classList.add('tr-text');document.body.classList.add('tr-on');
 var toc=page.querySelector('.an-toc');if(toc)toc.remove();

 var intro=[],secs=[],cur=null;
 all(':scope>*',text).forEach(function(n){
  if(n.tagName==='H2'){var m=/^\s*(\d+)\.\s*(.*)$/.exec(n.textContent),num=m?m[1]:'',name=m?m[2]:n.textContent.trim();
   cur=el('section','cb-sec');cur.id='tramas-'+(secs.length+1);n.textContent='';n.removeAttribute('id');
   if(num)n.appendChild(el('span','cb-num',num));n.appendChild(document.createTextNode(name));cur.appendChild(n);secs.push({el:cur,num:num,name:name});return}
  if(cur)cur.appendChild(n);else intro.push(n)});
 var get=function(re){return secs.filter(function(s){return re.test(s.name)})[0]};

 /* a ordem importa: a linha do tempo copia textos antes de os outros módulos os reorganizarem */
 var order=[/organização/i,/critérios de avaliação/i],run=function(b){var s=get(b[0]);if(s&&!s.done){s.done=1;b[1](s,get)}};
 order.forEach(function(re){BUILD.forEach(function(b){if(String(b[0])===String(re))run(b)})});
 BUILD.forEach(run);

 var ref=get(/consulta rápida/i),essential=el('div','tr-now');
 rows(ref).filter(function(r){return /^(Trama geral|Evento recorrente|Folga|Entrada|Respostas|Narração|Duração|Resumo)/i.test(r[0])}).forEach(function(r){var d=el('div');d.appendChild(el('span',null,r[0]));d.appendChild(el('b',null,r[1]));essential.appendChild(d)});

 /* módulos e sumário */
 var mods=[],m=null;
 secs.forEach(function(s){var def=MODULOS.filter(function(x){return x[0].test(s.name)})[0];if(def||!m){def=def||MODULOS[0];m={nome:def[1],ico:def[2],secs:[]};mods.push(m)}
  if(/considerações/i.test(s.name)){s.fim=true;s.el.classList.add('tr-end');return}m.secs.push(s)});
 var index=el('nav','tr-index');index.setAttribute('aria-label','Sumário do sistema de tramas');
 mods.forEach(function(x,i){x.head=el('header','tr-mod');x.head.id='modulo-'+(i+1);x.head.appendChild(icon(x.ico));x.head.appendChild(el('p',null,x.nome));
  var card=el('div');card.appendChild(icon(x.ico));card.appendChild(btn('tr-mtitle',x.nome,function(){jump(x.head)}));
  x.secs.forEach(function(s){card.appendChild(btn(null,s.name,function(){jump(s.el)}))});index.appendChild(card)});

 text.textContent='';text.appendChild(essential);text.appendChild(index);add(text,intro);
 mods.forEach(function(x){text.appendChild(x.head);x.secs.forEach(function(s){text.appendChild(s.el)})});
 secs.filter(function(s){return s.fim}).forEach(function(s){text.appendChild(s.el)});

 floating(secs,get(/validade/i),ref);
}

function floating(secs,check,ref){
 bar=el('div','cb-bar');drawer=el('div','cb-drawer');drawer.hidden=true;
 drawer.innerHTML='<div class="cb-shade"></div><div class="cb-panel" role="dialog" aria-modal="true" aria-labelledby="tr-dt"><header><h2 id="tr-dt"></h2><button type="button" class="cb-x" aria-label="Fechar">✕</button></header><div class="cb-body"></div></div>';
 var title=drawer.querySelector('h2'),body=drawer.querySelector('.cb-body'),x=drawer.querySelector('.cb-x'),opener,current=0;
 var close=function(){drawer.hidden=true;document.body.classList.remove('cb-lock');if(opener)opener.focus()};
 x.onclick=close;drawer.querySelector('.cb-shade').onclick=close;drawer.addEventListener('keydown',function(e){if(e.key==='Escape')close()});
 var open=function(t,node,from){title.textContent=t;body.textContent='';body.appendChild(node);opener=from;drawer.hidden=false;document.body.classList.add('cb-lock');body.scrollTop=0;x.focus()};
 var b=function(label,fn){var e=btn(null,label,fn);bar.appendChild(e);return e};
 b('Seções',function(from){var n=el('nav','cb-list');secs.forEach(function(s,i){var a=btn(i===current?'on':null,null,function(){close();jump(s.el)});a.appendChild(el('b',null,s.num||'·'));a.appendChild(document.createTextNode(s.name));n.appendChild(a)});open('Seções',n,from)});
 if(check)b('Turno',function(){jump(check.el)});
 if(ref)b('Consulta',function(from){var c=ref.el.cloneNode(true);c.removeAttribute('id');c.querySelector('h2').remove();c.className='cb-quick tr-quickref';open('Consulta rápida',c,from)});
 b('↑',function(){window.scrollTo(0,0)}).setAttribute('aria-label','Voltar ao topo');
 document.body.appendChild(bar);document.body.appendChild(drawer);
 spy=function(){current=0;secs.forEach(function(s,i){if(s.el.getBoundingClientRect().top<innerHeight*.4)current=i});bar.classList.toggle('on',window.scrollY>280)};
 addEventListener('scroll',spy,{passive:true});spy();
}

new MutationObserver(enhance).observe(view,{childList:true});
addEventListener('hashchange',function(){if(!/^#\/tramas(~|$)/.test(location.hash)&&location.hash.indexOf('#/')===0)cleanup()});
enhance();
})();
