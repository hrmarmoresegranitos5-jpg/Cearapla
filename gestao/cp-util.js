// ════════════════════════════════════════════════════════════
// CEARÁ PLANEJADOS — utilidades (formatação, toast, modal, datas)
// ════════════════════════════════════════════════════════════

function $(id){ return document.getElementById(id); }
function esc(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
function fm(v){ return 'R$ ' + (Number(v)||0).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2}); }
function fm0(v){ return 'R$ ' + Math.round(Number(v)||0).toLocaleString('pt-BR'); }
function r2(v){ return Math.round((Number(v)||0)*100)/100; }
function n2(v){ return (Number(v)||0).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2}); }
function uid(){ return Date.now().toString(36) + Math.random().toString(36).slice(2,7); }

// aceita "13400", "13.400", "13.400,50", "13400,5", "1,5"
function parseNum(str){
  if(typeof str === 'number') return str;
  if(!str) return 0;
  var s = String(str).replace(/[^\d,.\-]/g,'');
  if(!s) return 0;
  if(s.indexOf(',') >= 0){ s = s.replace(/\./g,'').replace(',','.'); }
  else if(/^\d{1,3}(\.\d{3})+$/.test(s)){ s = s.replace(/\./g,''); }
  var n = parseFloat(s);
  return isNaN(n) ? 0 : n;
}
function numCampo(v){ var n = r2(v); return n ? String(n).replace('.',',') : ''; }

// ── datas ─────────────────────────────────────────────────────
var MESES = ['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
function hojeISO(){ var d=new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
function isoBR(iso){ var p=String(iso||'').slice(0,10).split('-'); return p.length===3 ? p[2]+'/'+p[1]+'/'+p[0] : (iso||''); }
function isoExtenso(iso){ var p=String(iso||'').slice(0,10).split('-'); if(p.length!==3) return iso||''; return parseInt(p[2],10)+' de '+MESES[parseInt(p[1],10)-1]+' de '+p[0]; }
function somaDias(iso, dias){ var d=new Date(String(iso).slice(0,10)+'T12:00:00'); d.setDate(d.getDate()+(dias||0)); return d.toISOString().slice(0,10); }
function diasEntre(isoA, isoB){ return Math.round((new Date(String(isoB).slice(0,10)+'T12:00:00') - new Date(String(isoA).slice(0,10)+'T12:00:00'))/86400000); }
function mesAtual(){ return hojeISO().slice(0,7); }

function slug(s){ return String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,''); }
function soDigitos(s){ return String(s||'').replace(/\D/g,''); }
function foneBR(s){
  var d = soDigitos(s);
  if(d.length===11) return '('+d.slice(0,2)+') '+d.slice(2,7)+'-'+d.slice(7);
  if(d.length===10) return '('+d.slice(0,2)+') '+d.slice(2,6)+'-'+d.slice(6);
  return s||'';
}
function waNum(s){ var d=soDigitos(s); if(!d) return ''; if(d.length<=11) d='55'+d; return d; }

// ── valor por extenso (reais) ─────────────────────────────────
function extenso(valor){
  var un=['','um','dois','três','quatro','cinco','seis','sete','oito','nove','dez','onze','doze','treze','quatorze','quinze','dezesseis','dezessete','dezoito','dezenove'];
  var dz=['','','vinte','trinta','quarenta','cinquenta','sessenta','setenta','oitenta','noventa'];
  var ct=['','cento','duzentos','trezentos','quatrocentos','quinhentos','seiscentos','setecentos','oitocentos','novecentos'];
  function ate999(n){
    if(n===0) return '';
    if(n===100) return 'cem';
    var c=Math.floor(n/100), r=n%100, p=[];
    if(c) p.push(ct[c]);
    if(r){ if(r<20) p.push(un[r]); else { var d=Math.floor(r/10), u=r%10; p.push(dz[d]+(u?' e '+un[u]:'')); } }
    return p.join(' e ');
  }
  function inteiro(n){
    if(n===0) return 'zero';
    var mi=Math.floor(n/1e6), mil=Math.floor((n%1e6)/1000), r=n%1000, p=[];
    if(mi) p.push(mi===1?'um milhão':ate999(mi)+' milhões');
    if(mil) p.push(mil===1?'mil':ate999(mil)+' mil');
    var s=p.join(' e ');
    if(r) s += (s ? ((r<100 || r%100===0) ? ' e ' : ' ') : '') + ate999(r);
    return s;
  }
  valor = r2(valor);
  var re = Math.floor(valor), ce = Math.round((valor-re)*100);
  var out = '';
  if(re>0) out = inteiro(re) + (re===1?' real':(re%1e6===0?' de reais':' reais'));
  if(ce>0) out += (out?' e ':'') + inteiro(ce) + (ce===1?' centavo':' centavos');
  return out || 'zero real';
}

// ── toast ─────────────────────────────────────────────────────
var _toastT=null;
function toast(msg, tipo){
  var t=$('toast'); if(!t) return;
  t.innerHTML = esc(msg);
  t.className = 'toast on' + (tipo ? ' '+tipo : '');
  clearTimeout(_toastT);
  _toastT = setTimeout(function(){ t.className='toast'; }, tipo==='err' ? 4500 : 2800);
}

// toast com "Desfazer" (substitui confirm() em exclusões — padrão do app HR)
var _undoT=null, _undoFn=null;
function toastDesfazer(msg, fnDesfazer){
  var t=$('toast'); if(!t) return;
  _undoFn = fnDesfazer;
  t.innerHTML = esc(msg) + ' <button class="toast-undo" onclick="_desfazer()">Desfazer</button>';
  t.className = 'toast on';
  clearTimeout(_toastT); clearTimeout(_undoT);
  _undoT = setTimeout(function(){ t.className='toast'; _undoFn=null; }, 5000);
}
function _desfazer(){ var f=_undoFn; _undoFn=null; $('toast').className='toast'; if(f) f(); }

// ── modal genérico ────────────────────────────────────────────
// abrirModal({titulo, html, botoes:[{txt, cls, fn}]}) ; fn retorna false para não fechar
function abrirModal(o){
  var ov=$('modal'); var bx=$('modalBox');
  var bts=(o.botoes||[{txt:'Fechar',cls:'btn-sec'}]).map(function(b,i){
    return '<button class="btn '+(b.cls||'btn-gold')+'" data-mi="'+i+'">'+esc(b.txt)+'</button>';
  }).join('');
  bx.innerHTML = (o.titulo?'<div class="md-tit">'+esc(o.titulo)+'</div>':'')
    + '<div class="md-body">'+(o.html||'')+'</div>'
    + '<div class="md-bts">'+bts+'</div>';
  bx.querySelectorAll('[data-mi]').forEach(function(btn){
    btn.onclick=function(){
      var b=(o.botoes||[])[+btn.getAttribute('data-mi')];
      var r = b && b.fn ? b.fn() : true;
      if(r!==false) fecharModal();
    };
  });
  ov.classList.add('on');
  if(o.wide) bx.classList.add('wide'); else bx.classList.remove('wide');
  setTimeout(function(){ var f=bx.querySelector('input,select,textarea'); if(f&&o.focar!==false) try{f.focus();}catch(e){} },60);
}
function fecharModal(){ $('modal').classList.remove('on'); }

// ── carregar bibliotecas de PDF sob demanda (igual ao app HR) ──
function carregarLibsPDF(){
  if(window.html2canvas && window.jspdf) return Promise.resolve();
  function load(src){ return new Promise(function(ok,err){ var s=document.createElement('script'); s.src=src; s.onload=ok; s.onerror=function(){err(new Error('Sem internet para carregar '+src));}; document.head.appendChild(s); }); }
  toast('Preparando o PDF…');
  return load('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js')
    .then(function(){ return load('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'); });
}

// logo em base64 (usa o ícone do app) — para PDF
var _logoB64=null;
function logoDataURL(){
  if(_logoB64) return Promise.resolve(_logoB64);
  if(CFG && CFG.emp && CFG.emp.logo) { _logoB64=CFG.emp.logo; return Promise.resolve(_logoB64); }
  return new Promise(function(ok){
    var img=new Image();
    img.onload=function(){ try{ var c=document.createElement('canvas'); c.width=img.width; c.height=img.height; c.getContext('2d').drawImage(img,0,0); _logoB64=c.toDataURL('image/png'); }catch(e){ _logoB64=''; } ok(_logoB64); };
    img.onerror=function(){ _logoB64=''; ok(''); };
    img.src='logo.png';
  });
}

// compartilhar arquivo (WhatsApp etc.) ou baixar
function compartilharArquivo(blob, nome, texto, tel){
  var file=null;
  try{ file=new File([blob], nome, {type:blob.type||'application/pdf'}); }catch(e){}
  if(file && navigator.canShare && navigator.canShare({files:[file]})){
    return navigator.share({files:[file], title:nome, text:texto||''}).catch(function(){});
  }
  baixarArquivo(blob, nome);
  if(tel){ setTimeout(function(){ window.open('https://wa.me/'+waNum(tel)+'?text='+encodeURIComponent(texto||''),'_blank'); }, 600); }
  return Promise.resolve();
}
function baixarArquivo(blob, nome){
  var url=URL.createObjectURL(blob); var a=document.createElement('a');
  a.href=url; a.download=nome; document.body.appendChild(a); a.click(); document.body.removeChild(a);
  setTimeout(function(){ URL.revokeObjectURL(url); }, 4000);
}
