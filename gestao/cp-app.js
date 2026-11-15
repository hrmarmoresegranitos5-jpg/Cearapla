// ════════════════════════════════════════════════════════════
// CEARÁ PLANEJADOS — navegação e inicialização
// ════════════════════════════════════════════════════════════

var PAGINAS = {
  home:  { el:'pgHome',  render:function(){ renderHome(); },      nav:'home' },
  orc:   { el:'pgOrc',   render:function(){ renderOrc(); },       nav:'orc' },
  lista: { el:'pgLista', render:function(){ renderLista(); },     nav:'lista' },
  ficha: { el:'pgFicha', render:function(){ renderFicha(); },     nav:'lista' },
  cli:   { el:'pgCli',   render:function(){ renderClientes(); },  nav:'cli' },
  cfg:   { el:'pgCfg',   render:function(){ renderConfig(); },    nav:'cfg' }
};
var _pag = 'home', _hist = [];

function irPara(p, semHist){
  if(!PAGINAS[p]) p = 'home';
  if(!semHist && _pag!==p) _hist.push(_pag);
  if(_hist.length > 20) _hist.shift();
  _pag = p;
  Object.keys(PAGINAS).forEach(function(k){ $(PAGINAS[k].el).classList.toggle('on', k===p); });
  document.querySelectorAll('#nav button').forEach(function(b){ b.classList.toggle('on', b.getAttribute('data-p')===PAGINAS[p].nav); });
  fecharModal();
  PAGINAS[p].render();
  $('main').scrollTop = 0; window.scrollTo(0,0);
  try{ history.replaceState(null,'','#'+p); }catch(e){}
}
function voltar(){ var p = _hist.pop() || 'home'; if(p==='ficha' && _pag==='ficha') p='lista'; irPara(p, true); }

// botão "voltar" do Android fecha a janela aberta primeiro
window.addEventListener('popstate', function(){
  if($('modal').classList.contains('on')){ fecharModal(); history.pushState(null,'',location.href); return; }
});

document.addEventListener('DOMContentLoaded', function(){
  loadCFG(); DB.load();
  $('nav').innerHTML = [
    ['home','🏠','Início'],['orc','➕','Orçamento'],['lista','📋','Serviços'],['cli','👥','Clientes'],['cfg','⚙️','Ajustes']
  ].map(function(n){ return '<button data-p="'+n[0]+'" onclick="irPara(\''+n[0]+'\')"><span>'+n[1]+'</span>'+n[2]+'</button>'; }).join('');
  $('modal').addEventListener('click', function(e){ if(e.target.id==='modal') fecharModal(); });
  var ini = (location.hash||'').replace('#','');
  irPara(PAGINAS[ini] && ini!=='ficha' ? ini : 'home', true);
  try{ history.pushState(null,'',location.href); }catch(e){}

  if('serviceWorker' in navigator && location.protocol.indexOf('http')===0){
    navigator.serviceWorker.register('sw.js').catch(function(){});
  }
});
