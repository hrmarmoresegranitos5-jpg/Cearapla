// ════════════════════════════════════════════════════════════
// CEARÁ PLANEJADOS — cálculos dos itens
// Cada calculadora recebe os dados do formulário e devolve um ITEM:
//   { cat, titulo, descCli, qtd, valor, det:[{nome,valor}], dados }
//   descCli = descrição que vai para o cliente (sem preço interno)
//   det     = memória de cálculo interna (só aparece no app)
// ════════════════════════════════════════════════════════════

var CATS = {
  marc:  { nome:'Marcenaria',  ic:'🪚' },
  vid:   { nome:'Vidraçaria',  ic:'🪟' },
  serr:  { nome:'Serralheria', ic:'🔩' },
  avulso:{ nome:'Item livre',  ic:'✏️' }
};

function _m(cm){ return (Number(cm)||0)/100; }
function _plural(n, s, p){ return n + ' ' + (n===1 ? s : (p || s+'s')); }

// ─────────────────────────────────────────────────────────────
// MARCENARIA — m² de chapa × preço + acessórios
// ─────────────────────────────────────────────────────────────
// Sugestão automática de acessórios a partir de portas/gavetas
function marcAcessAuto(d){
  var A = Number(d.A)||0, portas = +d.portas||0, gav = +d.gavetas||0;
  var porPorta = A>=160 ? 4 : (A>=100 ? 3 : 2);
  return { dobradica: portas*porPorta, corredica: gav, puxador: portas+gav };
}

function calcMarc(d){
  var L=_m(d.L), A=_m(d.A), P=_m(d.P);
  var portas=+d.portas||0, gav=+d.gavetas||0, prat=+d.prat||0, div=+d.divis||0;
  var qtd = Math.max(1, +d.qtd||1);
  var chCx = porId(CFG.chapas, d.chapa) || CFG.chapas[0] || {nome:'Chapa',preco:0};
  var chFr = porId(CFG.chapas, d.chapaFrente) || chCx;
  var fdo  = porId(CFG.fundos, d.fundo) || CFG.fundos[0] || {nome:'Fundo',preco:0};
  var perda = 1 + (Number(CFG.perdaChapa)||0)/100;
  var det = [], total = 0, m2cx = 0, m2fr = 0, m2fd = 0;

  if(Number(d.m2Manual) > 0){
    // modo "eu já sei os m²"
    m2cx = Number(d.m2Manual);
    var vM = m2cx * chCx.preco;
    det.push({ nome: chCx.nome+' — '+n2(m2cx)+' m² (medido) × '+fm(chCx.preco), valor:vM }); total += vM;
  } else {
    if(!L || !A || !P) return null;
    var gw = Math.min(L, 0.60), gh = 0.15, gp = Math.max(P-0.05, 0.2);
    m2cx = 2*A*P + 2*L*P + prat*L*P + div*A*P + gav*(2*gp*gh + 2*gw*gh);
    m2fr = portas>0 ? L*A : gav*gw*0.20;
    m2fd = (fdo.preco>0 || fdo.id!=='nenhum' ? L*A : 0) + gav*gw*gp;
    if(fdo.id==='nenhum') m2fd = 0;
    m2cx *= perda; m2fr *= perda; m2fd *= perda;
    var vCx = m2cx*chCx.preco, vFr = m2fr*chFr.preco, vFd = m2fd*fdo.preco;
    det.push({ nome:'Caixa '+chCx.nome+' — '+n2(m2cx)+' m² × '+fm(chCx.preco), valor:vCx }); total += vCx;
    if(m2fr>0){ det.push({ nome:'Frentes '+chFr.nome+' — '+n2(m2fr)+' m² × '+fm(chFr.preco), valor:vFr }); total += vFr; }
    if(m2fd>0){ det.push({ nome:fdo.nome+' — '+n2(m2fd)+' m² × '+fm(fdo.preco), valor:vFd }); total += vFd; }
  }

  // acessórios
  var ac = d.acess || {}, acTxt = [];
  CFG.acessMarc.forEach(function(a){
    var n = Number(ac[a.id])||0; if(n<=0) return;
    var v = n*a.preco;
    det.push({ nome:a.nome+' × '+n2(n).replace(',00','')+' '+_unLbl(a.un), valor:v }); total += v;
    var nTxt = n2(n).replace(',00','');
    acTxt.push(a.un==='m' ? nTxt+' m de '+a.nome.toLowerCase() : nTxt+' × '+a.nome.toLowerCase().replace(' (par)','')+(a.un==='par'?' (par)':''));
  });

  var mv = porId(CFG.moveis, d.movel) || { nome:'Móvel' };
  var titulo = (d.nome && d.nome.trim()) || mv.nome;
  var partes = [];
  if(!(Number(d.m2Manual)>0) || (d.L&&d.A)) partes.push((d.L||'?')+' × '+(d.A||'?')+(d.P?' × '+d.P:'')+' cm (L × A'+(d.P?' × P':'')+')');
  partes.push(chCx.nome + (chFr!==chCx ? ' com frentes em '+chFr.nome : ''));
  var comp = [];
  if(portas) comp.push(_plural(portas,'porta'));
  if(gav) comp.push(_plural(gav,'gaveta'));
  if(prat) comp.push(_plural(prat,'prateleira'));
  if(div) comp.push(_plural(div,'divisória'));
  if(comp.length) partes.push(comp.join(', '));
  if(acTxt.length) partes.push('Ferragens: ' + acTxt.join(', '));
  if(d.obs) partes.push(d.obs);

  total = r2(total);
  return { cat:'marc', titulo:titulo, descCli:partes.join(' · '), qtd:qtd, unit:total, valor:r2(total*qtd), det:det,
    m2:r2((m2cx+m2fr)*qtd), dados:JSON.parse(JSON.stringify(d)) };
}

// ─────────────────────────────────────────────────────────────
// VIDRAÇARIA — usa o motor do app de vidraçaria da Ceará (cp-vid-motor.js)
// ─────────────────────────────────────────────────────────────
var VID_TIPOS = VID.TIPOS.map(function(t){ var df = VID.DEFAULTS[t.id]||{larg:100,alt:100}; return { id:t.id, nome:t.label, ic:t.icon, L:df.larg, A:df.alt }; });
function vidrosDoTipo(tipo){
  var V = VID.cfg().vidros, ids = VID.VIDROS_POR_TIPO[tipo] || Object.keys(V);
  return ids.filter(function(k){ return V[k]; }).map(function(k){ return { id:k, nome:V[k].nome, preco:V[k].preco, temperado:V[k].temperado }; });
}
// traduz o formulário deste app para os parâmetros do motor antigo
function vidParams(d){
  var t = d.tipo, f = +d.folhas||0, pux = +d.puxador||0;
  return {
    tipo:t, larg:+d.L||0, alt:+d.A||0, vidro:d.vidro, km:0,
    accs:{ puxador:pux>0, fixador:!!+d.fixador, botoes:d.fixacao!=='colado', colado:d.fixacao==='colado', recorte:!!+d.recorte },
    folhasCorrer: t==='correr' ? (f||2) : 2,
    pivFolhas: t==='pivotante' ? (f===2?2:1) : 1,
    janelaFolhas: t==='janela' ? (f===4?4:2) : 2,
    kitPivotante: d.kit||'comum', kitCor: d.kitCor||'branco',
    temFixo: +d.fixoL>0, fixoLarg: +d.fixoL||0, temBandeirola: +d.bandH>0, bandH: +d.bandH||0,
    molaQtd: +d.mola||0, temMola: +d.mola>0, puxadoresQtd: pux||1, puxadoresCorrerQtd: pux||1,
    boxTipo: d.boxTipo||'conv', largB: +d.LB||80,
    fixacaoVidro: d.fixVidro||'pu', qtdSuporteCanto: (d.supCanto===''||d.supCanto==null) ? 4 : +d.supCanto, qtdSuporteCentro: +d.supCentro||0
  };
}
function calcVid(d){
  var p = vidParams(d); if(!p.larg || !p.alt) return null;
  var res = VID.calc(p);
  if(!res) return null;
  if(res.erro) return { erro:res.erro };
  var qtd = Math.max(1,+d.qtd||1);
  var det = res.linhas.filter(function(l){ return !(/^Frete/.test(l.nome)) && (l.valor||0)!==0; }).map(function(l){ return { nome:l.nome, valor:r2(l.valor) }; });
  var V = VID.cfg().vidros[p.vidro] || {nome:''};
  // descrição para o cliente (sem preços)
  var ex = [];
  if(p.tipo==='pivotante'){ ex.push((p.kitPivotante==='jumbo'?'kit jumbo':'kit pivotante')+(p.pivFolhas===2?' (2 folhas)':'')); if(p.accs.puxador) ex.push(_plural(p.puxadoresQtd,'puxador','puxadores')); if(p.molaQtd) ex.push(_plural(p.molaQtd,'mola hidráulica','molas hidráulicas')); if(p.accs.fixador) ex.push('fixador'); if(p.temFixo) ex.push('fixo lateral de '+p.fixoLarg+' cm'); if(p.temBandeirola) ex.push('bandeirola de '+p.bandH+' cm'); }
  if(p.tipo==='correr'){ ex.push(p.folhasCorrer+' folhas', 'kit '+p.kitCor, 'fechadura'); if(p.accs.puxador) ex.push(_plural(p.puxadoresCorrerQtd,'puxador','puxadores')); }
  if(p.tipo==='janela'){ ex.push(p.janelaFolhas+' folhas', 'kit '+p.kitCor); }
  if(p.tipo==='box'){ ex.push({conv:'2 folhas (1 fixa + 1 de correr)','4p':'4 folhas',canto:'box de canto (lado B '+p.largB+' cm)',fixo:'vidro fixo'}[p.boxTipo]||''); if(p.boxTipo!=='fixo') ex.push('kit '+p.kitCor); }
  if(p.tipo==='espelho') ex.push(p.accs.colado?'fixação colada':'botões franceses');
  if(p.tipo==='basculante') ex.push('kit basculante');
  if(p.tipo==='comum' && p.accs.recorte) ex.push('com recorte');
  if(p.tipo==='vidro_fixo') ex.push(p.fixacaoVidro==='suporte' ? 'fixado com suportes' : 'fixado com PU');
  var t = porId(VID_TIPOS, p.tipo) || {nome:'Vidro'};
  var partes = [ d.L+' × '+d.A+' cm', V.nome ];
  if(ex.filter(Boolean).length) partes.push(ex.filter(Boolean).join(', '));
  if(d.obs) partes.push(d.obs);
  var total = r2(det.reduce(function(s,l){ return s+l.valor; },0));
  return { cat:'vid', titulo:(d.nome&&d.nome.trim())||t.nome, descCli:partes.join(' · '), qtd:qtd, unit:total, valor:r2(total*qtd), det:det,
    m2:r2(p.larg*p.alt/10000*qtd), dados:JSON.parse(JSON.stringify(d)) };
}
// desenho técnico (do app de vidraçaria) em imagem SVG
function vidCADDataURL(d){
  try{
    var p = vidParams(d);
    var svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('xmlns','http://www.w3.org/2000/svg'); svg.setAttribute('viewBox','0 0 320 200'); svg.setAttribute('width','320'); svg.setAttribute('height','200');
    VID.renderCAD(svg, { tipo:p.tipo, larg:p.larg, alt:p.alt, folhas:p.folhasCorrer, pivFolhas:p.pivFolhas, kitPivotante:p.kitPivotante,
      temFixo:p.temFixo, fixoLarg:p.fixoLarg, temBandeirola:p.temBandeirola, bandH:p.bandH, temMola:p.temMola, accs:p.accs, janelaFolhas:p.janelaFolhas });
    if(!svg.firstChild) return '';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(svg));
  }catch(e){ return ''; }
}

// ─────────────────────────────────────────────────────────────
// SERRALHERIA — por m², por metro ou por unidade + extras
// ─────────────────────────────────────────────────────────────
function calcSerr(d){
  var s = porId(CFG.serr, d.serv) || CFG.serr[0]; if(!s) return null;
  var qtd = Math.max(1,+d.qtd||1), det = [], total = 0, med = 0, medTxt = '';
  if(s.un==='m2'){ med = _m(d.L)*_m(d.A); if(!med) return null; medTxt = d.L+' × '+d.A+' cm ('+n2(med)+' m²)'; }
  else if(s.un==='m'){ med = parseNum(d.metros); if(!med) return null; medTxt = n2(med)+' m'+(d.A?' × '+d.A+' cm de altura':''); }
  else { med = 1; medTxt = ''; }
  var vb = med*s.preco;
  det.push({ nome:s.nome+(s.un==='un'?'':' — '+n2(med)+' '+_unLbl(s.un)+' × '+fm(s.preco)), valor:vb }); total += vb;

  var ex = d.extras||{}, exTxt = [];
  CFG.serrExtras.forEach(function(e){
    var n = Number(ex[e.id])||0; if(n<=0) return;
    var qtdE = n;
    if(e.un==='m2' && e.id==='pintura'){
      // pintura: usa a área do serviço (m²) ou metros × altura
      qtdE = s.un==='m2' ? med : (s.un==='m' ? med*(_m(d.A)||1) : n);
    }
    var v = qtdE*e.preco;
    det.push({ nome:e.nome+' — '+n2(qtdE)+' '+_unLbl(e.un)+' × '+fm(e.preco), valor:v }); total += v;
    exTxt.push(e.un==='un' && n>1 ? n+' × '+e.nome.toLowerCase() : e.nome.toLowerCase());
  });
  var partes = [];
  if(medTxt) partes.push(medTxt);
  if(d.material) partes.push(d.material);
  if(exTxt.length) partes.push('Inclui '+exTxt.join(', '));
  if(d.obs) partes.push(d.obs);
  total = r2(total);
  return { cat:'serr', titulo:(d.nome&&d.nome.trim())||s.nome, descCli:partes.join(' · '), qtd:qtd, unit:total, valor:r2(total*qtd), det:det,
    dados:JSON.parse(JSON.stringify(d)) };
}

// ─────────────────────────────────────────────────────────────
// ITEM LIVRE — descrição + valor
// ─────────────────────────────────────────────────────────────
function calcAvulso(d){
  var unit = parseNum(d.unit), qtd = Math.max(1, +d.qtd||1);
  if(!d.nome || !unit) return null;
  return { cat:'avulso', titulo:d.nome.trim(), descCli:(d.obs||'').trim(), qtd:qtd, unit:r2(unit), valor:r2(unit*qtd),
    det:[{ nome:'Valor informado', valor:unit }], dados:JSON.parse(JSON.stringify(d)) };
}

// ─────────────────────────────────────────────────────────────
// TOTAIS DO ORÇAMENTO (política de preço: valor cheio parcelável; à vista com desconto)
// ─────────────────────────────────────────────────────────────
function calcFrete(km){
  km = Number(km)||0;
  return km > CFG.com.freteGratisKm ? r2((km-CFG.com.freteGratisKm)*CFG.com.fretePorKm) : 0;
}
function totaisOrc(q){
  var soma = r2((q.itens||[]).reduce(function(s,i){ return s+(+i.valor||0); },0));
  var frete = calcFrete(q.km);
  var total = r2(soma + frete + (Number(q.ajuste)||0));
  if(total < 0) total = 0;
  var desc = Number(q.descVista!=null ? q.descVista : CFG.com.descVista)||0;
  var vista = r2(total*(1-desc/100));
  var np = Math.max(1, +q.maxParc || CFG.com.maxParc);
  return { soma:soma, frete:frete, total:total, descVista:desc, vista:vista, economia:r2(total-vista), maxParc:np, parcela:r2(total/np) };
}
