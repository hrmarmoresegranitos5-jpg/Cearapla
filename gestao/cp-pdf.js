// ════════════════════════════════════════════════════════════
// CEARÁ PLANEJADOS — PDF profissional (mesmo padrão preto/dourado do app HR)
//   html2canvas + jsPDF, montado em blocos para quebrar página sem cortar
// ════════════════════════════════════════════════════════════

var PDF_W = 700;           // largura do HTML em px
var GOLD = '#C9A84C', DARK = '#0f0c00', CREAM = '#fdfaf3', LINE = '#e8dfc4';

function _sh(t){
  return '<div style="display:flex;align-items:center;gap:10px;margin:0 0 12px;"><span style="font-size:10px;letter-spacing:3px;text-transform:uppercase;color:'+GOLD+';font-weight:900;">'+t+'</span><div style="flex:1;height:1px;background:linear-gradient(90deg,rgba(201,168,76,0.45),transparent);"></div></div>';
}
function _pad(inner){ return '<div style="padding:0 38px;">'+inner+'</div>'; }

function _pdfCabecalho(logo, tituloDoc, numero, dataISO, extraBadge){
  var e = CFG.emp;
  return ''
    + '<div style="height:6px;background:linear-gradient(90deg,#5a3a06 0%,#C9A84C 35%,#E8C96A 50%,#C9A84C 65%,#5a3a06 100%);"></div>'
    + '<div style="background:'+DARK+';padding:24px 38px 20px;display:flex;justify-content:space-between;align-items:center;gap:20px;">'
      + '<div style="display:flex;align-items:center;gap:16px;">'
        + (logo?'<img src="'+logo+'" style="width:74px;height:74px;object-fit:contain;">':'')
        + '<div style="display:flex;flex-direction:column;gap:6px;">'
          + '<div style="font-size:26px;font-weight:900;color:'+GOLD+';letter-spacing:-0.5px;line-height:1;">'+esc(e.nome)+'</div>'
          + '<div style="font-size:8.5px;letter-spacing:3.2px;text-transform:uppercase;color:rgba(201,168,76,0.55);">'+esc(e.tagline)+'</div>'
          + '<div style="font-size:10px;color:rgba(255,255,255,0.28);font-style:italic;">Projetos sob medida com acabamento profissional</div>'
        + '</div>'
      + '</div>'
      + '<div style="text-align:right;display:flex;flex-direction:column;gap:3px;">'
        + '<div style="font-size:10.5px;color:rgba(201,168,76,0.9);font-weight:700;">'+esc(e.end)+'</div>'
        + '<div style="font-size:10px;color:rgba(255,255,255,0.45);">'+esc(e.cidade)+'</div>'
        + '<div style="font-size:12px;color:rgba(201,168,76,0.95);font-weight:800;margin-top:3px;">'+esc(e.tel)+'</div>'
        + (e.ig?'<div style="font-size:10px;color:rgba(255,255,255,0.45);">'+esc(e.ig)+'</div>':'')
        + (e.cnpj?'<div style="font-size:8.5px;color:rgba(255,255,255,0.25);margin-top:3px;">CNPJ: '+esc(e.cnpj)+'</div>':'')
      + '</div>'
    + '</div>'
    + '<div style="background:#f7f2e8;border-bottom:3px solid '+GOLD+';padding:11px 38px;display:flex;justify-content:space-between;align-items:center;">'
      + '<div style="display:flex;align-items:center;gap:12px;">'
        + '<div style="background:'+DARK+';color:'+GOLD+';font-size:8.5px;font-weight:900;padding:6px 16px;border-radius:30px;letter-spacing:3px;text-transform:uppercase;border:1px solid rgba(201,168,76,0.5);">'+tituloDoc+'</div>'
        + '<div style="background:'+GOLD+';color:#000;font-size:10px;font-weight:900;padding:4px 10px;border-radius:5px;letter-spacing:1px;">'+numero+'</div>'
        + (extraBadge||'')
      + '</div>'
      + '<div style="font-size:11px;color:#7a6a40;font-weight:700;">'+isoExtenso(dataISO)+'</div>'
    + '</div>';
}

function _pdfRodape(){
  var e = CFG.emp;
  return '<div style="background:'+DARK+';padding:16px 38px;display:flex;justify-content:space-between;align-items:center;gap:16px;">'
    + '<div><div style="font-size:14px;font-weight:900;color:'+GOLD+';">'+esc(e.nome)+'</div><div style="font-size:9px;letter-spacing:2px;text-transform:uppercase;color:rgba(201,168,76,0.5);margin-top:3px;">'+esc(e.tagline)+'</div></div>'
    + '<div style="text-align:right;font-size:10.5px;color:rgba(255,255,255,0.6);line-height:1.5;">'+esc(e.tel)+(e.ig?' · '+esc(e.ig):'')+'<br>'+esc(e.end)+' — '+esc(e.cidade)+'</div>'
    + '</div><div style="height:4px;background:linear-gradient(90deg,#5a3a06,#C9A84C,#E8C96A,#C9A84C,#5a3a06);"></div>';
}

// ── blocos do orçamento ───────────────────────────────────────
function _blocosOrcamento(q, logo){
  var t = totaisOrc(q), B = [], validade = somaDias(q.data, q.validadeDias||15);
  var mostrarItem = q.mostrarValorItem!==false, mostrarVista = q.mostrarVista!==false && t.descVista>0;

  B.push(_pdfCabecalho(logo, '✦ Orçamento ✦', DB.numQ(q.num), q.data,
    '<div style="font-size:9.5px;color:#7a6a40;font-weight:700;">Válido até '+isoBR(validade)+'</div>'));

  // cliente
  B.push('<div style="padding:22px 38px 6px;">'+_sh('Cliente')
    + '<div style="display:flex;gap:0;border:1px solid '+LINE+';border-radius:12px;overflow:hidden;background:'+CREAM+';">'
      + '<div style="flex:2;padding:14px 18px;border-right:1px solid '+LINE+';"><div style="font-size:9px;letter-spacing:2.5px;text-transform:uppercase;color:#c0a860;font-weight:900;margin-bottom:4px;">Nome</div><div style="font-size:17px;font-weight:800;color:#2a1a00;">'+esc(q.cli)+'</div>'
        + (q.end?'<div style="font-size:11.5px;color:#777;margin-top:4px;">📍 '+esc(q.end)+'</div>':'')+'</div>'
      + '<div style="flex:1;padding:14px 18px;"><div style="font-size:9px;letter-spacing:2.5px;text-transform:uppercase;color:#c0a860;font-weight:900;margin-bottom:4px;">Contato</div><div style="font-size:14px;font-weight:700;color:#2a1a00;">'+esc(foneBR(q.tel)||'—')+'</div></div>'
    + '</div></div>');

  // itens — cabeçalho da tabela + 1 bloco por item (para quebrar página certinho)
  B.push('<div style="padding:16px 38px 0;">'+_sh('Itens do projeto')
    + '<div style="background:'+DARK+';border-radius:10px 10px 0 0;padding:10px 16px;display:flex;align-items:center;">'
      + '<div style="width:34px;font-size:9px;color:rgba(201,168,76,0.7);font-weight:900;letter-spacing:1px;">Nº</div>'
      + '<div style="flex:1;font-size:9px;color:rgba(201,168,76,0.85);font-weight:900;letter-spacing:2px;text-transform:uppercase;">Descrição</div>'
      + '<div style="width:40px;text-align:center;font-size:9px;color:rgba(201,168,76,0.7);font-weight:900;letter-spacing:1px;">QTD</div>'
      + (mostrarItem?'<div style="width:100px;text-align:right;font-size:9px;color:rgba(201,168,76,0.7);font-weight:900;letter-spacing:1px;">VALOR</div>':'')
    + '</div></div>');
  var catAnt = null;
  q.itens.forEach(function(it, i){
    var cat = CATS[it.cat] || CATS.avulso, sep = '';
    if(it.cat!==catAnt && it.cat!=='avulso'){
      sep = '<div style="background:#f7f2e8;padding:7px 16px;border-left:1px solid '+LINE+';border-right:1px solid '+LINE+';border-bottom:1px solid '+LINE+';font-size:9.5px;letter-spacing:2.5px;text-transform:uppercase;color:#8a6a1c;font-weight:900;">'+cat.ic+' '+cat.nome+'</div>';
    }
    catAnt = it.cat;
    var ult = i===q.itens.length-1;
    B.push('<div style="padding:0 38px;">'+sep
      + '<div style="display:flex;align-items:flex-start;padding:12px 16px;background:'+(i%2?'#fffdf8':'#fff')+';border:1px solid '+LINE+';border-top:none;'+(ult?'border-radius:0 0 10px 10px;':'')+'">'
        + '<div style="width:34px;"><div style="width:24px;height:24px;border-radius:7px;background:'+DARK+';color:'+GOLD+';font-size:11px;font-weight:900;display:flex;align-items:center;justify-content:center;">'+(i+1)+'</div></div>'
        + '<div style="flex:1;padding-right:10px;"><div style="font-size:14px;font-weight:800;color:#2a1a00;line-height:1.3;">'+esc(it.titulo)+'</div>'
          + (it.descCli?'<div style="font-size:11.5px;color:#666;line-height:1.5;margin-top:3px;">'+esc(it.descCli)+'</div>':'')
          +'</div>'
        + (q.mostrarDesenho!==false && typeof CAD!=='undefined' && CAD.url(it) ? '<div style="width:186px;padding-right:8px;"><img src="'+CAD.url(it)+'" style="display:block;width:178px;height:124px;border-radius:6px;"></div>' : '')
        + '<div style="width:40px;text-align:center;font-size:13px;font-weight:700;color:#444;padding-top:2px;">'+it.qtd+'</div>'
        + (mostrarItem?'<div style="width:100px;text-align:right;font-size:14px;font-weight:800;color:#2a1a00;padding-top:1px;">'+fm(it.valor)+'</div>':'')
      + '</div></div>');
  });
  if(t.frete>0 || q.ajuste){
    B.push('<div style="padding:8px 38px 0;">'
      + (t.frete>0?'<div style="display:flex;justify-content:space-between;font-size:12px;color:#555;padding:4px 16px;"><span>Frete ('+n2(q.km).replace(',00','')+' km)</span><b>'+fm(t.frete)+'</b></div>':'')
      + (q.ajuste?'<div style="display:flex;justify-content:space-between;font-size:12px;color:#555;padding:4px 16px;"><span>'+(q.ajuste<0?'Desconto especial':'Acréscimo')+'</span><b>'+fm(q.ajuste)+'</b></div>':'')
      + '</div>');
  }

  // investimento
  var cardProj = '<div style="flex:1.25;border:2px solid '+GOLD+';border-radius:12px;overflow:hidden;box-shadow:0 4px 18px rgba(201,168,76,0.15);">'
    + '<div style="background:'+DARK+';padding:12px 18px;"><div style="font-size:18px;font-weight:900;color:'+GOLD+';">Valor do projeto</div><div style="font-size:11.5px;color:rgba(255,255,255,0.7);margin-top:2px;">Pode ser parcelado no cartão</div></div>'
    + '<div style="padding:18px;background:linear-gradient(180deg,#fffdf7,#fbf4e2);text-align:center;">'
      + '<div style="font-size:32px;font-weight:900;color:#2a1a00;letter-spacing:-0.5px;">'+fm(t.total)+'</div>'
      + '<div style="margin-top:8px;display:inline-block;background:'+DARK+';color:'+GOLD+';font-size:13px;font-weight:800;padding:7px 14px;border-radius:30px;">em até '+t.maxParc+'× de '+fm(t.parcela)+' sem juros</div>'
    + '</div></div>';
  var cardVista = !mostrarVista ? '' : '<div style="flex:1;border:2px solid #2f7a3a;border-radius:12px;overflow:hidden;position:relative;">'
    + '<div style="background:#0a1a0a;padding:12px 18px;display:flex;justify-content:space-between;align-items:center;"><div style="font-size:18px;font-weight:900;color:#7fd88e;">À vista</div>'
      + '<div style="background:#f5c518;color:#000;font-size:11px;font-weight:900;padding:4px 10px;border-radius:6px;letter-spacing:1px;">DESCONTO '+numCampo(t.descVista)+'%</div></div>'
    + '<div style="padding:18px;background:linear-gradient(180deg,#f7fff8,#e9f7ec);text-align:center;">'
      + '<div style="font-size:28px;font-weight:900;color:#14401c;">'+fm(t.vista)+'</div>'
      + '<div style="font-size:11.5px;color:#2f7a3a;font-weight:700;margin-top:6px;">Pix ou dinheiro · você economiza '+fm(t.economia)+'</div>'
    + '</div></div>';
  var entrada = Number(q.entradaPct)||0;
  B.push('<div style="padding:22px 38px 4px;">'+_sh('Investimento')
    + '<div style="display:flex;gap:14px;align-items:stretch;">'+cardProj+cardVista+'</div>'
    + '<div style="margin-top:12px;background:'+CREAM+';border:1px solid '+LINE+';border-radius:10px;padding:11px 16px;font-size:12px;color:#5a4a20;line-height:1.55;">'
      + '<b>Como pagar:</b> '
      + (entrada>0 && entrada<100 ? 'entrada de '+numCampo(entrada)+'% na aprovação do projeto e o restante na entrega e instalação' : 'na aprovação do projeto')
      + '; ou no cartão de crédito em até '+t.maxParc+'× sem juros.'
      + (mostrarVista?' O valor à vista é um <b>desconto</b> sobre o valor do projeto.':'')
    + '</div></div>');

  // etapas
  var etapas = [
    ['📐','1. Medição final','Visita técnica para conferir as medidas no local antes da produção.'],
    ['🖥️','2. Projeto e aprovação','Conferimos com você cada detalhe: cores, ferragens e medidas.'],
    ['🪚','3. Produção','Peças cortadas e montadas na nossa oficina com material de qualidade.'],
    ['🚚','4. Entrega e instalação','Nossa equipe entrega, instala e deixa tudo limpo e funcionando.']
  ];
  B.push('<div style="padding:18px 38px 4px;">'+_sh('Como trabalhamos')
    + '<div style="background:'+CREAM+';border:1px solid '+LINE+';border-radius:10px;padding:8px 18px;display:flex;flex-wrap:wrap;">'
    + etapas.map(function(s){ return '<div style="width:50%;box-sizing:border-box;display:flex;gap:10px;align-items:flex-start;padding:10px 10px 10px 0;"><div style="width:30px;height:30px;min-width:30px;background:'+DARK+';border:1px solid rgba(201,168,76,0.35);border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:14px;">'+s[0]+'</div><div><div style="font-size:13px;font-weight:800;color:#3a2000;margin-bottom:2px;">'+s[1]+'</div><div style="font-size:11.5px;color:#777;line-height:1.45;">'+s[2]+'</div></div></div>'; }).join('')
    + '</div></div>');

  // prazo, validade, garantia, observações
  function box(lbl, val){ return '<div style="flex:1;background:'+DARK+';border-radius:10px;padding:12px 14px;text-align:center;"><div style="font-size:8.5px;letter-spacing:2px;text-transform:uppercase;color:rgba(201,168,76,0.6);font-weight:900;margin-bottom:4px;">'+lbl+'</div><div style="font-size:14px;font-weight:900;color:#fff;">'+val+'</div></div>'; }
  B.push('<div style="padding:18px 38px 4px;">'+_sh('Condições')
    + '<div style="display:flex;gap:10px;margin-bottom:12px;">'
      + box('Prazo de entrega', (q.prazoDias||0)+' dias úteis')
      + box('Validade', 'até '+isoBR(validade))
      + box('Garantia', 'inclusa')
    + '</div>'
    + (q.garantia?'<div style="font-size:11.5px;color:#555;line-height:1.55;margin-bottom:8px;"><b style="color:#3a2000;">Garantia:</b> '+esc(q.garantia)+'</div>':'')
    + '<div style="font-size:11.5px;color:#555;line-height:1.55;"><b style="color:#3a2000;">Prazo:</b> contado a partir da aprovação do projeto, do pagamento da entrada e da medição final.</div>'
    + (q.obs?'<div style="margin-top:10px;background:#fffaf0;border-left:4px solid '+GOLD+';border-radius:0 8px 8px 0;padding:10px 14px;font-size:11.5px;color:#5a4a20;line-height:1.55;white-space:pre-wrap;"><b>Observações:</b> '+esc(q.obs)+'</div>':'')
    + '</div>');

  // assinaturas
  B.push('<div style="padding:30px 38px 26px;display:flex;gap:40px;">'
    + '<div style="flex:1;text-align:center;"><div style="border-top:1px solid #999;padding-top:6px;font-size:11px;color:#555;">'+esc(q.cli)+'<br><span style="font-size:9.5px;color:#999;">Cliente — de acordo</span></div></div>'
    + '<div style="flex:1;text-align:center;"><div style="border-top:1px solid #999;padding-top:6px;font-size:11px;color:#555;">'+esc(CFG.emp.nome)+'<br><span style="font-size:9.5px;color:#999;">Responsável</span></div></div>'
    + '</div>');
  B.push(_pdfRodape());
  return B;
}

// ── blocos do recibo ──────────────────────────────────────────
function _blocosRecibo(p, q, logo){
  var B = [];
  var valorServ = q ? DB.valorCombinado(q) : 0;
  var pagosAte = q ? r2(DB.pagosDe(q.id).filter(function(x){ return (x.data<p.data) || (x.data===p.data && x.criadoEm<p.criadoEm); }).reduce(function(s,x){return s+(+x.valor||0);},0)) : 0;
  var saldo = q ? r2(valorServ - pagosAte - p.valor) : 0;
  B.push(_pdfCabecalho(logo, '✦ Recibo ✦', DB.numR(p.rec), p.data));
  B.push('<div style="padding:26px 38px 6px;">'
    + '<div style="font-size:15px;color:#333;line-height:1.75;">Recebemos de <b style="color:#2a1a00;">'+esc(p.cli)+'</b> a quantia de '
    + '<b style="color:#2a1a00;">'+fm(p.valor)+'</b> (<i>'+esc(extenso(p.valor))+'</i>)'
    + (q?', referente a '+(p.tipo==='quitacao'?'<b>quitação</b>':p.tipo==='entrada'?'<b>entrada</b>':'<b>pagamento parcial</b>')+' do serviço do orçamento <b>'+DB.numQ(q.num)+'</b>'+(q.itens&&q.itens.length?' ('+esc(q.itens.map(function(i){return i.titulo;}).slice(0,4).join(', '))+(q.itens.length>4?'…':'')+')':''):'')
    + (p.obs?' — '+esc(p.obs):'')+'.</div>'
    + '<div style="margin-top:14px;display:flex;gap:10px;">'
      + '<div style="flex:1;background:'+CREAM+';border:1px solid '+LINE+';border-radius:10px;padding:12px 16px;"><div style="font-size:9px;letter-spacing:2px;text-transform:uppercase;color:#c0a860;font-weight:900;">Forma de pagamento</div><div style="font-size:15px;font-weight:800;color:#2a1a00;margin-top:4px;">'+esc(p.forma||'—')+'</div></div>'
      + '<div style="flex:1;background:'+CREAM+';border:1px solid '+LINE+';border-radius:10px;padding:12px 16px;"><div style="font-size:9px;letter-spacing:2px;text-transform:uppercase;color:#c0a860;font-weight:900;">Data</div><div style="font-size:15px;font-weight:800;color:#2a1a00;margin-top:4px;">'+isoBR(p.data)+'</div></div>'
    + '</div></div>');
  if(q){
    function lin(l, v, forte, cor){ return '<div style="display:flex;justify-content:space-between;padding:9px 16px;border-bottom:1px solid '+LINE+';font-size:'+(forte?'16px':'13px')+';'+(forte?'font-weight:900;':'')+'color:'+(cor||'#333')+';"><span>'+l+'</span><b>'+v+'</b></div>'; }
    B.push('<div style="padding:18px 38px 6px;">'+_sh('Resumo do serviço')
      + '<div style="border:2px solid '+GOLD+';border-radius:12px;overflow:hidden;">'
        + lin('Valor do serviço', fm(valorServ))
        + lin('Já pago antes', fm(pagosAte))
        + lin('Este pagamento', fm(p.valor), false, '#14401c')
        + '<div style="background:'+(saldo>0.009?DARK:'#0a1a0a')+';display:flex;justify-content:space-between;padding:13px 16px;"><span style="color:'+(saldo>0.009?GOLD:'#7fd88e')+';font-weight:900;font-size:15px;">'+(saldo>0.009?'Falta pagar':'Serviço quitado')+'</span><b style="color:#fff;font-size:18px;">'+fm(Math.max(saldo,0))+'</b></div>'
      + '</div>'
      + (saldo>0.009&&CFG.emp.pix?'<div style="margin-top:10px;font-size:11.5px;color:#5a4a20;">Chave Pix para os próximos pagamentos: <b>'+esc(CFG.emp.pix)+'</b></div>':'')
      + '</div>');
  }
  B.push('<div style="padding:36px 38px 26px;display:flex;justify-content:center;"><div style="width:60%;text-align:center;border-top:1px solid #999;padding-top:6px;font-size:11px;color:#555;">'+esc(CFG.emp.nome)+(CFG.emp.cnpj?' — CNPJ '+esc(CFG.emp.cnpj):'')+'<br><span style="font-size:9.5px;color:#999;">'+esc(CFG.emp.cidade)+', '+isoExtenso(p.data)+'</span></div></div>');
  B.push(_pdfRodape());
  return B;
}

// ── motor: blocos → PDF A4 ────────────────────────────────────
function _blocosParaPDF(blocos){
  var host = document.createElement('div');
  host.style.cssText = 'position:fixed;left:-10000px;top:0;width:'+PDF_W+'px;background:#fff;z-index:-1;';
  host.innerHTML = blocos.map(function(b){ return '<div class="pdfblk" style="width:'+PDF_W+'px;background:#fff;font-family:Arial,Helvetica,sans-serif;color:#1a1a1a;">'+b+'</div>'; }).join('');
  document.body.appendChild(host);
  var els = Array.prototype.slice.call(host.querySelectorAll('.pdfblk'));
  var jsPDF = window.jspdf.jsPDF;
  var pdf = new jsPDF({ orientation:'portrait', unit:'pt', format:'a4' });
  var pw = pdf.internal.pageSize.getWidth(), ph = pdf.internal.pageSize.getHeight();
  var k = pw / PDF_W, y = 0, margemNova = 18, rodapeAlt = 0;
  var imgs = [];
  return els.reduce(function(prom, el){
    return prom.then(function(){
      return html2canvas(el, { scale:2, useCORS:true, backgroundColor:'#ffffff', logging:false, width:PDF_W, windowWidth:PDF_W })
        .then(function(cv){ imgs.push({ url:cv.toDataURL('image/jpeg', 0.92), h:cv.height/2*k }); });
    });
  }, Promise.resolve()).then(function(){
    document.body.removeChild(host);
    var pag = 1;
    imgs.forEach(function(im, i){
      var ultimo = i===imgs.length-1;
      if(y + im.h > ph - (ultimo?0:6) && y > margemNova + 1){
        pdf.addPage(); pag++; y = margemNova;
      }
      // último bloco (rodapé) cola no fim da página
      if(ultimo && y + im.h <= ph) y = ph - im.h;
      pdf.addImage(im.url, 'JPEG', 0, y, pw, im.h);
      y += im.h;
    });
    // numeração das páginas
    if(pag > 1){
      for(var p=2; p<=pag; p++){ pdf.setPage(p); pdf.setFontSize(8); pdf.setTextColor(150); pdf.text('Página '+p+' de '+pag, pw-60, 12); }
    }
    return pdf.output('blob');
  }).catch(function(e){ try{ document.body.removeChild(host); }catch(x){} throw e; });
}

function gerarPDFOrcamento(q){
  carregarLibsPDF().then(logoDataURL).then(function(logo){
    return _blocosParaPDF(_blocosOrcamento(q, logo));
  }).then(function(blob){
    var nome = 'Orcamento_'+DB.numQ(q.num)+'_'+slug(q.cli)+'.pdf';
    var txt = 'Olá, '+String(q.cli).split(' ')[0]+'! Segue o orçamento '+DB.numQ(q.num)+' da '+CFG.emp.nome+'. Qualquer dúvida estou à disposição.';
    _mostrarPDFPronto(blob, nome, txt, q.tel, 'Orçamento '+DB.numQ(q.num));
    q.pdfEm = new Date().toISOString(); DB.sv();
    if(typeof ORC!=='undefined' && ORC && ORC.id===q.id){ ORC.pdfEm = q.pdfEm; _rascSalvar(); if(_pag==='orc') renderOrc(); }
  }).catch(function(e){ console.error(e); toast('Não foi possível gerar o PDF: '+(e&&e.message||e),'err'); });
}

function gerarPDFRecibo(pId){
  var p = DB.p.find(function(x){ return x.id===pId; }); if(!p) return;
  if(!p.rec){ p.rec = DB.seq('r'); DB.sv(); }
  var q = p.qId ? DB.getQ(p.qId) : null;
  carregarLibsPDF().then(logoDataURL).then(function(logo){
    return _blocosParaPDF(_blocosRecibo(p, q, logo));
  }).then(function(blob){
    var nome = 'Recibo_'+DB.numR(p.rec)+'_'+slug(p.cli)+'.pdf';
    var tel = q ? q.tel : ((DB.getC(p.cliId)||{}).tel||'');
    var txt = 'Olá, '+String(p.cli).split(' ')[0]+'! Segue o recibo do seu pagamento de '+fm(p.valor)+'. Obrigado!';
    _mostrarPDFPronto(blob, nome, txt, tel, 'Recibo '+DB.numR(p.rec));
  }).catch(function(e){ console.error(e); toast('Não foi possível gerar o recibo: '+(e&&e.message||e),'err'); });
}

var _ultimoPDF = null;
function _mostrarPDFPronto(blob, nome, txt, tel, titulo){
  _ultimoPDF = { blob:blob, nome:nome, txt:txt, tel:tel };
  var url = URL.createObjectURL(blob);
  abrirModal({ titulo:'✅ '+titulo+' pronto',
    html:'<p class="muted">O PDF foi gerado. Escolha o que fazer:</p>'
      + '<button class="btn btn-gold w100 big" onclick="_pdfEnviar()">💬 Enviar pelo WhatsApp</button>'
      + '<div class="g2 mt8"><button class="btn btn-sec" onclick="window.open(\''+url+'\',\'_blank\')">👁️ Ver PDF</button>'
      + '<button class="btn btn-sec" onclick="baixarArquivo(_ultimoPDF.blob,_ultimoPDF.nome)">⬇️ Baixar</button></div>',
    botoes:[{txt:'Fechar',cls:'btn-ghost'}] });
}
function _pdfEnviar(){ var u=_ultimoPDF; if(!u) return; compartilharArquivo(u.blob, u.nome, u.txt, u.tel); }
