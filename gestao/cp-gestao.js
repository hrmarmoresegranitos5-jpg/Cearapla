// ════════════════════════════════════════════════════════════
// CEARÁ PLANEJADOS — gestão: início, serviços, ficha, pagamentos, clientes
// ════════════════════════════════════════════════════════════

function _badge(st){ var s = STATUS[st]||STATUS.orcamento; return '<span class="badge" style="--c:'+s.cor+'">'+s.ic+' '+s.txt+'</span>'; }
function _validadeDe(q){ return somaDias(q.data, q.validadeDias||15); }

// ── INÍCIO ────────────────────────────────────────────────────
function renderHome(){
  var w = $('pgHome'), mes = mesAtual(), hoje = hojeISO();
  var doMes = DB.q.filter(function(q){ return String(q.data).slice(0,7)===mes; });
  var fechMes = DB.q.filter(function(q){ return q.fechadoEm && String(q.fechadoEm).slice(0,7)===mes; });
  var recMes = DB.p.filter(function(p){ return String(p.data).slice(0,7)===mes; });
  var ativos = DB.q.filter(DB.ativo);
  var aReceber = r2(ativos.reduce(function(s,q){ return s+Math.max(DB.saldo(q),0); },0));
  var somaQ = function(l){ return r2(l.reduce(function(s,q){ return s+(+q.total||0); },0)); };

  var h = '<div class="home-hdr"><img src="'+(CFG.emp.logo||'logo.png')+'" alt=""><div><div class="home-nome">'+esc(CFG.emp.nome)+'</div><div class="home-tag">'+esc(CFG.emp.tagline)+'</div></div></div>';

  if(!CFG.precosConferidos) h += '<div class="alerta" onclick="_cfgAba=\'marc\';irPara(\'cfg\')">⚠️ Confira os preços de marcenaria e serralheria em <b>Ajustes</b> antes de mandar orçamentos. Toque aqui.</div>';
  var ub = localStorage.getItem(BK_KEY);
  if(DB.q.length && (!ub || diasEntre(ub, hoje) > 7)) h += '<div class="alerta azul" onclick="DB.exportar()">💾 '+(ub?'Faz '+diasEntre(ub,hoje)+' dias':'Ainda não foi feita')+' a cópia de segurança. <b>Toque para fazer agora.</b></div>';

  h += '<div id="impAviso"></div>';
  var hr = new Date().getHours(), dias = ['domingo','segunda-feira','terça-feira','quarta-feira','quinta-feira','sexta-feira','sábado'];
  h += '<div class="hello">'+(hr<12?'Bom dia! ☀️':hr<18?'Boa tarde! 🌤️':'Boa noite! 🌙')+'<small>'+dias[new Date().getDay()]+', '+isoExtenso(hoje)+'</small></div>';
  h += '<div class="acts-top"><button class="btn btn-gold big" onclick="novoOrcamento()">➕ Novo orçamento</button>'
    + '<button class="btn btn-sec big" onclick="abrirPagamento()">💵 Registrar pagamento</button></div>';

  var cont = function(st){ return DB.q.filter(function(q){ return q.status===st; }).length; };
  h += '<div class="sec-t">📊 Andamento</div><div class="funil">'
    + [['orcamento','Orçamentos'],['aprovado','Fechados'],['producao','Produção'],['instalado','Entregues']].map(function(f){
        return '<button style="--c:'+STATUS[f[0]].cor+'" onclick="_listaFiltro=\''+f[0]+'\';irPara(\'lista\')"><b>'+cont(f[0])+'</b>'+f[1]+'</button>'; }).join('')
    + '</div>';
  h += '<div class="sec-t">💰 Este mês</div><div class="kpis">'
    + _kpi('📝','Orçamentos no mês', doMes.length+' · '+fm0(somaQ(doMes)), "_listaFiltro='todos';irPara('lista')")
    + _kpi('🤝','Fechados no mês', fechMes.length+' · '+fm0(fechMes.reduce(function(s,q){return s+DB.valorCombinado(q);},0)), "_listaFiltro='aprovado';irPara('lista')")
    + _kpi('💵','Recebido no mês', fm0(recMes.reduce(function(s,p){return s+(+p.valor||0);},0)), 'abrirRecebimentos()')
    + _kpi('⏳','A receber', fm0(aReceber), "_listaFiltro='receber';irPara('lista')", aReceber>0)
    + '</div>';

  // atenção
  var att = [];
  DB.q.forEach(function(q){
    if(q.status==='orcamento'){
      var v = _validadeDe(q), d = diasEntre(hoje, v);
      if(d>=0 && d<=3) att.push({q:q, txt:'Vence '+(d===0?'hoje':'em '+d+' dia'+(d>1?'s':''))+' — falar com o cliente', ord:1});
      else if(d<0 && d>=-15) att.push({q:q, txt:'Venceu há '+(-d)+' dia'+(d<-1?'s':'')+' sem resposta', ord:2});
    }
    if(q.status==='instalado' && DB.saldo(q)>0.009) att.push({q:q, txt:'Entregue e ainda falta receber '+fm(DB.saldo(q)), ord:0});
    if(q.status==='producao' && q.entregaPrev && diasEntre(hoje,q.entregaPrev)<=2) att.push({q:q, txt:'Entrega prevista '+isoBR(q.entregaPrev), ord:0});
  });
  att.sort(function(a,b){ return a.ord-b.ord; });
  if(att.length){
    h += '<div class="sec-t">⚡ Precisa de atenção</div><div class="card p0">'
      + att.slice(0,8).map(function(a){ return '<div class="lin" onclick="abrirFicha(\''+a.q.id+'\')"><div><b>'+esc(a.q.cli)+'</b> <span class="muted">'+DB.numQ(a.q.num)+'</span><small>'+esc(a.txt)+'</small></div><span class="chev">›</span></div>'; }).join('')
      + '</div>';
  }

  var ult = DB.q.slice().sort(function(a,b){ return String(b.atualizadoEm||b.data).localeCompare(String(a.atualizadoEm||a.data)); }).slice(0,6);
  h += '<div class="sec-t">🕘 Últimos orçamentos</div>';
  h += ult.length ? '<div class="card p0">'+ult.map(_linhaQ).join('')+'</div>' : '<div class="card vazio">Nenhum orçamento ainda. Toque em <b>Novo orçamento</b> para começar.</div>';
  h += '<div class="pad-b"></div>';
  w.innerHTML = h;
  if(typeof checarAppsAntigos==='function') checarAppsAntigos();
}
function _kpi(ic, lbl, val, fn, dest){ return '<div class="kpi'+(dest?' dest':'')+'" onclick="'+fn+'"><div class="kpi-ic">'+ic+'</div><div class="kpi-l">'+lbl+'</div><div class="kpi-v">'+val+'</div></div>'; }
function _ini(nome){ var p = String(nome||'?').trim().split(/\s+/); return esc(((p[0]||'?')[0] + (p.length>1 ? p[p.length-1][0] : '')).toUpperCase()); }
function _linhaQ(q){
  var sal = DB.ativo(q) ? DB.saldo(q) : 0;
  return '<div class="lin" onclick="abrirFicha(\''+q.id+'\')"><div class="lin-l"><span class="av">'+_ini(q.cli)+'</span><div><b>'+esc(q.cli)+'</b> <span class="muted">'+DB.numQ(q.num)+' · '+isoBR(q.data)+'</span>'
    + '<small>'+esc((q.itens||[]).map(function(i){return i.titulo;}).join(', ').slice(0,70))+'</small></div></div>'
    + '<div class="lin-r"><b>'+fm(DB.valorCombinado(q))+'</b>'+_badge(q.status)+(sal>0.009?'<small class="red">falta '+fm(sal)+'</small>':'')+'</div></div>';
}

// ── LISTA DE SERVIÇOS ────────────────────────────────────────
var _listaFiltro = 'todos', _listaBusca = '';
function renderLista(){
  var w = $('pgLista');
  var filtros = [['todos','Todos'],['orcamento','📝 Orçamentos'],['aprovado','🤝 Fechados'],['producao','🪚 Produção'],['instalado','✅ Entregues'],['receber','⏳ A receber'],['cancelado','✖️ Não fechou']];
  var l = DB.q.filter(function(q){
    if(_listaFiltro==='receber') return DB.ativo(q) && DB.saldo(q)>0.009;
    if(_listaFiltro!=='todos' && q.status!==_listaFiltro) return false;
    return true;
  });
  if(_listaBusca){ var b = slug(_listaBusca); l = l.filter(function(q){ return slug(q.cli+' '+DB.numQ(q.num)+' '+(q.itens||[]).map(function(i){return i.titulo;}).join(' ')).indexOf(b)>=0; }); }
  l.sort(function(a,b){ return (b.num||0)-(a.num||0); });
  var tot = r2(l.reduce(function(s,q){ return s+(_listaFiltro==='receber'?DB.saldo(q):DB.valorCombinado(q)); },0));
  var h = '<div class="pg-hdr"><div class="pg-tit">Serviços</div><div class="pg-sub">Todos os orçamentos e serviços fechados</div></div>'
    + '<input class="inp busca" placeholder="🔍 Buscar por nome, número ou item" value="'+esc(_listaBusca)+'" oninput="_listaBusca=this.value;_listaRender()">'
    + '<div class="chips">'+filtros.map(function(f){ return '<button class="chip'+(_listaFiltro===f[0]?' on':'')+'" onclick="_listaFiltro=\''+f[0]+'\';renderLista()">'+f[1]+'</button>'; }).join('')+'</div>'
    + '<div id="listaCorpo"></div>';
  w.innerHTML = h;
  _listaRender(l, tot);
}
function _listaRender(l, tot){
  if(!l){ // chamada pela busca: recalcula sem redesenhar o campo
    var foco = document.activeElement && document.activeElement.classList.contains('busca');
    var pos = foco ? document.activeElement.selectionStart : 0;
    renderLista();
    if(foco){ var el=document.querySelector('.busca'); el.focus(); try{ el.setSelectionRange(pos,pos); }catch(e){} }
    return;
  }
  $('listaCorpo').innerHTML = '<div class="muted tot-l">'+l.length+' '+(l.length===1?'serviço':'serviços')+' · '+(_listaFiltro==='receber'?'falta receber ':'')+fm(tot)+'</div>'
    + (l.length ? '<div class="card p0">'+l.map(_linhaQ).join('')+'</div>' : '<div class="card vazio">Nada por aqui.</div>')
    + '<div class="pad-b"></div>';
}

// ── FICHA DO SERVIÇO ─────────────────────────────────────────
var _fichaId = null;
function abrirFicha(id){ _fichaId = id; irPara('ficha'); }
function renderFicha(){
  var q = DB.getQ(_fichaId), w = $('pgFicha');
  if(!q){ irPara('lista'); return; }
  var t = totaisOrc(q), pagos = DB.pagosDe(q.id).sort(function(a,b){ return String(a.data).localeCompare(String(b.data)); });
  var pago = DB.totalPago(q.id), comb = DB.valorCombinado(q), sal = r2(comb-pago);
  var val = _validadeDe(q), venc = q.status==='orcamento' && diasEntre(hojeISO(), val) < 0;

  var h = '<div class="pg-hdr row sb"><button class="btn btn-ghost sm" onclick="voltar()">‹ Voltar</button><span class="muted">'+DB.numQ(q.num)+'</span></div>'
    + '<div class="card"><div class="row sb"><div><div class="f-nome">'+esc(q.cli)+'</div>'
    + '<div class="muted">'+isoBR(q.data)+(q.tel?' · '+esc(foneBR(q.tel)):'')+'</div>'
    + (q.end?'<div class="muted">📍 '+esc(q.end)+'</div>':'')+'</div>'
    + (q.tel?'<a class="btn btn-sec sm" href="https://wa.me/'+waNum(q.tel)+'" target="_blank">💬</a>':'')+'</div>'
    + (q.status==='orcamento'?'<div class="'+(venc?'red':'muted')+' mt8">'+(venc?'⚠️ Venceu em ':'Válido até ')+isoBR(val)+'</div>':'')
    + '</div>';

  // status — linha do tempo
  var ordem = ['orcamento','aprovado','producao','instalado'], pos = ordem.indexOf(q.status);
  h += '<div class="sec-t">Situação</div><div class="card"><div class="st-line">'
    + ordem.map(function(k,i){ var st=STATUS[k], cls = i===pos ? 'atual' : (i<pos ? 'feito' : '');
        return (i?'<span class="'+(i<=pos?'feito':'')+'"></span>':'')+'<button class="'+cls+'" onclick="mudarStatus(\''+q.id+'\',\''+k+'\')"><i>'+st.ic+'</i>'+st.txt+'</button>'; }).join('')
    + '</div>'
    + (q.status==='cancelado' ? '<div class="alerta">✖️ Marcado como <b>não fechou</b>. Toque numa etapa acima para reabrir.</div>'
       : '<button class="btn btn-ghost sm" onclick="mudarStatus(\''+q.id+'\',\'cancelado\')">✖️ Cliente não fechou</button>')
    + '</div>';
  if(q.status==='producao' || q.status==='aprovado'){
    h += '<div class="card"><div class="lbl">Entrega prevista</div><input class="inp" type="date" value="'+esc(q.entregaPrev||'')+'" onchange="_fichaSet(\'entregaPrev\',this.value)"></div>';
  }

  // dinheiro
  h += '<div class="sec-t">💰 Dinheiro</div><div class="card">'
    + '<div class="rs-l"><span>Valor do projeto</span><b>'+fm(t.total)+'</b></div>'
    + (q.valorFechado!=null?'<div class="rs-l gold"><span>Fechado por'+(q.formaFechada?' ('+esc(q.formaFechada)+')':'')+'</span><b>'+fm(q.valorFechado)+' <button class="ic-btn" onclick="ajustarFechado(\''+q.id+'\')">✏️</button></b></div>':'')
    + '<div class="rs-l"><span>Já recebido</span><b class="grn">'+fm(pago)+'</b></div>'
    + '<div class="rs-tot"><span>'+(sal>0.009?'Falta receber':'Quitado')+'</span><b class="'+(sal>0.009?'red':'grn')+'">'+fm(Math.max(sal,0))+'</b></div>'
    + (DB.ativo(q)&&comb>0?'<div class="barra"><i style="width:'+Math.min(100,Math.round(pago/comb*100))+'%"></i></div><div class="barra-l"><span>'+Math.min(100,Math.round(pago/comb*100))+'% pago</span><span>'+fm(comb)+'</span></div>':'')
    + (sal<-0.009?'<div class="alerta">O cliente pagou '+fm(-sal)+' a mais que o combinado.</div>':'')
    + (pagos.length?'<div class="pg-list">'+pagos.map(function(p){
        return '<div class="pg-row"><div><b>'+fm(p.valor)+'</b> <span class="muted">'+isoBR(p.data)+' · '+esc(p.forma||'')+'</span>'+(p.obs?'<small>'+esc(p.obs)+'</small>':'')+'</div>'
          + '<div class="row g6"><button class="btn btn-sec sm" onclick="gerarPDFRecibo(\''+p.id+'\')">🧾 Recibo</button><button class="ic-btn" onclick="excluirPagamento(\''+p.id+'\')">🗑️</button></div></div>';
      }).join('')+'</div>':'')
    + '<button class="btn btn-gold w100 mt8" onclick="abrirPagamento(\''+q.id+'\')">💵 Registrar pagamento</button>'
    + '</div>';

  // itens
  h += '<div class="sec-t">📋 Itens</div><div class="card p0">'
    + (q.itens||[]).map(function(it){ return '<div class="lin nolink"><div class="lin-l">'+_miniCAD(it)+'<div><b>'+(it.qtd>1?it.qtd+' × ':'')+esc(it.titulo)+'</b><small>'+esc(it.descCli)+'</small><b class="gold">'+fm(it.valor)+'</b></div></div></div>'; }).join('')
    + '</div>';
  if(q.obs) h += '<div class="card"><div class="lbl">Observações</div><div class="pre">'+esc(q.obs)+'</div></div>';
  h += '<div class="card"><div class="lbl">Anotações internas (o cliente não vê)</div><textarea class="inp" rows="3" onchange="_fichaSet(\'nota\',this.value)" placeholder="Ex.: cliente pediu puxador preto; medir dia 20">'+esc(q.nota||'')+'</textarea></div>';

  h += '<div class="acts">'
    + '<button class="btn btn-gold big" onclick="gerarPDFOrcamento(DB.getQ(\''+q.id+'\'))">📄 PDF do orçamento</button>'
    + '<div class="g2"><button class="btn btn-sec" onclick="editarOrcamento(\''+q.id+'\')">✏️ Editar</button><button class="btn btn-sec" onclick="duplicarOrcamento(\''+q.id+'\')">⧉ Copiar p/ outro cliente</button></div>'
    + '<div class="g2"><button class="btn btn-sec" onclick="_fichaWhats(\''+q.id+'\')">💬 Texto WhatsApp</button><button class="btn btn-ghost red" onclick="excluirOrcamento(\''+q.id+'\')">🗑️ Excluir</button></div>'
    + '</div><div class="pad-b"></div>';
  w.innerHTML = h;
}
function _fichaSet(k, v){ var q = DB.getQ(_fichaId); if(!q) return; q[k] = v; DB.sv(); toast('Salvo'); }
function _fichaWhats(id){ var q = DB.getQ(id); var txt = textoWhatsOrc(q); if(q.tel) window.open('https://wa.me/'+waNum(q.tel)+'?text='+encodeURIComponent(txt),'_blank'); else { try{navigator.clipboard.writeText(txt);toast('Texto copiado');}catch(e){} } }

function mudarStatus(id, st){
  var q = DB.getQ(id); if(!q || q.status===st) return;
  var antes = q.status;
  function aplica(){
    q.status = st; q.statusHist = (q.statusHist||[]).concat([{ de:antes, para:st, em:new Date().toISOString() }]);
    if(st==='instalado' && !q.entregueEm) q.entregueEm = hojeISO();
    DB.sv(); renderFicha(); toast(STATUS[st].ic+' '+STATUS[st].txt);
  }
  // fechar: pergunta por quanto fechou
  if(antes==='orcamento' || antes==='cancelado'){
    if(st==='aprovado' || st==='producao' || st==='instalado'){
      var t = totaisOrc(q);
      abrirModal({ titulo:'🤝 Fechou por quanto?',
        html:'<div class="opt-list">'
          + '<label class="opt"><input type="radio" name="fx" value="proj" checked><span><b>'+fm(t.total)+'</b> valor do projeto (cartão / parcelado)</span></label>'
          + (t.descVista>0?'<label class="opt"><input type="radio" name="fx" value="vista"><span><b>'+fm(t.vista)+'</b> à vista com '+numCampo(t.descVista)+'% de desconto</span></label>':'')
          + '<label class="opt"><input type="radio" name="fx" value="outro"><span>Outro valor: <input class="inp sm" id="fxOutro" inputmode="decimal" placeholder="R$" onfocus="document.querySelector(\'[name=fx][value=outro]\').checked=true"></span></label>'
          + '</div><div class="lbl">Como vai pagar</div><select class="inp" id="fxForma"><option>Entrada + restante na entrega</option><option>Cartão de crédito</option><option>À vista (Pix/dinheiro)</option><option>Outro</option></select>',
        botoes:[{txt:'Cancelar',cls:'btn-sec'},{txt:'Confirmar',cls:'btn-gold',fn:function(){
          var op = (document.querySelector('[name=fx]:checked')||{}).value;
          var v = op==='vista' ? t.vista : op==='outro' ? parseNum($('fxOutro').value) : t.total;
          if(!(v>0)){ toast('Coloque o valor','err'); return false; }
          q.valorFechado = r2(v); q.formaFechada = $('fxForma').value; q.fechadoEm = hojeISO();
          aplica();
          setTimeout(function(){ abrirPagamento(q.id, true); }, 250);
        }}]});
      return;
    }
  }
  if(st==='orcamento' || st==='cancelado'){
    if(DB.pagosDe(q.id).length){ toast('Este serviço já tem pagamentos. Exclua os pagamentos antes.','err'); return; }
    delete q.valorFechado; delete q.formaFechada; delete q.fechadoEm;
  }
  aplica();
}
function ajustarFechado(id){
  var q = DB.getQ(id);
  abrirModal({ titulo:'Valor fechado', html:'<div class="lbl">Valor combinado com o cliente</div><input class="inp big" id="vfIn" inputmode="decimal" value="'+numCampo(q.valorFechado)+'">',
    botoes:[{txt:'Cancelar',cls:'btn-sec'},{txt:'Salvar',cls:'btn-gold',fn:function(){ var v=parseNum($('vfIn').value); if(!(v>0)) return false; q.valorFechado=r2(v); DB.sv(); renderFicha(); }}]});
}
function excluirOrcamento(id){
  var i = DB.q.findIndex(function(x){ return x.id===id; }); if(i<0) return;
  var q = DB.q[i], pgs = DB.pagosDe(id);
  DB.q.splice(i,1); DB.p = DB.p.filter(function(p){ return p.qId!==id; }); DB.sv();
  irPara('lista');
  toastDesfazer(DB.numQ(q.num)+' excluído'+(pgs.length?' com '+pgs.length+' pagamento(s)':'')+'.', function(){
    DB.q.splice(i,0,q); DB.p = DB.p.concat(pgs); DB.sv(); abrirFicha(id);
  });
}

// ── PAGAMENTOS ───────────────────────────────────────────────
function abrirPagamento(qId, posFechamento){
  var lista = DB.q.filter(function(q){ return q.status!=='cancelado'; }).sort(function(a,b){
    var sa = DB.ativo(a)&&DB.saldo(a)>0 ? 0 : 1, sb = DB.ativo(b)&&DB.saldo(b)>0 ? 0 : 1;
    return sa-sb || (b.num-a.num);
  });
  if(!lista.length){ toast('Ainda não há orçamentos. Faça um orçamento primeiro.','err'); return; }
  var q0 = qId ? DB.getQ(qId) : (lista.find(function(q){ return DB.ativo(q)&&DB.saldo(q)>0; })||lista[0]);
  var sug = q0 ? Math.max(DB.saldo(q0),0) : 0;
  if(q0 && posFechamento && q0.entradaPct>0 && q0.entradaPct<100 && /Entrada/.test(q0.formaFechada||'')) sug = r2(DB.valorCombinado(q0)*q0.entradaPct/100);
  abrirModal({ titulo:posFechamento?'💵 Recebeu algum valor agora?':'💵 Registrar pagamento',
    html:'<div class="lbl">Serviço</div><select class="inp" id="pgQ" onchange="_pgTrocaQ()">'
        + lista.map(function(q){ var s=DB.saldo(q); return '<option value="'+q.id+'"'+(q0&&q.id===q0.id?' selected':'')+'>'+esc(q.cli)+' — '+DB.numQ(q.num)+(DB.ativo(q)?' (falta '+fm(Math.max(s,0))+')':' (orçamento)')+'</option>'; }).join('')
      + '</select><div id="pgInfo" class="muted mt4"></div>'
      + '<div class="lbl">Valor recebido</div><input class="inp big" id="pgV" inputmode="decimal" value="'+numCampo(sug)+'" placeholder="R$" oninput="_pgExt()"><div id="pgExt" class="muted ext"></div>'
      + '<div class="lbl">Forma</div><div class="seg wrap" id="pgF">'+FORMAS.map(function(f,i){ return '<button type="button" class="'+(i===0?'on':'')+'" onclick="_pgForma(this)">'+f+'</button>'; }).join('')+'</div>'
      + '<div class="g2"><div><div class="lbl">Data</div><input class="inp" type="date" id="pgD" value="'+hojeISO()+'"></div>'
      + '<div><div class="lbl">Tipo</div><select class="inp" id="pgT"><option value="entrada">Entrada</option><option value="parcial" selected>Parcial</option><option value="quitacao">Quitação</option></select></div></div>'
      + '<div class="lbl">Observação (opcional)</div><input class="inp" id="pgO" placeholder="Ex.: 2ª parcela">'
      + '<label class="sw-row"><span>Gerar recibo em PDF</span><input type="checkbox" id="pgRec" checked><i class="sw"></i></label>',
    botoes:[{txt:posFechamento?'Agora não':'Cancelar',cls:'btn-sec'},{txt:'Registrar',cls:'btn-gold',fn:_pgSalvar}] });
  _pgTrocaQ(true);
}
function _pgForma(b){ b.parentNode.querySelectorAll('button').forEach(function(x){ x.classList.remove('on'); }); b.classList.add('on'); }
function _pgExt(){ var v=parseNum($('pgV').value); $('pgExt').textContent = v>0 ? extenso(v) : ''; _pgTipoAuto(); }
function _pgTipoAuto(){
  var q = DB.getQ($('pgQ').value); if(!q) return;
  var v = parseNum($('pgV').value), s = DB.ativo(q) ? DB.saldo(q) : DB.valorCombinado(q);
  $('pgT').value = DB.pagosDe(q.id).length===0 && v < s-0.009 ? 'entrada' : (v >= s-0.009 ? 'quitacao' : 'parcial');
}
function _pgTrocaQ(inicial){
  var q = DB.getQ($('pgQ').value); if(!q) return;
  var s = DB.saldo(q);
  $('pgInfo').innerHTML = DB.ativo(q) ? 'Combinado '+fm(DB.valorCombinado(q))+' · recebido '+fm(DB.totalPago(q.id))+' · <b>falta '+fm(Math.max(s,0))+'</b>'
    : '⚠️ Ainda está como orçamento. Ao registrar, ele passa para <b>Fechado</b> pelo valor do projeto.';
  if(!inicial) $('pgV').value = numCampo(Math.max(s,0));
  _pgExt();
}
function _pgSalvar(){
  var q = DB.getQ($('pgQ').value), v = parseNum($('pgV').value);
  if(!q){ toast('Escolha o serviço','err'); return false; }
  if(!(v>0)){ toast('Coloque o valor recebido','err'); return false; }
  var forma = ($('pgF').querySelector('.on')||{}).textContent || '';
  if(!DB.ativo(q)){ q.status='aprovado'; q.valorFechado = r2(q.total); q.formaFechada = forma; q.fechadoEm = hojeISO(); }
  var dup = DB.p.find(function(p){ return p.qId===q.id && r2(p.valor)===r2(v) && p.data===$('pgD').value && p.forma===forma; });
  if(dup && !_pgConfirmDup){ _pgConfirmDup = true; toast('Já existe um pagamento igual neste dia. Toque em Registrar de novo para confirmar.','err'); return false; }
  _pgConfirmDup = false;
  var p = { id:uid(), qId:q.id, cliId:q.cliId, cli:q.cli, data:$('pgD').value||hojeISO(), valor:r2(v), forma:forma,
    tipo:$('pgT').value, obs:$('pgO').value.trim(), rec:null, criadoEm:new Date().toISOString() };
  DB.p.push(p); DB.sv();
  var querRecibo = $('pgRec').checked;
  toast('Pagamento de '+fm(v)+' registrado');
  setTimeout(function(){
    if(_pag==='ficha') renderFicha(); else if(_pag==='home') renderHome(); else if(_pag==='cli') renderClientes();
    if(querRecibo) gerarPDFRecibo(p.id);
  }, 50);
}
var _pgConfirmDup = false;
function excluirPagamento(pid){
  var i = DB.p.findIndex(function(p){ return p.id===pid; }); if(i<0) return;
  var p = DB.p.splice(i,1)[0]; DB.sv(); renderFicha();
  toastDesfazer('Pagamento de '+fm(p.valor)+' excluído.', function(){ DB.p.splice(i,0,p); DB.sv(); renderFicha(); });
}
function abrirRecebimentos(){
  var mes = mesAtual();
  var l = DB.p.filter(function(p){ return String(p.data).slice(0,7)===mes; }).sort(function(a,b){ return String(b.data).localeCompare(String(a.data)); });
  var tot = r2(l.reduce(function(s,p){ return s+(+p.valor||0); },0));
  var porForma = {};
  l.forEach(function(p){ porForma[p.forma||'—'] = r2((porForma[p.forma||'—']||0)+p.valor); });
  abrirModal({ titulo:'💵 Recebido em '+MESES[new Date().getMonth()], wide:true,
    html:'<div class="rs-tot"><span>Total</span><b>'+fm(tot)+'</b></div>'
      + Object.keys(porForma).map(function(f){ return '<div class="rs-l sm"><span>'+esc(f)+'</span><b>'+fm(porForma[f])+'</b></div>'; }).join('')
      + '<div class="pg-list mt8">'+(l.length?l.map(function(p){ return '<div class="pg-row" onclick="fecharModal();'+(p.qId?'abrirFicha(\''+p.qId+'\')':'')+'"><div><b>'+fm(p.valor)+'</b> <span class="muted">'+isoBR(p.data)+' · '+esc(p.forma)+'</span><small>'+esc(p.cli)+'</small></div><span class="chev">›</span></div>'; }).join(''):'<div class="vazio">Nenhum pagamento neste mês.</div>')+'</div>' });
}

// ── CLIENTES ─────────────────────────────────────────────────
var _cliBusca = '';
function renderClientes(){
  var w = $('pgCli');
  var l = DB.c.slice();
  if(_cliBusca){ var b = slug(_cliBusca); l = l.filter(function(c){ return slug(c.nome+' '+c.tel).indexOf(b)>=0 || soDigitos(c.tel).indexOf(soDigitos(_cliBusca)||'#')>=0; }); }
  l.sort(function(a,b){ return a.nome.localeCompare(b.nome,'pt-BR'); });
  var h = '<div class="pg-hdr row sb"><div><div class="pg-tit">Clientes</div><div class="pg-sub">'+DB.c.length+' cadastrados</div></div><button class="btn btn-sec sm" onclick="editarCliente()">+ Cliente</button></div>'
    + '<input class="inp busca" placeholder="🔍 Buscar cliente" value="'+esc(_cliBusca)+'" oninput="_cliBusca=this.value;renderClientes();var e=document.querySelector(\'#pgCli .busca\');e.focus();e.setSelectionRange(e.value.length,e.value.length)">';
  h += l.length ? '<div class="card p0">'+l.map(function(c){
      var qs = DB.q.filter(function(q){ return q.cliId===c.id; });
      var sal = r2(qs.filter(DB.ativo).reduce(function(s,q){ return s+Math.max(DB.saldo(q),0); },0));
      return '<div class="lin" onclick="abrirCliente(\''+c.id+'\')"><div class="lin-l"><span class="av">'+_ini(c.nome)+'</span><div><b>'+esc(c.nome)+'</b><small>'+esc(foneBR(c.tel)||'sem telefone')+' · '+qs.length+' orçamento'+(qs.length===1?'':'s')+'</small></div></div>'
        + '<div class="lin-r">'+(sal>0.009?'<small class="red">falta '+fm(sal)+'</small>':'')+'<span class="chev">›</span></div></div>';
    }).join('')+'</div>' : '<div class="card vazio">Nenhum cliente encontrado.</div>';
  h += '<div class="pad-b"></div>';
  w.innerHTML = h;
}
function abrirCliente(id){
  var c = DB.getC(id); if(!c) return;
  var qs = DB.q.filter(function(q){ return q.cliId===c.id; }).sort(function(a,b){ return b.num-a.num; });
  var comb = r2(qs.filter(DB.ativo).reduce(function(s,q){ return s+DB.valorCombinado(q); },0));
  var pago = r2(DB.p.filter(function(p){ return p.cliId===c.id; }).reduce(function(s,p){ return s+(+p.valor||0); },0));
  abrirModal({ titulo:'👤 '+c.nome, wide:true,
    html:'<div class="muted">'+esc(foneBR(c.tel)||'sem telefone')+(c.end?' · '+esc(c.end):'')+'</div>'
      + (c.obs?'<div class="pre mt8">'+esc(c.obs)+'</div>':'')
      + '<div class="kpis mt8">'+_kpi('🤝','Serviços fechados',fm0(comb),'')+_kpi('💵','Já pagou',fm0(pago),'')+_kpi('⏳','Falta',fm0(Math.max(comb-pago,0)),'',comb-pago>0.009)+'</div>'
      + '<div class="card p0 mt8">'+(qs.length?qs.map(function(q){ return _linhaQ(q).replace('onclick="','onclick="fecharModal();'); }).join(''):'<div class="vazio">Nenhum orçamento.</div>')+'</div>'
      + '<div class="g2 mt8">'+(c.tel?'<a class="btn btn-sec" href="https://wa.me/'+waNum(c.tel)+'" target="_blank">💬 WhatsApp</a>':'<span></span>')+'<button class="btn btn-sec" onclick="fecharModal();setTimeout(function(){editarCliente(\''+c.id+'\')},50)">✏️ Editar dados</button></div>',
    botoes:[{txt:'Fechar',cls:'btn-sec'},{txt:'➕ Novo orçamento',cls:'btn-gold',fn:function(){ ORC = novoOrcVazio(); ORC.cliId=c.id; ORC.cli=c.nome; ORC.tel=c.tel; ORC.end=c.end; _rascSalvar(); irPara('orc'); }}] });
}
function editarCliente(id){
  var c = id ? DB.getC(id) : { nome:'', tel:'', end:'', obs:'' };
  abrirModal({ titulo:id?'Editar cliente':'Novo cliente',
    html:'<div class="lbl">Nome</div><input class="inp" id="ecN" value="'+esc(c.nome)+'">'
      + '<div class="lbl">Telefone / WhatsApp</div><input class="inp" id="ecT" inputmode="tel" value="'+esc(c.tel)+'">'
      + '<div class="lbl">Endereço</div><input class="inp" id="ecE" value="'+esc(c.end)+'">'
      + '<div class="lbl">Observações</div><textarea class="inp" id="ecO" rows="3">'+esc(c.obs||'')+'</textarea>',
    botoes:[{txt:'Cancelar',cls:'btn-sec'},{txt:'Salvar',cls:'btn-gold',fn:function(){
      var n = $('ecN').value.trim(); if(!n){ toast('Coloque o nome','err'); return false; }
      if(!id){ c = { id:uid(), criadoEm:hojeISO() }; DB.c.push(c); }
      var nomeAntigo = c.nome;
      c.nome = n; c.tel = $('ecT').value.trim(); c.end = $('ecE').value.trim(); c.obs = $('ecO').value.trim();
      // mantém o nome igual nos orçamentos e pagamentos dele
      if(id && nomeAntigo!==n){ DB.q.forEach(function(q){ if(q.cliId===c.id) q.cli=n; }); DB.p.forEach(function(p){ if(p.cliId===c.id) p.cli=n; }); }
      DB.sv(); renderClientes(); toast('Cliente salvo');
    }}]});
}
