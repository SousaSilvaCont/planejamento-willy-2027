'use strict';
const $=id=>document.getElementById(id),all=q=>Array.from(document.querySelectorAll(q));
const slideIds=all('main section').map(s=>s.id);
const slideNames=slideIds.map(id=>$(id).dataset.name);
const pad=n=>('0'+n).slice(-2);
slideIds.forEach((id,i)=>{
 document.querySelector('.section-nav').insertAdjacentHTML('beforeend','<a href="#'+id+'">'+slideNames[i]+'</a>');
 $('marks').insertAdjacentHTML('beforeend','<button aria-label="'+slideNames[i]+'" data-go="'+id+'"></button>');
 $('list').insertAdjacentHTML('beforeend','<button data-go="'+id+'"><span>'+pad(i+1)+'</span>'+$(id).querySelector('h1,h2').textContent+'</button>');
});
const br=(v,d=2)=>v.toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d});
const money=(n,d=2)=>'R$ '+br(n,d);
const text=(id,t)=>$(id).textContent=t;
const icon=k=>'<svg aria-hidden="true"><use href="#'+k+'"/></svg>';
const names=['Desenvolvimento e licenciamento de programas de computador não customizáveis','Consultoria em tecnologia da informação','Suporte técnico, manutenção e outros serviços em tecnologia da informação','Tratamento de dados, provedores de serviços de aplicação e serviços de hospedagem na internet','Portais, provedores de conteúdo e serviços de informação na internet'];
$('codes').innerHTML=['6203-1/00','6204-0/00','6209-1/00','6311-9/00','6319-4/00'].map((c,i)=>'<div><b>'+c+'</b>'+names[i]+'</div>').join('');
const flows=[
 [['predio','WAC Patrimonial','Cede o uso por escrito'],['casa','Operadora','Define o preço da diária'],['key','Cliente','Recebe a chave da cabana'],['Contrato de temporada','O cliente pode alugar a cabana por dia, semana ou mês para residência temporária de até 90 dias. A operadora registra a finalidade da estadia e o inventário dos bens.'],['Receita integral na operadora','O cliente paga à operadora, que fica com 100% das diárias. A WAC não recebe repasse em dinheiro. A operadora assume todos os custos de operação e manutenção.']],
 [['person','Cliente','Paga a reserva'],['doc','Plataforma','Separa sua comissão'],['moeda','Anfitrião','Recebe o repasse'],['Anfitrião como fornecedor','O dono do imóvel anunciado define o preço, aceita a reserva e responde pela locação. O contrato identifica o valor devido a ele.'],['Receita da plataforma','Se houver intermediação por conta alheia comprovada, a plataforma registra a comissão como receita própria e concilia o saldo devido ao anfitrião.']]
];
function route(n){
 const f=flows[n];
 $('flow').innerHTML=f.slice(0,3).map(([i,t,p])=>'<div>'+icon(i)+'<h3>'+t+'</h3><p>'+p+'</p></div>').join(icon('arrow'));
 $('accounts').innerHTML=f.slice(3).map(([t,p])=>'<div><b>'+t+'</b><p>'+p+'</p></div>').join('');
}
let draw,withISS=false;
function progress(el){el.style.setProperty('--pct',(el.value-el.min)/(el.max-el.min)*100+'%');el.setAttribute('aria-valuetext',money(+el.value,0))}
function work(){
 const gross=+$('price').value,base=gross/1.0525,cbs=base*.052,ibs=base*.0005;
 progress($('price'));text('workPrice',money(gross,0));text('credit',money(cbs+ibs));text('base','Base sem IBS e CBS: '+money(base)+'. A WAC precisa comprovar cada parcela da obra.');
 $('taxes').innerHTML='<b>CBS de 5,20% ('+money(cbs)+') e IBS de 0,05% ('+money(ibs)+').</b>';
 $('workMath').innerHTML='<p>'+money(gross)+' ÷ 1,0525 = '+money(base)+' de base. Sobre ela, a CBS representa '+money(cbs)+' e o IBS, '+money(ibs)+'. O total de '+money(cbs+ibs)+' usa valores antes do arredondamento.</p>';
}
function scenario(rev,full){
 const presumido=rev*.32*(.15+.09), consumo=rev*(.104+.001)*.60;
 const direct=presumido+consumo, op=rev*(full ? .06 : .0399);
 return {direct,op,gap:direct-op,net:rev-op,presumido,consumo};
}
function calculate(enter=false){
 const r=+$('sales').value,{direct,op,gap,net,presumido,consumo}=scenario(r,withISS);
 progress($('sales'));
 text('month',money(r,0));text('direct',money(direct));text('operator',money(op));
 text('saving',money(gap));text('less',br(gap/direct*100)+'% de redução');
 text('rateNote',withISS?'Com ISS no DAS, a operadora paga a alíquota integral da primeira faixa do Anexo III.':'Hipótese de locação sem serviços. A exclusão de 2,01 pontos de ISS depende de validação.');
 const rate=withISS?'6%':'3,99%';
 const rows=[['Receita das cabanas',money(r),money(r)],['Carga sobre a receita','13,98%',rate],['Tributos do mês',money(direct),money(op)],['Saldo após tributos',money(r-direct),money(net)]];
 $('cashrows').innerHTML=rows.map(row=>'<tr>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('');
 text('diff',money(gap));
 const alt=withISS ? .0399 : .06;
 $('cashrows').insertAdjacentHTML('beforeend','<tr class=alt><td>Alternativa a '+(withISS?'3,99%':'6%')+'</td><td>'+money(direct)+'</td><td>'+money(r*alt)+'</td></tr>');
 text('explanation','A operadora dispõe de '+money(net)+' para pagar equipe, fornecedores e manutenção. O lucro depende desses custos. A diferença considera R$ 0 em tributos na cessão, antes de usar os créditos da obra.');
 $('math').innerHTML='<p><b>'+money(r)+' em diárias.</b> Na locação direta, IRPJ e CSLL somam '+money(presumido)+' e IBS e CBS somam '+money(consumo)+'. Com DAS de '+rate+', a operadora recolhe '+money(op)+'. A diferença estimada é de '+money(gap)+' por mês.</p>';
 const el=$('stage');
 el.querySelector('.fallback div').style.height='100%';el.querySelector('.fallback div+div').style.height=(op/direct*100)+'%';
 el.setAttribute('role','img');el.setAttribute('aria-label','Tributos mensais da WAC na locação direta: '+money(direct)+'. Operadora: '+money(op));
 if(document.body.dataset.slide==='comparativo'){
   if(draw===undefined)draw=montarGrafico(el)||null;
   if(draw)draw(op/direct,enter,r/15000);
 }
}
function choose(id,n){
 Array.from($(id).children).forEach((b,i)=>b.setAttribute('aria-pressed',String(n===i)));
 if(id==='routes')route(n);else{withISS=!!n;calculate()}
}
for(const id of ['routes','rates'])Array.from($(id).children).forEach((b,i)=>b.onclick=()=>choose(id,i));
$('sales').oninput=()=>calculate();$('price').oninput=work;
all('[data-reset]').forEach(b=>b.onclick=()=>{let el=$(b.dataset.reset);el.value=el.defaultValue;if(el.id==='sales')choose('rates',0);else work()});
all('dialog').forEach(d=>{
 d.insertAdjacentHTML('afterbegin','<button class="close" aria-label="Fechar">'+icon('close')+'</button>');
 d.querySelector('button.close').onclick=()=>d.close();
 d.addEventListener('click',e=>{const box=d.getBoundingClientRect();if(e.target===d&&(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom))d.close()});
});
all('[data-open]').forEach(b=>b.onclick=()=>{let d=$(b.dataset.open);d.showModal();d.scrollTop=0});
function count(){let list=all('.todo input');text('done',list.filter(x=>x.checked).length+' de '+list.length+' pontos definidos nesta reunião')}
all('.todo input').forEach(c=>c.onchange=count);
const full=$('full');
full.onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{full.title='Use F11 para entrar em tela cheia';full.setAttribute('aria-label',full.title);full.textContent='F11'}};
document.addEventListener('fullscreenchange',()=>{full.setAttribute('aria-pressed',!!document.fullscreenElement);full.title=document.fullscreenElement?'Sair da tela cheia':'Tela cheia (F)';full.setAttribute('aria-label',full.title)});
all('[data-go]').forEach(b=>b.onclick=()=>{if($('indice').open)$('indice').close();showSlide(b.dataset.go)});
count();route(0);work();calculate();

// Adaptado da navegação do painel Dryfit.
  let slideIndex = 0;

  function showSlide(id){
    const index = slideIds.indexOf(id);
    if (index < 0) return;
    slideIndex = index;
    slideIds.forEach((v, i) => {
      const el = $(v);
      if (el) el.hidden = (i !== index);
    });
    document.querySelectorAll('.section-nav a').forEach(a => {
      if (a.getAttribute('href') === '#' + id) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    text('slideCount',pad(index+1));
    all('#marks button').forEach((btn,k)=>{btn.classList.toggle('past',k<=index);btn.setAttribute('aria-current',k===index?'step':'false')});
    const slide=$(id);
    slide.classList.remove('on');void slide.offsetWidth;slide.classList.add('on');
    const active=document.querySelector('.section-nav [aria-current]');
    if(active){const nav=active.parentElement;nav.scrollLeft=active.offsetLeft-nav.offsetLeft-(nav.clientWidth-active.offsetWidth)/2}
    window.scrollTo({top:0,behavior:'instant'});
    $('prevSlide').disabled = (index === 0);

    document.body.dataset.slide = id;

    $('nextSlide').querySelector('span').textContent=index===slideIds.length-1?'Início':'Próximo';
    if(id==='comparativo')calculate(true);
    if (window.location.hash !== '#' + id) {
      try { history.replaceState(null, '', '#' + id); } catch(e){}
    }
    window.dispatchEvent(new Event('resize'));
  }

  document.querySelectorAll('.section-nav a, .brand').forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      showSlide(link.getAttribute('href').slice(1));
    });
  });

  $('prevSlide').addEventListener('click', () => showSlide(slideIds[Math.max(0, slideIndex - 1)]));
  $('nextSlide').addEventListener('click', () => showSlide(slideIds[(slideIndex+1)%slideIds.length]));

  document.addEventListener('keydown', e => {
    if (document.querySelector('dialog[open]') || ['INPUT','TEXTAREA','SELECT'].includes(document.activeElement.tagName)) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown') {
      e.preventDefault();
      $('nextSlide').click();
    }
    if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
      e.preventDefault();
      $('prevSlide').click();
    }
  });


const byHash=()=>slideIds.includes(location.hash.slice(1))?location.hash.slice(1):slideIds[0];
window.addEventListener('hashchange',()=>showSlide(byHash()));
document.addEventListener('keydown',e=>{
 if(document.querySelector('dialog[open]')||e.ctrlKey||e.altKey||e.metaKey||e.target.matches('input'))return;
 switch(e.key.toLowerCase()){
  case 'home':e.preventDefault();showSlide(slideIds[0]);break;
  case 'end':e.preventDefault();showSlide(slideIds.at(-1));break;
  case 'f':full.click();break;
  case 'i':$('indice').showModal();break;
 }
});
let start;
document.querySelector('main').addEventListener('touchstart',e=>{start=e.target.closest('button,input,a')?null:e.touches[0]},{passive:true});
document.querySelector('main').addEventListener('touchend',e=>{
 if(!start||document.querySelector('dialog[open]'))return;
 let x=e.changedTouches[0].clientX-start.clientX,y=e.changedTouches[0].clientY-start.clientY;
 if(Math.abs(x)>65&&Math.abs(x)>Math.abs(y)*1.8)$(x<0?'nextSlide':'prevSlide').click();start=null;
},{passive:true});
showSlide(byHash());
