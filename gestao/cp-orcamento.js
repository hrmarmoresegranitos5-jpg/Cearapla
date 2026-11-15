// ════════════════════════════════════════════════════════════
// CEARÁ PLANEJADOS — tela de orçamento
// ════════════════════════════════════════════════════════════

var RASC_KEY = 'cp2_rascunho';
var ORC = null;       // orçamento em edição

function novoOrcVazio(){
  return {
    id:null, num:null, data:hojeISO(), cliId:null, cli:'', tel:'', end:'',
    itens:[], km:0, ajuste:0,
    descVista:CFG.com.descVista, maxParc:CFG.com.maxParc, entradaPct:CFG.com.entradaPct,
    validadeDias:CFG.com.validadeDias, prazoDias:CFG.com.prazoDias,
    mostrarVista:CFG.com.mostrarVista, mostrarValorItem:CFG.com.mostrarValorItem,
    garantia:CFG.com.garantia, obs:CFG.com.obsPadrao, status:'orcamento'
  };
}
function _rascSalvar(){ try{ localStorage.setItem(RASC_KEY, JSON.stringify(ORC)); }catch(e){} }
function _rascCarregar(){
  if(ORC) return;
  try{ ORC = JSON.parse(localStorage.getItem(RASC_KEY)||'null'); }catch(e){ ORC = null; }
  if(!ORC) ORC = novoOrcVazio();
}

function novoOrcamento(){
  ORC = novoOrcVazio(); _rascSalvar(); irPara('orc');
}
function editarOrcamento(id){
  var q = DB.getQ(id); if(!q) return;
  ORC = JSON.parse(JSON.stringify(q)); _rascSalvar(); irPara('orc');
}
function duplicarOrcamento(id){
  var q = DB.getQ(id); if(!q) return;
  ORC = JSON.parse(JSON.stringify(q));
  ORC.id = null; ORC.num = null; ORC.data = hojeISO(); ORC.status = 'orcamento';
  delete ORC.valorFechado; delete ORC.formaFechada; delete ORC.statusHist; delete ORC.origem;
  ORC.cliId = null; ORC.cli = ''; ORC.tel = ''; ORC.end = '';
  ORC.itens.forEach(function(i){ i.id = uid(); });
  _rascSalvar(); irPara('orc'); toast('Cópia criada — escolha o cliente');
}

// ── render principal ──────────────────────────────────────────
function _stepH(n, tit, sub, ok){
  return '<div class="step-h"><span class="step-n'+(ok?' ok':'')+'">'+(ok?'✓':n)+'</span><div><b>'+tit+'</b><small>'+sub+'</small></div></div>';
}
function _miniCAD(it){
  var s = (typeof CAD!=='undefined') ? CAD.svg(it) : null;
  var c = CATS[it.cat]||CATS.avulso;
  return s ? '<div class="thumb" onclick="_itemVerCAD(\''+it.id+'\')">'+s+'</div>' : '<div class="thumb ic">'+c.ic+'</div>';
}
function _itemVerCAD(id){
  var it = (ORC&&ORC.itens||[]).find(function(x){ return x.id===id; }) || null;
  if(!it){ DB.q.some(function(q){ it = (q.itens||[]).find(function(x){ return x.id===id; }); return !!it; }); }
  if(!it) return;
  abrirModal({ titulo:'📐 '+it.titulo, wide:true, html:'<div class="cad-big">'+CAD.svg(it)+'</div><div class="pv-desc mt8">'+esc(it.descCli)+'</div>' });
}

function renderOrc(){
  _rascCarregar();
  var w = $('pgOrc'), q = ORC, t = totaisOrc(q);
  var editando = !!q.id, okCli = !!String(q.cli||'').trim(), okIt = q.itens.length>0;
  var h = '<div class="pg-hdr row sb"><div><div class="pg-tit">'+(editando?'Editar '+DB.numQ(q.num):'Novo orçamento')+'</div>'
    + '<div class="pg-sub">'+(editando?'Ao salvar, o mesmo número é mantido':'Siga as etapas de cima para baixo')+'</div></div>'
    + '<button class="btn btn-ghost sm" onclick="_orcLimpar()">🗒️ Limpar</button></div>';

  // trilha de etapas
  var et = [['s1','Cliente',okCli],['s2','Itens',okIt],['s3','Pagamento',okCli&&okIt],['s4','Enviar',!!q.pdfEm]];
  h += '<div class="trilha">'+et.map(function(e,i){ return '<button onclick="document.getElementById(\''+e[0]+'\').scrollIntoView({behavior:\'smooth\',block:\'start\'})" class="'+(e[2]?'ok':'')+'"><i>'+(e[2]?'✓':(i+1))+'</i>'+e[1]+'</button>'; }).join('<span></span>')+'</div>';

  // 1. cliente
  h += '<div class="card" id="s1">' + _stepH(1,'Cliente','Quem é e onde fica a obra', okCli)
    + '<div class="lbl">Nome</div><input class="inp big" id="oCli" list="dlCli" value="'+esc(q.cli)+'" placeholder="Nome do cliente" oninput="_orcCampo(\'cli\',this.value)" onchange="_orcAutoCli(this.value)">'
    + '<datalist id="dlCli">'+DB.c.map(function(c){ return '<option value="'+esc(c.nome)+'">'+esc(foneBR(c.tel))+'</option>'; }).join('')+'</datalist>'
    + '<div class="g2"><div><div class="lbl">Telefone / WhatsApp</div><input class="inp" id="oTel" inputmode="tel" value="'+esc(q.tel)+'" placeholder="(74) 9...." oninput="_orcCampo(\'tel\',this.value)"></div>'
    + '<div><div class="lbl">Data</div><input class="inp" type="date" value="'+esc(q.data)+'" onchange="_orcCampo(\'data\',this.value)"></div></div>'
    + '<div class="lbl">Endereço da obra</div><input class="inp" id="oEnd" value="'+esc(q.end)+'" placeholder="Rua, bairro, cidade" oninput="_orcCampo(\'end\',this.value)">'
    + '</div>';

  // 2. itens
  h += '<div class="card" id="s2">' + _stepH(2,'Itens','O que vai ser feito — '+q.itens.length+' item'+(q.itens.length===1?'':'s'), okIt);
  if(!okIt) h += '<div class="vazio">Toque num dos botões abaixo para adicionar o primeiro item.</div>';
  q.itens.forEach(function(it,i){
    h += '<div class="item">'
      + '<div class="item-top">'+_miniCAD(it)+'<div class="item-tx"><b>'+(it.qtd>1?it.qtd+' × ':'')+esc(it.titulo)+'</b>'
      + '<small>'+esc(it.descCli)+'</small><div class="item-v">'+fm(it.valor)+'</div></div></div>'
      + '<div class="item-bts"><button onclick="abrirItem(\''+it.cat+'\','+i+')">✏️ Alterar</button><button onclick="_itemDup('+i+')">⧉ Repetir</button>'
      + '<button onclick="_itemDet('+i+')">🔎 Cálculo</button><button class="red" onclick="_itemDel('+i+')">🗑️</button></div>'
      + '</div>';
  });
  if(q.itens.length>1){
    var porCat = {}; q.itens.forEach(function(it){ porCat[it.cat] = r2((porCat[it.cat]||0)+it.valor); });
    h += '<div class="cat-sum">'+Object.keys(porCat).map(function(k){ return '<span>'+(CATS[k]||CATS.avulso).ic+' '+(CATS[k]||CATS.avulso).nome+' <b>'+fm(porCat[k])+'</b></span>'; }).join('')+'</div>';
  }
  h += '<div class="add-grid">'
    + Object.keys(CATS).map(function(k){ return '<button class="add-btn" onclick="abrirItem(\''+k+'\')"><span>'+CATS[k].ic+'</span>'+CATS[k].nome+'</button>'; }).join('')
    + '</div></div>';

  // 3. pagamento e prazo
  h += '<div class="card" id="s3">' + _stepH(3,'Pagamento e prazo','Como o cliente pode pagar', okCli&&okIt)
    + '<div class="g3"><div><div class="lbl">Desconto à vista</div><div class="suf"><input class="inp" inputmode="decimal" value="'+numCampo(q.descVista)+'" onchange="_orcNum(\'descVista\',this.value)"><i>%</i></div></div>'
    + '<div><div class="lbl">Cartão até</div><div class="suf"><input class="inp" inputmode="numeric" value="'+numCampo(q.maxParc)+'" onchange="_orcNum(\'maxParc\',this.value)"><i>×</i></div></div>'
    + '<div><div class="lbl">Entrada</div><div class="suf"><input class="inp" inputmode="decimal" value="'+numCampo(q.entradaPct)+'" onchange="_orcNum(\'entradaPct\',this.value)"><i>%</i></div></div></div>'
    + '<div class="g2"><div><div class="lbl">Prazo de entrega</div><div class="suf"><input class="inp" inputmode="numeric" value="'+numCampo(q.prazoDias)+'" onchange="_orcNum(\'prazoDias\',this.value)"><i>dias úteis</i></div></div>'
    + '<div><div class="lbl">Validade</div><div class="suf"><input class="inp" inputmode="numeric" value="'+numCampo(q.validadeDias)+'" onchange="_orcNum(\'validadeDias\',this.value)"><i>dias</i></div></div></div>'
    + '<details class="mais"'+((q.km||q.ajuste)?' open':'')+'><summary>Mais opções (frete, desconto especial, observações)</summary>'
    + '<div class="g2"><div><div class="lbl">Distância da obra</div><div class="suf"><input class="inp" inputmode="decimal" value="'+numCampo(q.km)+'" placeholder="0" onchange="_orcNum(\'km\',this.value)"><i>km</i></div></div>'
    + '<div><div class="lbl">Ajuste no valor (− desconto)</div><div class="suf pre"><i>R$</i><input class="inp" inputmode="decimal" value="'+numCampo(q.ajuste)+'" placeholder="0" onchange="_orcNum(\'ajuste\',this.value)"></div></div></div>'
    + '<label class="sw-row"><span>Mostrar valor à vista no PDF</span><input type="checkbox" '+(q.mostrarVista?'checked':'')+' onchange="_orcCampo(\'mostrarVista\',this.checked,1)"><i class="sw"></i></label>'
    + '<label class="sw-row"><span>Mostrar valor de cada item no PDF</span><input type="checkbox" '+(q.mostrarValorItem?'checked':'')+' onchange="_orcCampo(\'mostrarValorItem\',this.checked,1)"><i class="sw"></i></label>'
    + '<label class="sw-row"><span>Mostrar desenho técnico no PDF</span><input type="checkbox" '+(q.mostrarDesenho!==false?'checked':'')+' onchange="_orcCampo(\'mostrarDesenho\',this.checked,1)"><i class="sw"></i></label>'
    + '<div class="lbl">Observações (vão no PDF)</div><textarea class="inp" rows="3" oninput="_orcCampo(\'obs\',this.value)">'+esc(q.obs)+'</textarea>'
    + '</details></div>';

  // 4. conferir e enviar
  h += '<div class="card resumo" id="s4">' + _stepH(4,'Conferir e enviar','É assim que o cliente vai ver', !!q.pdfEm)
    + '<div class="rs-l"><span>Itens</span><b>'+fm(t.soma)+'</b></div>'
    + (t.frete?'<div class="rs-l"><span>Frete ('+numCampo(q.km)+' km)</span><b>'+fm(t.frete)+'</b></div>':'')
    + (q.ajuste?'<div class="rs-l"><span>Ajuste</span><b>'+fm(q.ajuste)+'</b></div>':'')
    + '<div class="rs-tot"><span>Valor do projeto</span><b>'+fm(t.total)+'</b></div>'
    + '<div class="pay-cards"><div class="pay"><small>No cartão</small><b>'+t.maxParc+'× de '+fm(t.parcela)+'</b><i>sem juros</i></div>'
    + (t.descVista>0?'<div class="pay vista"><small>À vista · '+numCampo(t.descVista)+'% de desconto</small><b>'+fm(t.vista)+'</b><i>economia de '+fm(t.economia)+'</i></div>':'')+'</div>'
    + '<div class="acts mt12"><button class="btn btn-gold big" onclick="orcSalvarEPDF()">📄 Salvar e gerar PDF</button>'
    + '<div class="g2"><button class="btn btn-sec" onclick="orcSalvar(true)">💾 Só salvar</button>'
    + '<button class="btn btn-sec" onclick="orcWhats()">💬 Texto p/ WhatsApp</button></div></div>'
    + '</div><div class="pad-b xl"></div>';

  // barra fixa com o total
  h += '<div class="tot-bar"><div><small>Valor do projeto</small><b>'+fm(t.total)+'</b><i>'+(t.total?t.maxParc+'× de '+fm(t.parcela):'adicione itens')+'</i></div>'
    + '<button class="btn btn-gold" onclick="orcSalvarEPDF()"'+(okIt?'':' disabled')+'>📄 PDF</button></div>';
  w.innerHTML = h;
}

function _orcCampo(k, v, rer){ ORC[k] = v; _rascSalvar(); if(rer) renderOrc(); }
function _orcNum(k, v){ ORC[k] = parseNum(v); _rascSalvar(); renderOrc(); }
function _orcAutoCli(nome){
  var c = DB.c.find(function(x){ return x.nome===nome; });
  if(c){ ORC.cliId = c.id; ORC.tel = ORC.tel || c.tel; ORC.end = ORC.end || c.end; _rascSalvar(); renderOrc(); }
  else ORC.cliId = null;
}
function _orcLimpar(){
  if(!ORC || (!ORC.itens.length && !ORC.cli)){ novoOrcamento(); return; }
  var antes = JSON.parse(JSON.stringify(ORC));
  novoOrcamento();
  toastDesfazer('Formulário limpo.', function(){ ORC = antes; _rascSalvar(); renderOrc(); });
}
function _itemDup(i){ var c = JSON.parse(JSON.stringify(ORC.itens[i])); c.id = uid(); ORC.itens.splice(i+1,0,c); _rascSalvar(); renderOrc(); toast('Item repetido'); }
function _itemDel(i){
  var it = ORC.itens.splice(i,1)[0]; _rascSalvar(); renderOrc();
  toastDesfazer('"'+it.titulo+'" removido.', function(){ ORC.itens.splice(i,0,it); _rascSalvar(); renderOrc(); });
}
function _itemDet(i){
  var it = ORC.itens[i];
  abrirModal({ titulo:'Cálculo — '+it.titulo,
    html:'<div class="hint">Isto é só para você. O cliente não vê estes valores.</div>'
      + it.det.map(function(d){ return '<div class="rs-l"><span>'+esc(d.nome)+'</span><b>'+fm(d.valor)+'</b></div>'; }).join('')
      + (it.qtd>1?'<div class="rs-l"><span>Valor de 1 unidade</span><b>'+fm(it.unit)+'</b></div><div class="rs-l"><span>× '+it.qtd+' unidades</span><b></b></div>':'')
      + '<div class="rs-tot"><span>Total do item</span><b>'+fm(it.valor)+'</b></div>' + (it.m2?'<div class="muted mt8">Chapa/vidro: '+n2(it.m2)+' m²</div>':''),
    botoes:[{txt:'Fechar',cls:'btn-sec'}] });
}

// ── validação e salvar ────────────────────────────────────────
function _orcValidar(){
  if(!String(ORC.cli||'').trim()){ toast('Coloque o nome do cliente','err'); try{$('oCli').focus();}catch(e){} return false; }
  if(!ORC.itens.length){ toast('Adicione pelo menos um item','err'); return false; }
  return true;
}
function orcSalvar(avisar){
  if(!_orcValidar()) return null;
  var t = totaisOrc(ORC);
  var c = DB.upsertCliente(ORC.cli, ORC.tel, ORC.end, ORC.cliId);
  ORC.cliId = c ? c.id : null;
  ORC.total = t.total; ORC.vista = t.vista; ORC.frete = t.frete;
  ORC.atualizadoEm = new Date().toISOString();
  if(!ORC.id){
    ORC.id = uid(); ORC.num = DB.seq('q'); ORC.criadoEm = new Date().toISOString();
    DB.q.push(JSON.parse(JSON.stringify(ORC)));
  } else {
    var i = DB.q.findIndex(function(x){ return x.id===ORC.id; });
    var antigo = i>=0 ? DB.q[i] : null;
    // se o valor mudou depois de fechado, mantém o valor fechado (avisa)
    if(antigo && antigo.valorFechado!=null && r2(antigo.total)!==r2(ORC.total)){
      toast('Atenção: o serviço já foi fechado por '+fm(antigo.valorFechado)+'. Ajuste o valor fechado na ficha, se mudou.','err');
    }
    if(i>=0) DB.q[i] = JSON.parse(JSON.stringify(ORC)); else DB.q.push(JSON.parse(JSON.stringify(ORC)));
  }
  DB.sv(); _rascSalvar();
  if(avisar){ toast('Orçamento '+DB.numQ(ORC.num)+' salvo'); renderOrc(); }
  return DB.getQ(ORC.id);
}
function orcSalvarEPDF(){
  var q = orcSalvar(false); if(!q) return;
  renderOrc();
  gerarPDFOrcamento(q);
}

// texto para WhatsApp
function textoWhatsOrc(q){
  var t = totaisOrc(q), nome = String(q.cli||'').split(' ')[0];
  var L = ['Olá, '+nome+'! Segue o orçamento '+DB.numQ(q.num)+' da *'+CFG.emp.nome+'*:',''];
  q.itens.forEach(function(it){ L.push('• '+(it.qtd>1?it.qtd+'× ':'')+it.titulo + (q.mostrarValorItem!==false?' — '+fm(it.valor):'')); });
  L.push('', '*Valor do projeto: '+fm(t.total)+'*', 'Em até '+t.maxParc+'× de '+fm(t.parcela)+' sem juros no cartão');
  if(q.mostrarVista!==false && t.descVista>0) L.push('À vista com '+numCampo(t.descVista)+'% de desconto: *'+fm(t.vista)+'*');
  L.push('', 'Prazo de entrega: '+q.prazoDias+' dias úteis após a medição final.', 'Orçamento válido até '+isoBR(somaDias(q.data,q.validadeDias))+'.');
  return L.join('\n');
}
function orcWhats(){
  var q = orcSalvar(false); if(!q) return;
  renderOrc();
  var txt = textoWhatsOrc(q);
  if(q.tel) window.open('https://wa.me/'+waNum(q.tel)+'?text='+encodeURIComponent(txt),'_blank');
  else { try{ navigator.clipboard.writeText(txt); toast('Texto copiado'); }catch(e){ abrirModal({titulo:'Texto',html:'<textarea class="inp" rows="12">'+esc(txt)+'</textarea>'}); } }
}

// ════════════════════════════════════════════════════════════
// EDITOR DE ITEM (janela)
// ════════════════════════════════════════════════════════════
var _IT = null; // { cat, idx, d, autoAc }

function abrirItem(cat, idx){
  var ex = idx!=null ? ORC.itens[idx] : null;
  var d = ex ? JSON.parse(JSON.stringify(ex.dados||{})) : _itemPadrao(cat);
  _IT = { cat:cat, idx:(idx!=null?idx:null), d:d, autoAc: ex ? !!d._autoAc : true };
  if(ex && cat==='avulso'){ d.nome = d.nome||ex.titulo; }
  var html = (cat!=='avulso'?'<div id="itCad" class="it-cad"></div>':'')+'<div id="itForm"></div><div id="itPrev" class="it-prev"></div>';
  abrirModal({ titulo:(ex?'Alterar ':'')+CATS[cat].ic+' '+CATS[cat].nome, html:html, wide:true, focar:false,
    botoes:[{txt:'Cancelar',cls:'btn-sec'},{txt:ex?'Salvar item':'Adicionar ao orçamento',cls:'btn-gold',fn:_itemConfirmar}] });
  _itemRender();
}

function _itemPadrao(cat){
  if(cat==='marc'){
    var m = CFG.moveis[0];
    var d = { movel:m.id, L:m.L, A:m.A, P:m.P, portas:m.portas, gavetas:m.gavetas, prat:m.prat, divis:0,
      chapa:(CFG.chapas[0]||{}).id, chapaFrente:(CFG.chapas[0]||{}).id, fundo:(CFG.fundos[0]||{}).id, qtd:1, acess:{}, _autoAc:true };
    d.acess = marcAcessAuto(d); return d;
  }
  if(cat==='vid'){ var t = VID_TIPOS[0]; return { tipo:t.id, L:t.L, A:t.A, vidro:vidrosDoTipo(t.id)[0].id, folhas:1, kit:'comum', kitCor:'branco', puxador:1, mola:0, qtd:1, boxTipo:'conv', fixacao:'botoes', fixVidro:'pu' }; }
  if(cat==='serr'){ var s = CFG.serr[0]; return { serv:s.id, L:300, A:220, metros:'', qtd:1, extras:{} }; }
  return { nome:'', obs:'', qtd:1, unit:'' };
}

function _sel(id, lista, val, fn){
  return '<select class="inp" id="'+id+'" onchange="'+(fn||'_itemLer()')+'">'+lista.map(function(o){ return '<option value="'+esc(o.id)+'"'+(o.id===val?' selected':'')+'>'+esc(o.nome)+(o.preco!=null&&o.extra!==false?'':'')+'</option>'; }).join('')+'</select>';
}
function _num(id, lbl, val, ph){ return '<div><div class="lbl">'+lbl+'</div><input class="inp" id="'+id+'" inputmode="decimal" value="'+esc(val==null?'':String(val).replace('.',','))+'" placeholder="'+(ph||'')+'" oninput="_itemLer()"></div>'; }
function _opts(id, lista, val){ // botões de escolha
  return '<div class="seg" id="'+id+'">'+lista.map(function(o){ return '<button type="button" class="'+(String(o[0])===String(val)?'on':'')+'" onclick="_itemSeg(\''+id+'\',\''+o[0]+'\')">'+o[1]+'</button>'; }).join('')+'</div>';
}
function _itemSeg(id, v){ _IT.d[id.replace('it_','')] = v; _itemRender(); }

function _itemRender(){
  var d = _IT.d, h = '';
  if(_IT.cat==='marc'){
    h += '<div class="lbl">Tipo de móvel</div>' + _sel('it_movel', CFG.moveis, d.movel, '_itemTrocaMovel()')
      + '<div class="lbl">Nome no orçamento (opcional)</div><input class="inp" id="it_nome" value="'+esc(d.nome||'')+'" placeholder="Ex.: Armário aéreo da pia" oninput="_itemLer()">'
      + '<div class="g3">'+_num('it_L','Largura (cm)',d.L)+_num('it_A','Altura (cm)',d.A)+_num('it_P','Profund. (cm)',d.P)+'</div>'
      + '<div class="g4">'+_num('it_portas','Portas',d.portas)+_num('it_gavetas','Gavetas',d.gavetas)+_num('it_prat','Prateleiras',d.prat)+_num('it_divis','Divisórias',d.divis)+'</div>'
      + '<div class="g2"><div><div class="lbl">Chapa da caixa</div>'+_sel('it_chapa',CFG.chapas,d.chapa)+'</div><div><div class="lbl">Chapa das portas/frentes</div>'+_sel('it_chapaFrente',CFG.chapas,d.chapaFrente)+'</div></div>'
      + '<div class="g2"><div><div class="lbl">Fundo</div>'+_sel('it_fundo',CFG.fundos,d.fundo)+'</div>'+_num('it_qtd','Quantidade',d.qtd)+'</div>'
      + '<details class="mt8"'+(Number(d.m2Manual)>0?' open':'')+'><summary>Já sei os m² de chapa</summary>'+_num('it_m2Manual','m² de chapa (deixe vazio para calcular)',d.m2Manual||'')+'</details>'
      + '<div class="sec mt12 row sb"><span>Ferragens e acessórios</span><label class="mini-sw"><input type="checkbox" id="it_auto" '+(_IT.autoAc?'checked':'')+' onchange="_IT.autoAc=this.checked;_itemLer()"> automático</label></div>'
      + '<div class="ac-grid">' + CFG.acessMarc.map(function(a){
          return '<div class="ac-row"><span>'+esc(a.nome)+' <small>'+fm(a.preco)+'/'+_unLbl(a.un)+'</small></span><input class="inp sm" inputmode="decimal" id="ac_'+a.id+'" value="'+esc(d.acess&&d.acess[a.id]?String(d.acess[a.id]).replace('.',','):'')+'" placeholder="0" oninput="_itemAcManual()"></div>';
        }).join('') + '</div>'
      + '<div class="lbl">Detalhe para o cliente (opcional)</div><input class="inp" id="it_obs" value="'+esc(d.obs||'')+'" placeholder="Ex.: puxador perfil preto, porta de vidro" oninput="_itemLer()">';
  }
  if(_IT.cat==='vid'){
    var tipo = porId(VID_TIPOS, d.tipo) || VID_TIPOS[0];
    h += '<div class="lbl">Tipo</div><div class="tipo-grid">'+VID_TIPOS.map(function(t){ return '<button type="button" class="'+(t.id===d.tipo?'on':'')+'" onclick="_itemTrocaVid(\''+t.id+'\')"><span>'+t.ic+'</span>'+t.nome+'</button>'; }).join('')+'</div>'
      + '<div class="g3">'+_num('it_L','Largura (cm)',d.L)+_num('it_A','Altura (cm)',d.A)+_num('it_qtd','Quantidade',d.qtd)+'</div>'
      + '<div class="lbl">Vidro</div>' + _sel('it_vidro', vidrosDoTipo(d.tipo), d.vidro);
    if(d.tipo==='pivotante'){
      h += '<div class="lbl">Folhas</div>'+_opts('it_folhas',[[1,'1 folha'],[2,'2 folhas']],d.folhas)
        + '<div class="lbl">Kit</div>'+_opts('it_kit',[['comum','Comum'],['jumbo','Jumbo']],d.kit)
        + '<div class="g3">'+_num('it_puxador','Puxadores',d.puxador)+_num('it_mola','Molas hidr.',d.mola)+'<div><div class="lbl">Fixador</div>'+_opts('it_fixador',[['','Não'],['1','Sim']],d.fixador?'1':'')+'</div></div>'
        + '<div class="g2">'+_num('it_fixoL','Fixo lateral (cm)',d.fixoL,'0')+_num('it_bandH','Bandeirola (cm)',d.bandH,'0')+'</div>';
    }
    if(d.tipo==='correr') h += '<div class="lbl">Folhas</div>'+_opts('it_folhas',[[2,'2'],[3,'3'],[4,'4']],d.folhas||2)+'<div class="lbl">Cor do kit</div>'+_opts('it_kitCor',[['branco','Branco'],['preto','Preto']],d.kitCor)+'<div class="g2">'+_num('it_puxador','Puxadores',d.puxador)+'</div>';
    if(d.tipo==='janela') h += '<div class="lbl">Folhas</div>'+_opts('it_folhas',[[2,'2 folhas'],[4,'4 folhas']],d.folhas||2)+'<div class="lbl">Cor do kit</div>'+_opts('it_kitCor',[['branco','Branco'],['preto','Preto']],d.kitCor);
    if(d.tipo==='box') h += '<div class="lbl">Modelo</div>'+_opts('it_boxTipo',[['conv','Comum (2 folhas)'],['4p','4 folhas'],['canto','De canto'],['fixo','Só fixo']],d.boxTipo||'conv')
      + (d.boxTipo==='canto'?'<div class="g2">'+_num('it_LB','Largura lado B (cm)',d.LB||80)+'</div>':'')
      + (d.boxTipo!=='fixo'?'<div class="lbl">Cor do kit</div>'+_opts('it_kitCor',[['branco','Branco'],['preto','Preto']],d.kitCor):'');
    if(d.tipo==='espelho') h += '<div class="lbl">Fixação</div>'+_opts('it_fixacao',[['botoes','Botões franceses'],['colado','Colado']],d.fixacao||'botoes');
    if(d.tipo==='comum') h += '<div class="lbl">Recorte</div>'+_opts('it_recorte',[['','Não'],['1','Sim']],d.recorte?'1':'');
    if(d.tipo==='vidro_fixo') h += '<div class="lbl">Fixação</div>'+_opts('it_fixVidro',[['pu','PU (colado)'],['suporte','Suportes']],d.fixVidro||'pu')
      + ((d.fixVidro==='suporte')?'<div class="g2">'+_num('it_supCanto','Suportes de canto',d.supCanto||4)+_num('it_supCentro','Suportes de centro',d.supCentro||0)+'</div>':'');
    h += '<div class="lbl">Nome no orçamento (opcional)</div><input class="inp" id="it_nome" value="'+esc(d.nome||'')+'" placeholder="'+esc(tipo.nome)+'" oninput="_itemLer()">'
      + '<div class="lbl">Detalhe para o cliente (opcional)</div><input class="inp" id="it_obs" value="'+esc(d.obs||'')+'" oninput="_itemLer()">';
  }
  if(_IT.cat==='serr'){
    var s = porId(CFG.serr, d.serv) || CFG.serr[0];
    h += '<div class="lbl">Serviço</div>' + _sel('it_serv', CFG.serr.map(function(x){ return {id:x.id, nome:x.nome+' ('+fm(x.preco)+'/'+_unLbl(x.un)+')'}; }), d.serv, '_itemLer();_itemRender()');
    if(s.un==='m2') h += '<div class="g3">'+_num('it_L','Largura (cm)',d.L)+_num('it_A','Altura (cm)',d.A)+_num('it_qtd','Quantidade',d.qtd)+'</div>';
    else if(s.un==='m') h += '<div class="g3">'+_num('it_metros','Metros',d.metros)+_num('it_A','Altura (cm, p/ pintura)',d.A)+_num('it_qtd','Quantidade',d.qtd)+'</div>';
    else h += '<div class="g3">'+_num('it_qtd','Quantidade',d.qtd)+'</div>';
    h += '<div class="lbl">Material / modelo (vai para o cliente)</div><input class="inp" id="it_material" value="'+esc(d.material||'')+'" placeholder="Ex.: metalon 30×30, chapa galvanizada" oninput="_itemLer()">'
      + '<div class="sec mt12">Extras</div><div class="ac-grid">' + CFG.serrExtras.map(function(e){
          var isPint = e.id==='pintura';
          return '<div class="ac-row"><span>'+esc(e.nome)+' <small>'+fm(e.preco)+'/'+_unLbl(e.un)+'</small></span>'
            + (isPint ? '<label class="mini-sw"><input type="checkbox" id="ex_'+e.id+'" '+((d.extras||{})[e.id]?'checked':'')+' onchange="_itemLer()"> incluir</label>'
                      : '<input class="inp sm" inputmode="decimal" id="ex_'+e.id+'" value="'+esc((d.extras||{})[e.id]||'')+'" placeholder="0" oninput="_itemLer()">')
            + '</div>';
        }).join('') + '</div>'
      + '<div class="lbl">Nome no orçamento (opcional)</div><input class="inp" id="it_nome" value="'+esc(d.nome||'')+'" placeholder="'+esc(s.nome)+'" oninput="_itemLer()">'
      + '<div class="lbl">Detalhe para o cliente (opcional)</div><input class="inp" id="it_obs" value="'+esc(d.obs||'')+'" oninput="_itemLer()">';
  }
  if(_IT.cat==='avulso'){
    if(DB.m.length) h += '<div class="lbl">⭐ Usar um item guardado</div><select class="inp" onchange="_itemModelo(this.value)"><option value="">— escolher —</option>'
      + DB.m.map(function(m){ return '<option value="'+m.id+'">'+esc(m.nome)+' · '+fm(m.valor)+'</option>'; }).join('') + '</select>';
    h += '<div class="lbl">Descrição do item</div><input class="inp big" id="it_nome" value="'+esc(d.nome||'')+'" placeholder="Ex.: Instalação de prateleiras" oninput="_itemLer()">'
      + '<div class="lbl">Detalhes (opcional)</div><textarea class="inp" id="it_obs" rows="3" oninput="_itemLer()">'+esc(d.obs||'')+'</textarea>'
      + '<div class="g2">'+_num('it_qtd','Quantidade',d.qtd)+_num('it_unit','Valor de cada (R$)',d.unit)+'</div>'
      + '<label class="sw-row"><span>⭐ Guardar este item para usar depois</span><input type="checkbox" id="it_guardar"><i class="sw"></i></label>';
  }
  $('itForm').innerHTML = h;
  _itemPreview();
}

function _itemTrocaMovel(){
  var m = porId(CFG.moveis, $('it_movel').value); if(!m) return;
  var d = _IT.d; d.movel = m.id;
  if(_IT.idx==null){ d.L=m.L; d.A=m.A; d.P=m.P; d.portas=m.portas; d.gavetas=m.gavetas; d.prat=m.prat; }
  if(_IT.autoAc) d.acess = Object.assign({}, d.acess, marcAcessAuto(d));
  _itemRender();
}
function _itemTrocaVid(id){
  var t = porId(VID_TIPOS, id), d = _IT.d; d.tipo = id;
  if(_IT.idx==null){ d.L = t.L; d.A = t.A; }
  var vs = vidrosDoTipo(id); if(!porId(vs, d.vidro)) d.vidro = vs[0].id;
  if(id==='correr'||id==='janela') d.folhas = 2; if(id==='pivotante') d.folhas = 1;
  _itemRender();
}
function _itemModelo(id){
  var m = DB.m.find(function(x){ return x.id===id; }); if(!m) return;
  _IT.d.nome = m.nome; _IT.d.obs = m.desc; _IT.d.unit = m.valor; _itemRender();
}
function _itemAcManual(){ _IT.autoAc = false; var c=$('it_auto'); if(c) c.checked=false; _itemLer(); }

// lê os campos do formulário para _IT.d
function _itemLer(){
  var d = _IT.d;
  ['nome','obs','material','vidro','chapa','chapaFrente','fundo','serv','movel'].forEach(function(k){ var el=$('it_'+k); if(el) d[k]=el.value; });
  ['L','A','P','portas','gavetas','prat','divis','qtd','puxador','mola','fixoL','bandH','LB','m2Manual','metros','unit','supCanto','supCentro'].forEach(function(k){ var el=$('it_'+k); if(el) d[k]=el.value===''?'':parseNum(el.value); });
  if(_IT.cat==='marc'){
    d._autoAc = _IT.autoAc;
    if(_IT.autoAc){
      var auto = marcAcessAuto(d);
      d.acess = d.acess||{};
      Object.keys(auto).forEach(function(k){ d.acess[k]=auto[k]; var el=$('ac_'+k); if(el) el.value = auto[k]||''; });
      CFG.acessMarc.forEach(function(a){ if(auto[a.id]==null){ var el=$('ac_'+a.id); if(el) d.acess[a.id]=parseNum(el.value); } });
    } else {
      d.acess = {};
      CFG.acessMarc.forEach(function(a){ var el=$('ac_'+a.id); if(el) d.acess[a.id]=parseNum(el.value); });
    }
  }
  if(_IT.cat==='serr'){
    d.extras = {};
    CFG.serrExtras.forEach(function(e){ var el=$('ex_'+e.id); if(!el) return; d.extras[e.id] = el.type==='checkbox' ? (el.checked?1:0) : parseNum(el.value); });
  }
  _itemPreview();
}
function _itemSegFix(){ var d=_IT.d; if(d.fixador==='') d.fixador=0; if(d.recorte==='') d.recorte=0; }

function _itemCalc(){
  _itemSegFix();
  var d = _IT.d;
  if(_IT.cat==='marc') return calcMarc(d);
  if(_IT.cat==='vid') return calcVid(d);
  if(_IT.cat==='serr') return calcSerr(d);
  return calcAvulso(d);
}
function _itemPreview(){
  var r = _itemCalc(), el = $('itPrev'); if(!el) return;
  if(!r){ el.innerHTML = '<div class="muted">Preencha as medidas para ver o valor.</div>'; return; }
  if(r.erro){ el.innerHTML = '<div class="red">⚠️ '+esc(r.erro)+'</div>'; return; }
  var cad = (typeof CAD!=='undefined') ? CAD.svg({cat:_IT.cat, dados:_IT.d}) : '';
  var cel = $('itCad'); if(cel) cel.innerHTML = cad || '<div class="muted" style="padding:20px;text-align:center;line-height:1.4">O desenho aparece aqui quando as medidas estiverem preenchidas</div>';
  el.innerHTML = '<div class="row sb"><span class="muted">'+(r.qtd>1?r.qtd+' × '+fm(r.unit)+' =':'Valor do item')+'</span><b class="pv">'+fm(r.valor)+'</b></div>'
    + '<div class="pv-desc">'+esc(r.descCli)+'</div>'
    + '<details><summary>Ver cálculo</summary>'+r.det.map(function(x){ return '<div class="rs-l sm"><span>'+esc(x.nome)+'</span><b>'+fm(x.valor)+'</b></div>'; }).join('')+(r.m2?'<div class="muted">Total: '+n2(r.m2)+' m²</div>':'')+'</details>';
}
function _itemConfirmar(){
  _itemLer();
  var r = _itemCalc();
  if(!r){ toast(_IT.cat==='avulso'?'Coloque a descrição e o valor':'Confira as medidas','err'); return false; }
  if(r.erro){ toast(r.erro,'err'); return false; }
  if(_IT.cat==='avulso' && $('it_guardar') && $('it_guardar').checked){
    DB.m.push({ id:uid(), nome:r.titulo, desc:r.descCli, valor:r.unit }); DB.sv();
  }
  if(_IT.idx!=null){ r.id = ORC.itens[_IT.idx].id; ORC.itens[_IT.idx] = r; }
  else { r.id = uid(); ORC.itens.push(r); }
  _rascSalvar(); renderOrc();
  toast(_IT.idx!=null?'Item alterado':'Item adicionado: '+fm(r.valor));
  return true;
}
