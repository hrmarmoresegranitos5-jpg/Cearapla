// ════════════════════════════════════════════════════════════
// CEARÁ PLANEJADOS — trazer os dados dos apps antigos
//   • App de orçamentos/PDF (repo "Cearapla"): localStorage cp_orcamentos_v1,
//     cp_comprovantes_v1, cp_modelos_v1 (ou o arquivo de cópia cearapla-copia-….json)
//   • App de vidraçaria (repo "Ceara"): IndexedDB "CearPlanejados"
//     (orcamentos, clientes, financeiro)
// Como todos ficam no mesmo endereço do GitHub Pages, este app consegue ler
// os dados direto do aparelho — sem precisar exportar nada.
// Nada é apagado nos apps antigos, e o que já foi trazido não repete.
// ════════════════════════════════════════════════════════════

var IMP_KEY = 'cp2_importacao';   // { cearapla:'2026-..', ceara:'2026-..', ignorar:true }
function _impEstado(){ try{ return JSON.parse(localStorage.getItem(IMP_KEY)||'{}')||{}; }catch(e){ return {}; } }
function _impMarca(k){ var e=_impEstado(); e[k]=hojeISO(); localStorage.setItem(IMP_KEY, JSON.stringify(e)); }

// ── App de orçamentos/PDF (Cearapla) ─────────────────────────
function lerCearaplaLocal(){
  var ler = function(k){ try{ return JSON.parse(localStorage.getItem(k)||'[]')||[]; }catch(e){ return []; } };
  var d = { app:'cearapla', orcamentos:ler('cp_orcamentos_v1'), comprovantes:ler('cp_comprovantes_v1'), modelos:ler('cp_modelos_v1') };
  return (d.orcamentos.length || d.comprovantes.length || d.modelos.length) ? d : null;
}
function importarCearapla(d){
  var orcs = d.orcamentos||[], recs = d.comprovantes||[], mapa = {}, nQ = 0, nP = 0, nM = 0, maxNum = 0;
  orcs.forEach(function(o){
    var num = +o.numero || 0; if(num>maxNum) maxNum = num;
    var jaTem = DB.q.find(function(x){ return x.origem==='cearapla' && x.numAntigo===num; });
    if(jaTem){ mapa[String(num).padStart(4,'0')] = jaTem; return; }
    var c = DB.upsertCliente(o.cliente, o.telefone||'');
    var itens = (o.itens||[]).map(function(it){
      var linhas = String(it.desc||'').split('\n');
      return { id:uid(), cat:'avulso', titulo:linhas[0].slice(0,90)||'Item', descCli:linhas.slice(1).join(' ').trim(), qtd:1, unit:r2(it.valor), valor:r2(it.valor),
        det:[{nome:'Valor do app antigo', valor:r2(it.valor)}], dados:{ nome:linhas[0].slice(0,90), obs:linhas.slice(1).join('\n'), qtd:1, unit:r2(it.valor) } };
    });
    var bruto = r2(o.bruto || itens.reduce(function(s,i){return s+i.valor;},0));
    var q = {
      id:uid(), num:(num && !DB.q.some(function(x){ return x.num===num; })) ? num : null, origem:'cearapla', numAntigo:num, data:o.dataISO||hojeISO(),
      cliId:c?c.id:null, cli:o.cliente||'', tel:o.telefone||'', end:'',
      itens:itens, km:0, ajuste:0, total:bruto, descVista:+o.pct||0, vista:r2(o.liquido||bruto),
      maxParc:CFG.com.maxParc, entradaPct:CFG.com.entradaPct, validadeDias:+o.validadeDias||7, prazoDias:CFG.com.prazoDias,
      mostrarVista:true, mostrarValorItem:true, garantia:o.garantia||CFG.com.garantia,
      obs:[o.pagto?'Pagamento: '+o.pagto:'', o.prazo?'Prazo: '+o.prazo:''].filter(Boolean).join('\n'),
      nota:'Trazido do app antigo de orçamentos (nº '+String(num).padStart(4,'0')+').',
      status:'orcamento', criadoEm:o.dataISO||hojeISO()
    };
    DB.q.push(q); mapa[String(num).padStart(4,'0')] = q; nQ++;
  });
  recs.forEach(function(r){
    if(DB.p.find(function(x){ return x.origem==='cearapla' && x.numAntigo===r.numero; })) return;
    var q = r.orc ? mapa[r.orc] : null;
    if(q && q.status==='orcamento'){ q.status='aprovado'; q.valorFechado = r2(r.total||q.total); q.fechadoEm = r.dataISO||hojeISO(); }
    var c = q ? DB.getC(q.cliId) : DB.upsertCliente(r.cliente, '');
    DB.p.push({ id:uid(), origem:'cearapla', numAntigo:r.numero, qId:q?q.id:null, cliId:c?c.id:null, cli:r.cliente,
      data:r.dataISO||hojeISO(), valor:r2(r.valor), forma:r.forma||'', tipo:/quit/i.test(r.tipo||'')?'quitacao':/entrada/i.test(r.tipo||'')?'entrada':'parcial',
      obs:[r.servico, r.obs].filter(Boolean).join(' · '), rec:null, criadoEm:(r.dataISO||hojeISO())+'T12:00:00' });
    nP++;
  });
  if(maxNum >= (DB._seq.q||1)) DB._seq.q = maxNum+1;
  (d.modelos||[]).forEach(function(m){
    if(DB.m.find(function(x){ return x.nome===m.nome && x.desc===m.desc; })) return;
    DB.m.push({ id:uid(), nome:m.nome, desc:m.desc||'', valor:r2(m.valor) }); nM++;
  });
  _numerarSemNumero();
  return { q:nQ, p:nP, m:nM };
}

// ── App de vidraçaria (Ceara) — IndexedDB ────────────────────
function lerCearaIDB(){
  return new Promise(function(ok){
    if(!window.indexedDB) return ok(null);
    var existe = indexedDB.databases ? indexedDB.databases().then(function(l){ return l.some(function(x){ return x.name==='CearPlanejados'; }); }) : Promise.resolve(true);
    existe.then(function(tem){
      if(!tem) return ok(null);
      var req = indexedDB.open('CearPlanejados');
      req.onupgradeneeded = function(e){ try{ e.target.transaction.abort(); }catch(x){} };
      req.onerror = function(){ ok(null); };
      req.onsuccess = function(e){
        var db = e.target.result, out = {}, lojas = ['orcamentos','clientes','financeiro'].filter(function(n){ return db.objectStoreNames.contains(n); });
        if(!lojas.length){ db.close(); return ok(null); }
        var tx = db.transaction(lojas, 'readonly'), falta = lojas.length;
        lojas.forEach(function(n){
          var r = tx.objectStore(n).getAll();
          r.onsuccess = function(){ out[n] = r.result||[]; if(--falta===0){ db.close(); ok(out); } };
          r.onerror = function(){ out[n] = []; if(--falta===0){ db.close(); ok(out); } };
        });
      };
    }).catch(function(){ ok(null); });
  });
}
function _snapParaItem(s, resultado, qtd){
  var a = s.accs||{}, t = s.tipo;
  var pux = a.puxador ? (t==='correr' ? (s.puxadoresCorrerQtd||1) : (s.puxadoresQtd||1)) : 0;
  var d = { tipo:t, L:+s.larg||0, A:+s.alt||0, vidro:s.vidroKey||s.vidro, qtd:qtd||1,
    folhas: t==='pivotante' ? (s.pivFolhas||1) : t==='correr' ? (s.folhasCorrer||2) : t==='janela' ? (s.janelaFolhas||2) : 1,
    kit:s.kitPivotante||'comum', kitCor:s.kitCor||'branco', puxador:pux, mola:s.molaQtd||0, fixador:a.fixador?1:0,
    fixoL:s.temFixo?(s.fixoLarg||0):0, bandH:s.temBandeirola?(s.bandH||0):0, boxTipo:s.boxTipo||'conv', LB:s.largB||80,
    fixacao:a.colado?'colado':'botoes', recorte:a.recorte?1:0, fixVidro:s.fixacaoVidro||'pu', supCanto:s.qtdSuporteCanto||0, supCentro:s.qtdSuporteCentro||0 };
  var it = calcVid(d);
  if(!it || it.erro){ var tl = porId(VID_TIPOS, t)||{nome:'Vidro'}; it = { cat:'vid', titulo:tl.nome, descCli:d.L+' × '+d.A+' cm', qtd:d.qtd, dados:d, det:[] }; }
  // mantém o valor que foi passado ao cliente no app antigo
  if(resultado && resultado.total>0){
    it.unit = r2(resultado.total); it.valor = r2(resultado.total*(qtd||1));
    it.det = (resultado.linhas||[]).filter(function(l){ return !/^Frete/.test(l.nome) && l.valor; }).map(function(l){ return {nome:l.nome, valor:r2(l.valor)}; });
  }
  it.id = uid();
  return it;
}
function importarCeara(d){
  var nQ = 0, nP = 0, nC = 0, mapaCli = {};
  (d.clientes||[]).forEach(function(c){
    var antes = DB.c.length;
    var n = DB.upsertCliente(c.nome, c.fone||'', c.endereco||c.end||'');
    if(n){ mapaCli[c.id] = n; if(c.obs && !n.obs) n.obs = c.obs; }
    if(DB.c.length>antes) nC++;
  });
  var stMap = { pendente:'orcamento', aprovado:'aprovado', executado:'instalado', cancelado:'cancelado', recusado:'cancelado' };
  (d.orcamentos||[]).forEach(function(o){
    if(DB.q.find(function(x){ return x.origem==='ceara' && x.idAntigo===o.id; })) return;
    var itens = o.tipo==='multi' ? (o.itens||[]).map(function(it){ return _snapParaItem(it.snap||{}, it.resultado, it.qty||1); })
                                 : [ _snapParaItem(o, o.resultado, o.qty||1) ];
    if(!itens.length) return;
    var c = (o.clienteId && mapaCli[o.clienteId]) || DB.upsertCliente(o.clienteNome||'Cliente sem nome', o.clienteFone||'');
    var total = r2(itens.reduce(function(s,i){ return s+i.valor; },0));
    var data = String(o.criadoEm||hojeISO()).slice(0,10);
    var desc = o.descontoManualPct!=null ? +o.descontoManualPct : CFG.com.descVista;
    var q = { id:uid(), num:null, origem:'ceara', idAntigo:o.id, data:data, cliId:c?c.id:null, cli:c?c.nome:(o.clienteNome||''), tel:o.clienteFone||(c&&c.tel)||'', end:'',
      itens:itens, km:+o.km||0, ajuste:0, total:total, descVista:desc, vista:r2(total*(1-desc/100)),
      maxParc:CFG.com.maxParc, entradaPct:CFG.com.entradaPct, validadeDias:CFG.com.validadeDias, prazoDias:CFG.com.prazoDias,
      mostrarVista:true, mostrarValorItem:true, garantia:CFG.com.garantia, obs:CFG.com.obsPadrao,
      nota:'Trazido do app de vidraçaria.', status:stMap[o.status]||'orcamento', criadoEm:o.criadoEm||hojeISO() };
    if(DB.ativo(q)){ q.valorFechado = r2(o.valorFechado!=null ? o.valorFechado : total); q.fechadoEm = data; }
    DB.q.push(q); nQ++;
    var conta = (d.financeiro||[]).find(function(f){ return f.orcamentoId===o.id; });
    if(conta && +conta.valorRecebido>0){
      if(!DB.ativo(q)){ q.status='aprovado'; q.valorFechado = r2(conta.valor||total); q.fechadoEm = data; }
      DB.p.push({ id:uid(), origem:'ceara', qId:q.id, cliId:q.cliId, cli:q.cli, data:String(conta.atualizadoEm||conta.criadoEm||data).slice(0,10),
        valor:r2(conta.valorRecebido), forma:conta.forma||'', tipo:+conta.valorRecebido>=+conta.valor?'quitacao':'parcial', obs:'Recebido no app de vidraçaria', rec:null, criadoEm:conta.atualizadoEm||conta.criadoEm||data });
      nP++;
    }
  });
  _numerarSemNumero();
  return { q:nQ, p:nP, c:nC };
}

// dá número (ORC-xxxx) aos orçamentos trazidos, na ordem da data
function _numerarSemNumero(){
  DB.q.filter(function(q){ return !q.num; }).sort(function(a,b){ return String(a.data).localeCompare(String(b.data)); })
    .forEach(function(q){ q.num = DB.seq('q'); });
}

// ── aviso na tela inicial ────────────────────────────────────
var _impAchado = null;
function checarAppsAntigos(){
  var est = _impEstado(); if(est.ignorar) return;
  var achado = { cearapla:null, ceara:null };
  if(!est.cearapla) achado.cearapla = lerCearaplaLocal();
  (est.ceara ? Promise.resolve(null) : lerCearaIDB()).then(function(r){
    if(r && ((r.orcamentos||[]).length || (r.clientes||[]).length)) achado.ceara = r;
    if(!achado.cearapla && !achado.ceara) return;
    _impAchado = achado;
    var el = $('impAviso'); if(!el) return;
    var partes = [];
    if(achado.cearapla) partes.push('<b>'+achado.cearapla.orcamentos.length+'</b> orçamentos e <b>'+achado.cearapla.comprovantes.length+'</b> comprovantes do app de orçamentos');
    if(achado.ceara) partes.push('<b>'+(achado.ceara.orcamentos||[]).length+'</b> orçamentos e <b>'+(achado.ceara.clientes||[]).length+'</b> clientes do app de vidraçaria');
    el.innerHTML = '<div class="alerta azul">📦 Encontrei neste aparelho '+partes.join(' e ')+'. Quer trazer tudo para cá?'
      + '<div class="g2 mt8"><button class="btn btn-gold" onclick="importarAppsAntigos()">Trazer agora</button><button class="btn btn-ghost" onclick="_impIgnorar()">Agora não</button></div></div>';
  });
}
function importarAppsAntigos(){
  var a = _impAchado||{}, msg = [];
  if(a.cearapla){ var r1 = importarCearapla(a.cearapla); _impMarca('cearapla'); msg.push(r1.q+' orçamentos e '+r1.p+' pagamentos do app de orçamentos'+(r1.m?' ('+r1.m+' itens guardados)':'')); }
  if(a.ceara){ var r2_ = importarCeara(a.ceara); _impMarca('ceara'); msg.push(r2_.q+' orçamentos e '+r2_.c+' clientes do app de vidraçaria'); }
  DB.sv(); _impAchado = null; renderHome();
  abrirModal({ titulo:'✅ Dados trazidos', html:'<p>'+msg.join('<br>')+'</p><p class="muted">Os apps antigos continuam como estavam. Confira os preços em Ajustes antes de mandar orçamentos novos.</p>' });
}
function _impIgnorar(){ var e=_impEstado(); e.ignorar=true; localStorage.setItem(IMP_KEY, JSON.stringify(e)); $('impAviso').innerHTML=''; toast('Tudo bem. Dá para trazer depois em Ajustes → Dados.'); }
function importarAppsAntigosManual(){
  var e=_impEstado(); delete e.ignorar; delete e.cearapla; delete e.ceara; localStorage.setItem(IMP_KEY, JSON.stringify(e));
  irPara('home'); toast('Procurando dados dos apps antigos…');
}
