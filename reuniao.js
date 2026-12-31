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
 [['predio','WAC Patrimonial','Cede o uso sem cobrar aluguel'],['casa','Operadora','Define o preço e recebe 100%'],['key','Cliente','Paga à operadora e recebe a chave'],['Contrato de temporada','O cliente pode alugar a cabana por dia, semana ou mês para residência temporária de até 90 dias. A operadora registra a finalidade da estadia e o inventário dos bens.'],['Uma conta para cada empresa','A operadora paga a manutenção e todos os custos, sem repasse à WAC. Antes de assumir obras estruturais, fale conosco para avaliarmos o efeito no comodato.']],
 [['person','Cliente','Paga a reserva'],['doc','Plataforma','Separa sua comissão'],['moeda','Anfitrião','Recebe o repasse'],['Anfitrião como fornecedor','O dono do imóvel anunciado define o preço, aceita a reserva e responde pela locação. O contrato identifica o valor devido a ele.'],['Receita da plataforma','Se houver intermediação por conta alheia comprovada, a plataforma registra a comissão como receita própria e concilia o saldo devido ao anfitrião.']]
];
function route(n){
 const f=flows[n];
 $('operacao').querySelector('h2').textContent=n?'Como separar comissão e repasse':'A diária vai para a operadora';
 $('flow').classList.toggle('cabins',!n);
 $('flow').innerHTML=f.slice(0,3).map(([i,t,p])=>'<div>'+icon(i)+'<h3>'+t+'</h3><p>'+p+'</p></div>').join(icon('arrow'));
 $('accounts').innerHTML=f.slice(3).map(([t,p])=>'<div><b>'+t+'</b><p>'+p+'</p></div>').join('');
}

function progress(el){el.style.setProperty('--pct',(el.value-el.min)/(el.max-el.min)*100+'%');el.setAttribute('aria-valuetext',money(+el.value,0))}
function work(){
 const gross=+$('price').value,base=gross/1.0525,cbs=base*.052,ibs=base*.0005;
 progress($('price'));text('workPrice',money(gross,0));text('credit',money(cbs+ibs));text('base','Base sem IBS e CBS: '+money(base)+'. A WAC precisa comprovar cada parcela da obra.');
 $('taxes').innerHTML='<b>CBS de 5,20% ('+money(cbs)+') e IBS de 0,05% ('+money(ibs)+').</b>';
 $('workMath').innerHTML='<p>'+money(gross)+' ÷ 1,0525 = '+money(base)+' de base. Sobre ela, a CBS representa '+money(cbs)+' e o IBS, '+money(ibs)+'. O total de '+money(cbs+ibs)+' usa valores antes do arredondamento.</p>';
}
function scenario(rev){
 const presumido=rev*.32*(.15+.09), consumo=rev*(.104+.001)*.60;
 const direct=presumido+consumo, op=rev*.0399;
 return {direct,op,gap:direct-op,net:rev-op,presumido,consumo};
}
function projection(direct,op){
 const setup=2000, fee=400, months=12;
 const costA=m=>direct*m, costB=m=>setup+(op+fee)*m;
 const delta=Math.round((costA(months)-costB(months))*100)/100;
 const cross=Array.from({length:months},(_,i)=>i+1).find(m=>costA(m)>=costB(m));
 const fmt=v=>money(v,Number.isInteger(Math.round(v*100)/100)?0:2);
 text('effect',delta<0?'Custo adicional no ano':delta===0?'Equilíbrio no ano':'Ganho estimado no ano');
 text('gain',fmt(Math.abs(delta)));
 $('gain').classList.toggle('loss',delta<0);
 text('return',cross?'A economia cobre os custos adicionais no '+cross+'º mês.':'Neste cenário, o retorno leva mais de 12 meses.');
 if(op+fee>=direct)text('return','A economia mensal fica abaixo da mensalidade contábil.');
 text('costA',fmt(costA(12)));text('costB',fmt(costB(12)));
 $('bridge').innerHTML='<b>'+fmt((direct-op)*12)+' de economia tributária</b> menos R$ 6.800 em honorários<br>R$ 2.000 de implantação + 12 mensalidades de R$ 400.';
 const top=Math.max(costA(12),costB(12))*1.10;
 const x=m=>28+m*45.5,y=v=>165-146*v/top;
 let plot='';
 for(let m=0;m<=12;m++){
   plot+='<path d="M'+x(m)+' 15V165" stroke="#ffffff19"/><text x="'+x(m)+'" y="190" text-anchor="middle">'+(m||'Início')+'</text>';
 }
 for(const [cost,color] of [[costA,'#ff8983'],[costB,'#65e2b0']]){
   plot+='<path d="M28 '+y(cost(0))+'L574 '+y(cost(12))+'" fill="none" stroke="'+color+'" stroke-width="3.6"/>';
   for(let m=0;m<=12;m++)plot+='<circle cx="'+x(m)+'" cy="'+y(cost(m))+'" r="4" fill="'+color+'"><title>'+ (m?'Mês '+m:'Início')+' · '+fmt(cost(m))+'</title></circle>';
 }
 if(cross)plot+='<path d="M'+x(cross)+' 21V165" stroke="#e9c27a" stroke-dasharray="4 4"/><text x="'+x(cross)+'" y="14" text-anchor="middle" style="fill:#e9c27a">'+cross+'º mês</text>';
 $('curve').innerHTML=plot;
 $('curve').setAttribute('aria-label','Custos acumulados em 12 meses. WAC '+fmt(costA(12))+'. Operadora com honorários '+fmt(costB(12))+'. '+$('return').textContent);
 const rows=[['Receita de diárias',12*+$('sales').value,12*+$('sales').value],['Tributos',costA(12),op*12],['Implantação',0,setup],['Contabilidade adicional',0,12*fee],['Saldo após esses custos',12*+$('sales').value-costA(12),12*+$('sales').value-costB(12)]];
 $('cashrows').innerHTML=rows.map(([label,a,b])=>'<tr><td>'+label+'</td><td>'+fmt(a)+'</td><td>'+fmt(b)+'</td></tr>').join('');
 text('diff',fmt(delta));
 text('explanation','A cada mês, a diferença de tributos é de '+fmt(direct-op)+'. Após a mensalidade contábil, o efeito no caixa é de '+fmt(direct-op-fee)+' por mês. A implantação é paga uma única vez. Equipe, manutenção e outros custos operacionais ficam fora da conta.');
}
function calculate(){
 const r=+$('sales').value,{direct,op,gap,presumido,consumo}=scenario(r);
 progress($('sales'));text('month',money(r,0));
 const rate='3,99%';
 text('direct',money(direct));text('operator',money(op));text('saving',money(gap));
 text('chosen',money(r,0)+' por mês em diárias · WAC a 13,98% · Operadora a '+rate+' · Sem créditos da obra.');
 projection(direct,op);
 $('math').innerHTML='<p><b>'+money(r)+' em diárias.</b> Na locação direta, IRPJ e CSLL somam '+money(presumido)+' e IBS e CBS somam '+money(consumo)+'. Com DAS de '+rate+', a operadora recolhe '+money(op)+'. A diferença estimada é de '+money(gap)+' por mês.</p>';
}
function choose(id,n){
 Array.from($(id).children).forEach((b,i)=>b.setAttribute('aria-pressed',String(n===i)));
 route(n);
}
for(const id of ['routes'])Array.from($(id).children).forEach((b,i)=>b.onclick=()=>choose(id,i));
$('sales').oninput=()=>calculate();$('price').oninput=work;
all('[data-reset]').forEach(b=>b.onclick=()=>{let el=$(b.dataset.reset);el.value=el.defaultValue;if(el.id==='sales')calculate();else work()});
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
document.querySelector('.proposal a').onclick=()=>{$('sales').value=$('sales').defaultValue;calculate()};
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
