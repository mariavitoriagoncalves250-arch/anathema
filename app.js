(function(){
var view=document.getElementById('view'),cache={},SITE,FAM;
var $=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var slug=function(t){return String(t).replace(/’/g,'').replace(/ḫ/g,'h').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9_]+/g,'-').replace(/^-+|-+$/g,'')};
var path=function(p){return $(String(p||'').replace(/^\//,''))};
var src=function(u){return path(String(u||'').trim().replace(/\.gifv(?=$|\?)/i,'.gif'))};
var pic=function(cls,u,alt){return '<div class="'+cls+'">'+(u?'<img src="'+src(u)+'" alt="'+$(alt)+'" referrerpolicy="no-referrer">':'')+'</div>'};
var motif=function(p){var m=/b-(\w+)\.svg$/.exec(p||'');return m?'an-m-'+m[1]:''};
var L=function(a){return (a||[])};
var to=function(d){return /^(https?:|mailto:|#)/.test(d||'')?$(d):'#/'+$(d)};
var H=function(t,id){return '<h2 id="'+(id||slug(t))+'">'+$(t)+'</h2><i class="an-div"></i>'};
var table=function(rows){return '<div class="an-scroll"><table class="an-table">'+rows.map(function(r,i){return '<tr>'+r.map(function(c){var t=i?'td':'th';return '<'+t+'>'+$(c)+'</'+t+'>'}).join('')+'</tr>'}).join('')+'</table></div>'};
function get(f){return cache[f]||(cache[f]=fetch('dados/'+f+'.json',{cache:'no-cache'}).then(function(r){if(!r.ok)throw 0;return r.json()}))}
/* texto formatado vindo do painel */
function rich(h){var d=document.createElement('div');d.innerHTML=h||'';
 d.querySelectorAll('table').forEach(function(t){t.classList.add('an-table');if(!t.parentNode.classList.contains('an-scroll')){var w=document.createElement('div');w.className='an-scroll';t.parentNode.insertBefore(w,t);w.appendChild(t)}});
 d.querySelectorAll('hr').forEach(function(x){var i=document.createElement('i');i.className='an-div';x.replaceWith(i)});
 d.querySelectorAll('p').forEach(function(p){var c=p.firstElementChild;if(c&&c.tagName==='EM'&&p.childNodes.length===1)p.className='an-epi'});
 d.querySelectorAll('h2,h3,h4').forEach(function(x){if(!x.id)x.id=slug(x.textContent)});
 return d.innerHTML.trim()}
var duo=function(x){return '<div class="an-duo">'+x+'</div><!--duo-->'};
function card(p,cat,col){var id=slug(p.nome),ep=p.epiteto||p.papel;
 if(col)return '<article class="an-entity an-'+cat+'" id="'+id+'" data-name="'+id+'"><figure><div class="an-portrait">'+(p.link||p.retrato?'<img src="'+src(p.link||p.retrato)+'" alt="'+$(p.nome)+'" referrerpolicy="no-referrer">':'')+'</div></figure><div><h3>'+$(p.nome)+'</h3>'+(ep?'<p class="an-epithet">'+$(ep)+'</p>':'')+(p.ator?'<p class="an-actor">Photo player <b>'+$(p.ator)+'</b></p>':p.legenda?'<p class="an-actor">'+$(p.legenda)+'</p>':'')+rich(p.texto)+'</div></article>';
 return '<article class="an-entity an-'+cat+'" id="'+id+'" data-name="'+id+'"><figure><div class="an-portrait">'+(p.link||p.retrato?'<img src="'+src(p.link||p.retrato)+'" alt="'+$(p.nome)+'" referrerpolicy="no-referrer">':'')+'</div><figcaption>'+(p.ator?'Photo player<br><b>'+$(p.ator)+'</b>':$(p.legenda||'Retrato'))+'</figcaption></figure><div><h3>'+$(p.nome)+'</h3>'+(ep?'<p class="an-epithet">'+$(ep)+'</p>':'')+rich(p.texto)+'</div></article>'}
var PERFIS=['primordiais','potestades','divindades'];
var LAB={concebida:'concepção',emanada:'emanação',germinada:'germinação',constituida:'criação deliberada'};
function where(){return Promise.all(PERFIS.map(function(s){return get('paginas/'+s).then(function(p){return[s,p]},function(){return null})})).then(function(a){var w={};a.forEach(function(x){if(x)L(x[1].blocos).forEach(function(b){if(b._block==='perfis')L(b.lista).forEach(function(p){w[slug(p.nome)]=x[0]})})});return w})}
function crest(f){return f.nome.replace('D’','').charAt(0)}
var B={
 texto:function(b){return rich(b.html)},
 perfis:function(b,ctx){var list=L(b.lista).map(function(p){return card(p,b.estilo||'npc',ctx.duo)}).join('');return (b.indice?'<nav class="an-roll">'+L(b.lista).map(function(p){return '<a href="#'+slug(p.nome)+'">'+$(p.nome)+'</a>'}).join('')+'</nav>':'')+(ctx.duo?duo(list):list)},
 imagem:function(b){return b.imagem?'<figure><div class="an-banner '+motif(b.imagem)+'" style="background-image:url(\''+path(b.imagem)+'\')"></div>'+(b.legenda?'<figcaption>'+$(b.legenda)+'</figcaption>':'')+'</figure>':''},
 nota:function(b){return '<aside class="an-note"><span class="an-seal">'+$(b.selo)+'</span><p>'+(b.texto||'')+'</p></aside>'},
 cronologia:function(b){return '<ol class="an-chrono">'+L(b.itens).map(function(i){return '<li><span>'+$(i.numero)+'</span><h3 id="'+slug(i.titulo)+'">'+$(i.titulo)+'</h3>'+rich(i.texto)+'</li>'}).join('')+'</ol>'},
 expansiveis:function(b){return L(b.itens).map(function(i){return '<details class="an-legend" id="'+slug((i.numero?i.numero+'. ':'')+i.titulo)+'"><summary>'+(i.numero?'<span>'+$(i.numero)+'</span>':'')+$(i.titulo)+'</summary>'+rich(i.texto)+'</details>'}).join('')},
 abas:function(b){return '<div class="an-tabs" data-tabs>'+L(b.abas).map(function(a){return '<section data-tab="'+$(a.titulo)+'">'+rich(a.html)+'</section>'}).join('')+'</div>'},
 genealogia:function(b,ctx){var node=function(n){var s=slug(n);return ctx.where[s]?'<a href="#/'+ctx.where[s]+'~'+s+'">'+$(n)+'</a>':'<span>'+$(n)+'</span>'};
  return '<ul class="an-legendline"><li class="an-concebida">Concepção</li><li class="an-constituida">Criação deliberada</li><li class="an-germinada">Germinação</li><li class="an-emanada">Emanação</li></ul><input class="an-filter" data-filter=".an-tree" aria-label="Filtrar genealogias" placeholder="Filtrar por nome">'+L(b.vinculos).map(function(v){return '<figure class="an-tree an-'+v.tipo+'" data-name="'+slug(L(v.pais).join(' ')+' '+L(v.filhos).join(' '))+'"><div>'+L(v.pais).map(node).join('')+'</div><i><em>'+LAB[v.tipo]+'</em></i><div>'+L(v.filhos).map(node).join('')+'</div></figure>'}).join('')},
 glossario:function(b){var key=function(t){return slug(t.termo.replace(/^(A|O) /,''))},g={};L(b.termos).slice().sort(function(a,c){return key(a)<key(c)?-1:1}).forEach(function(t){var k=(key(t)[0]||'#').toUpperCase();(g[k]=g[k]||[]).push(t)});
  return '<nav class="an-az">'+'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(function(k){return g[k]?'<a href="#l-'+k+'">'+k+'</a>':'<span>'+k+'</span>'}).join('')+'</nav><input class="an-filter" data-filter=".an-term" aria-label="Buscar termo" placeholder="Buscar termo">'+Object.keys(g).sort().map(function(k){return '<h2 id="l-'+k+'">'+k+'</h2>'+g[k].map(function(t){return '<dl class="an-term" data-name="'+slug(t.termo+' '+t.definicao)+'"><dt>'+$(t.termo)+'</dt><dd>'+$(t.definicao)+'</dd></dl>'}).join('')}).join('')},
 links:function(b){var r=b.estilo==='roots';var tag=r?'nav':'div';return '<'+tag+' class="an-'+(r?'roots':'portals')+'">'+L(b.itens).map(function(i){return '<a href="'+to(i.destino)+'">'+(r?'<b>'+$(i.nome)+'</b>'+(i.texto?'<span>'+$(i.texto)+'</span>':''):$(i.nome))+'</a>'}).join('')+'</'+tag+'>'},
 escada:function(b){return '<ol class="an-ladder">'+L(b.itens).map(function(i){return '<li><b>'+$(i.nome)+'</b><span>'+$(i.detalhe)+'</span></li>'}).join('')+'</ol>'},
 presencas:function(b){return '<div class="an-presences">'+L(b.itens).map(function(i){return '<div><h3>'+$(i.titulo)+'</h3><p>'+$(i.texto)+'</p></div>'}).join('')+'</div>'},
 ficha_poder:function(b){return '<div class="an-power"><div class="an-scroll"><table class="an-table">'+L(b.campos).map(function(c){return '<tr><th>'+$(c)+'</th><td>A preencher</td></tr>'}).join('')+'</table></div><ol class="an-stages">'+L(b.estagios).map(function(e){return '<li><b>'+$(e.nome)+'</b><span>'+$(e.texto)+'</span></li>'}).join('')+'</ol></div>'},
 filtro:function(b){return '<input class="an-filter" data-filter=".an-entity" aria-label="'+$(b.rotulo)+'" placeholder="'+$(b.rotulo)+'">'},
 npcs_das_familias:function(){return duo(FAM.map(function(f){return L(f.integrantes).map(function(m){return card(Object.assign({},m,{papel:(m.papel||'')+' · '+f.nome}),'npc',true)}).join('')}).join(''))},
 vagas:function(){return table([['Família','Vagas previstas']].concat(FAM.map(function(f){return[f.nome,f.vagas]})))},
 zona:function(b){var id=slug(b.titulo||'');return '<section class="an-zone"><h2 id="'+id+'">'+$(b.titulo)+'</h2>'+(b.subtitulo?'<p class="an-zsub">'+$(b.subtitulo)+'</p>':'')+(b.lema?'<p class="an-zmotto">'+$(b.lema)+'</p>':'')+pic('an-banner an-gif',b.link||b.imagem,b.titulo)+'<div class="an-ztext">'+rich(b.texto)+'</div>'+L(b.locais).map(function(l){return '<article class="an-spot">'+pic('an-shot',l.link||l.imagem,l.nome)+'<div><h3 id="'+slug(id+' '+(l.nome||''))+'">'+$(l.nome)+'</h3>'+rich(l.texto)+'</div></article>'}).join('')+'</section>'},
 territorios:function(b){return '<h2 id="'+slug(b.nome||'')+'">'+$(b.nome)+'</h2><i class="an-div"></i>'+L(b.itens).map(function(t){return '<section class="an-world" id="'+$(t.slug)+'">'+pic('an-banner an-gif',t.link||t.imagem,t.nome)+'<h3 id="t-'+$(t.slug)+'">'+$(t.nome)+'</h3>'+(t.epiteto?'<p class="an-zsub">'+$(t.epiteto)+'</p>':'')+(t.lema?'<p class="an-zmotto">'+$(t.lema)+'</p>':'')+'<div class="an-ztext">'+rich(t.texto)+'</div><p class="an-go"><a href="#/ambientacao-'+$(t.slug)+'">Locais para cenas →</a></p></section>'}).join('')},
 mapa:function(b,ctx){return '<nav class="an-cards">'+L(ctx.lugares).map(function(t){var n=L(t[1].distritos).reduce(function(s,d){return s+L(d.locais).length},0);return '<a href="#/ambientacao-'+$(t[0])+'">'+pic('an-card-img',t[1].link||t[1].imagem,t[1].nome)+'<b>'+$(t[1].nome)+'</b>'+(t[1].subtitulo?'<em>'+$(t[1].subtitulo)+'</em>':'')+'<span>'+n+' locais</span></a>'}).join('')+'</nav>'},
 casas:function(){return '<nav class="an-houses">'+FAM.map(function(f){return '<a href="#/'+$(f.slug)+'"><i>'+$(crest(f))+'</i><b>'+$(f.nome)+'</b><span>'+$(f.raiz)+'</span></a>'}).join('')+'</nav>'}
};
function chapter(s){var out='';SITE.menu.forEach(function(m){var c=L(m.itens),i=c.map(function(x){return x.destino}).indexOf(s);if(i<0||out)return;
 var a=function(j,t){return c[j]?'<a href="'+to(c[j].destino)+'">'+t+'<b>'+$(c[j].nome)+'</b></a>':''};out='<nav class="an-chapter">'+a(i-1,'Anterior')+a(i+1,'Próximo')+'</nav>'});return out}
function frame(s,P,html){html=html.split('</div><!--duo--><div class="an-duo">').join('');return '<div class="an-page"><header class="an-phead"><p class="an-kicker">'+$(P.rotulo)+'</p><h1>'+$(P.titulo)+'</h1>'+(P.chamada?'<p class="an-lead">'+$(P.chamada)+'</p>':'')+'<i class="an-div"></i></header><details class="an-toc"><summary>Índice desta página</summary><div data-toc></div></details><div class="an-text">'+html+'</div>'+chapter(s)+'</div>'}
function familia(f){var n=L(f.integrantes);
 return {rotulo:'As Grandes Famílias · '+f.raiz,titulo:f.nome,html:(f.banner_link?pic('an-banner an-gif',f.banner_link,f.nome):'')+'<div class="an-crest"><span>'+$(crest(f))+'</span></div>'+table([['Raiz de origem','Integrantes conhecidos'],[f.raiz,String(n.length)]])+rich(f.historia)+H('Integrantes')+duo(n.map(function(m){return card(m,'npc',true)}).join(''))+'<p class="an-vagas" id="vagas">Vagas jogáveis: '+$(f.vagas)+'</p>'}}
function symbol(f){if(f.simbolo)return '<svg viewBox="0 0 120 170" aria-hidden="true">'+window.QUADRO+'<image href="'+path(f.simbolo)+'" x="24" y="56" width="72" height="80"/></svg>';
 return window.SIMBOLOS[f.slug]||'<svg viewBox="0 0 120 170" aria-hidden="true">'+window.QUADRO+'</svg>'}
function home(d){
 var rows='',i=0,k=0,sizes=[4,5,4];while(i<FAM.length){var n=sizes[k++%3];rows+='<div class="an-hrow">'+FAM.slice(i,i+n).map(function(f){return '<a href="#/'+$(f.slug)+'">'+symbol(f)+'<b>'+$(f.nome)+'</b><span>'+$(f.raiz)+'</span></a>'}).join('')+'</div>';i+=n}
 var row=function(c){return function(x){return '<a'+(c?' class="'+c+'"':'')+' href="'+to(x.destino)+'">'};};
 return '<section class="an-hero"><div class="an-nave" role="img" aria-label="Três vitrais góticos na escuridão" style="background-image:url(\''+path(d.vitral)+'\')"></div><div class="an-title"><h1 aria-label="'+$(d.titulo)+'"><span aria-hidden="true">'+$(d.titulo)+'</span><span aria-hidden="true">'+$(d.titulo)+'</span></h1><p class="an-tsub">'+$(d.subtitulo)+'</p><p class="an-tslo">'+$(d.slogan)+'</p></div><nav class="an-six" aria-label="Seções">'+L(d.atalhos).map(function(x){return row()(x)+'<i>'+$(x.numero)+'</i>'+$(x.nome)+'</a>'}).join('')+'</nav></section>'
 +'<section class="an-intro"><p class="an-kicker">'+$(d.intro.rotulo)+'</p><h2>'+$(d.intro.titulo)+'</h2><i class="an-div"></i><div class="an-text">'+rich(d.intro.texto)+'</div></section>'
 +'<section class="an-order"><div class="an-wheel" role="presentation"></div><div><p class="an-kicker">'+$(d.hierarquia.rotulo)+'</p><h2>'+$(d.hierarquia.titulo)+'</h2>'+L(d.hierarquia.itens).map(function(x){return row('an-row')(x)+'<b>'+$(x.numero)+'</b>'+$(x.nome)+'</a>'}).join('')+'</div></section>'
 +'<section class="an-matrix"><div class="an-banner '+motif(d.matriz.imagem)+'" role="presentation" style="background-image:url(\''+path(d.matriz.imagem)+'\')"></div><div class="an-mtext"><p class="an-kicker">'+$(d.matriz.rotulo)+'</p><h2>'+$(d.matriz.titulo)+'</h2><p>'+$(d.matriz.texto)+'</p>'+L(d.matriz.botoes).map(function(x){return row('an-btn')(x)+$(x.nome)+'</a>'}).join('')+'</div></section>'
 +'<section class="an-dynasties"><p class="an-kicker">'+$(d.familias.rotulo)+'</p><h2>'+$(d.familias.titulo)+'</h2><i class="an-div"></i><nav>'+rows+'</nav></section>'
 +'<section class="an-doors">'+L(d.portas).map(function(x){return row()(x)+'<b>'+$(x.titulo)+'</b><span>'+$(x.texto)+'</span></a>'}).join('')+'</section>'}
function shellData(){
 var li=function(m){var sub=L(m.itens).map(function(c){return '<li class="wsite-menu-subitem-wrap"><a href="'+to(c.destino)+'">'+$(c.nome)+'</a></li>'}).join('');return '<li class="wsite-menu-item-wrap"><a href="'+to(m.destino)+'">'+$(m.nome)+'</a>'+(sub?'<div class="wsite-menu-wrap"><ul class="wsite-menu">'+sub+'</ul></div>':'')+'</li>'};
 document.querySelector('.an-nav').innerHTML='<ul class="wsite-menu-default">'+SITE.menu.map(li).join('')+'</ul>';
 document.querySelector('.an-brand').textContent=SITE.marca;
 document.querySelector('.an-foot').innerHTML='<i class="an-mark"></i><p class="an-fname">'+$(SITE.marca)+'</p><p class="an-fsub">'+$(SITE.subtitulo)+'</p><p><em>'+$(SITE.slogan)+'</em></p><i class="an-div"></i><nav>'+L(SITE.rodape).map(function(x){return '<a href="'+to(x.destino)+'">'+$(x.nome)+'</a>'}).join('')+'</nav>'}
var turn=0;
function show(html,anchor){view.innerHTML=html;ANATHEMA(view);window.scrollTo(0,0);if(anchor){var e=document.getElementById(anchor);if(e){if(e.tagName==='DETAILS')e.open=true;e.scrollIntoView()}}view.dataset.ready=location.hash}
function lugar(f){return get('locais/'+f).then(function(t){return[f,t]},function(){return null})}
function order(){return get('paginas/ambientacao').then(function(p){var m=L(p.blocos).filter(function(b){return b._block==='mapa'})[0];return L(m&&m.territorios)})}
function place(l){var head=l.destaque||l.link||l.imagem,n=slug((l.nome||'')+' '+String(l.texto||'').replace(/<[^>]+>/g,' ')),body='<b class="an-pname">'+$(l.nome)+'</b>'+rich(l.texto);
 return '<article class="an-place '+(head?'an-spot':'an-line')+'" data-name="'+n+'">'+(head?pic('an-shot',l.link||l.imagem,l.nome)+'<div>'+body+'</div>':body)+'</article>'}
function territorio(t,id,list){var ds=L(t.distritos),block=function(d){return '<section class="an-district">'+(d.nome?H(d.nome):'')+(d.texto?'<div class="an-ztext">'+rich(d.texto)+'</div>':'')+'<div class="an-places">'+L(d.locais).map(place).join('')+'</div></section>'};
 var i=list.indexOf(id),nav=function(j,label){return list[j]?'<a href="#/ambientacao-'+$(list[j])+'">'+label+'</a>':'<span></span>'};
 return (t.lema?'<p class="an-zmotto">'+$(t.lema)+'</p>':'')+pic('an-banner an-gif',t.link||t.imagem,t.nome)+'<div class="an-ztext">'+rich(t.intro)+'</div><div class="an-compendium"><input class="an-search" aria-label="Buscar local" placeholder="Buscar um local">'+ds.map(block).join('')+'</div><nav class="an-steps">'+nav(i-1,'← Anterior')+'<a href="#/ambientacao">Todos os territórios</a>'+nav(i+1,'Próximo →')+'</nav>'}
function search(){var i=view.querySelector('.an-search');if(!i)return;var box=i.parentNode;
 i.addEventListener('input',function(){var q=slug(i.value);[].forEach.call(box.querySelectorAll('.an-district'),function(d){var found=0;[].forEach.call(d.querySelectorAll('.an-place'),function(e){var ok=e.dataset.name.indexOf(q)>-1;e.style.display=ok?'':'none';if(ok)found++});d.style.display=found?'':'none'})})}
function go(){var h=location.hash;if(h&&h.indexOf('#/')!==0)return;var p=h.slice(2).split('~'),s=p[0]||'inicio',a=p[1],n=++turn,done=function(x){if(n===turn){show(x,a);search()}};
 if(/^divindades-(ancestrais|superiores|menores)$/.test(s)){location.replace('#/divindades'+(a?'~'+a:''));return}
 if(s==='dominios-exteriores'){location.replace('#/as-raizes');return}
 if(s.indexOf('ambientacao-')===0){var id=s.slice(12);return Promise.all([get('locais/'+id),order()]).then(function(r){var t=r[0];done(frame(s,{rotulo:'Ambientação',titulo:t.nome,chamada:t.subtitulo},territorio(t,id,r[1])))},function(){done(frame(s,{rotulo:'',titulo:'Página não encontrada'},''))})}
 var f=FAM.filter(function(x){return x.slug===s})[0];
 if(s==='inicio')return get('inicio').then(function(d){done(home(d))});
 if(f){var P=familia(f);return done(frame(s,P,P.html))}
 get('paginas/'+s).then(function(P){var need=L(P.blocos).some(function(b){return b._block==='genealogia'});
  var mp=L(P.blocos).filter(function(b){return b._block==='mapa'})[0];
  return Promise.all([need?where():{},mp?Promise.all(L(mp.territorios).map(lugar)):[]]).then(function(r){var w=r[0],lugares=r[1].filter(Boolean);done(frame(s,P,(P.banner_link?pic('an-banner an-gif',P.banner_link,P.titulo):P.banner?'<div class="an-banner '+motif(P.banner)+'" role="presentation" style="background-image:url(\''+path(P.banner)+'\')"></div>':'')+L(P.blocos).map(function(b){return B[b._block]?B[b._block](b,{where:w,lugares:lugares,duo:s==='npcs'||s==='players'||s==='divindades'}):''}).join('')))})
 },function(){delete cache['paginas/'+s];done(frame(s,{rotulo:'',titulo:'Página não encontrada'},''))})}
Promise.all([get('site'),get('familias')]).then(function(r){SITE=r[0];FAM=L(r[1].familias);FAM.forEach(function(f){f.nome=f.nome||'';f.slug=f.slug||slug(f.nome)});shellData();addEventListener('hashchange',go);go()}).catch(function(){view.innerHTML='<p style="text-align:center;padding:80px 20px">Não foi possível carregar os dados do site. Confira se o último arquivo editado em "dados" está correto.</p>'});
})();
