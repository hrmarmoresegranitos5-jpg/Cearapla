// ════════════════════════════════════════════════════════════
// CEARÁ PLANEJADOS — banco de dados local (DB)
//   DB.q = orçamentos/serviços   DB.c = clientes   DB.p = pagamentos
// ════════════════════════════════════════════════════════════

var DB_KEY = 'cp2_db';
var BK_KEY = 'cp2_ultimo_backup';

var STATUS = {
  orcamento: { txt:'Orçamento',     cor:'#9aa0a6', ic:'📝' },
  aprovado:  { txt:'Fechado',       cor:'#C9A84C', ic:'🤝' },
  producao:  { txt:'Em produção',   cor:'#60a5fa', ic:'🪚' },
  instalado: { txt:'Entregue',      cor:'#4ade80', ic:'✅' },
  cancelado: { txt:'Não fechou',    cor:'#f87171', ic:'✖️' }
};
var FORMAS = ['Pix','Dinheiro','Cartão de crédito','Cartão de débito','Transferência','Boleto','Cheque'];

var DB = {
  q: [], c: [], p: [], m: [], _seq: { q:1, r:1 },

  load: function(){
    var d = {};
    try{ d = JSON.parse(localStorage.getItem(DB_KEY)||'{}') || {}; }catch(e){ d = {}; }
    DB.q = d.q || []; DB.c = d.c || []; DB.p = d.p || []; DB.m = d.m || [];
    DB._seq = d.seq || { q:1, r:1 };
  },
  sv: function(){
    try{
      localStorage.setItem(DB_KEY, JSON.stringify({ q:DB.q, c:DB.c, p:DB.p, m:DB.m, seq:DB._seq, v:1 }));
      return true;
    }catch(e){
      toast('⚠️ Não foi possível salvar: memória do aparelho cheia. Faça uma cópia de segurança.','err');
      return false;
    }
  },

  // numeração sequencial (ORC-0001 / REC-0001). peek=true só consulta
  seq: function(tipo, peek){
    var n = DB._seq[tipo] || 1;
    if(!peek){ DB._seq[tipo] = n+1; }
    return n;
  },
  setSeq: function(tipo, n){ DB._seq[tipo] = n; DB.sv(); },
  numQ: function(n){ return 'ORC-' + String(n).padStart(4,'0'); },
  numR: function(n){ return 'REC-' + String(n).padStart(4,'0'); },

  getQ: function(id){ return DB.q.find(function(x){ return x.id===id; }) || null; },
  getC: function(id){ return DB.c.find(function(x){ return x.id===id; }) || null; },

  // cria/atualiza cliente pelo nome+telefone (sempre salva — sem perguntar)
  upsertCliente: function(nome, tel, end, cliId){
    nome = String(nome||'').trim(); if(!nome) return null;
    var c = cliId ? DB.getC(cliId) : null;
    if(!c){
      var dt = soDigitos(tel);
      c = DB.c.find(function(x){
        if(dt && soDigitos(x.tel)===dt) return true;
        return slug(x.nome)===slug(nome) && (!dt || !soDigitos(x.tel));
      }) || null;
    }
    if(!c){ c = { id:uid(), nome:nome, tel:tel||'', end:end||'', obs:'', criadoEm:hojeISO() }; DB.c.push(c); }
    else { c.nome = nome; if(tel) c.tel = tel; if(end) c.end = end; }
    return c;
  },

  // ── dinheiro ────────────────────────────────────────────────
  pagosDe: function(qId){ return DB.p.filter(function(p){ return p.qId===qId; }); },
  totalPago: function(qId){ return r2(DB.pagosDe(qId).reduce(function(s,p){ return s+(+p.valor||0); },0)); },
  // valor combinado: se fechou, o valor fechado; senão o valor do projeto
  valorCombinado: function(q){ return r2(q.valorFechado!=null ? q.valorFechado : q.total); },
  saldo: function(q){ return r2(DB.valorCombinado(q) - DB.totalPago(q.id)); },
  ativo: function(q){ return q.status==='aprovado' || q.status==='producao' || q.status==='instalado'; },

  // ── cópia de segurança ─────────────────────────────────────
  exportar: function(){
    var data = { app:'ceara-gestao', versao:1, exportadoEm:new Date().toISOString(), db:{ q:DB.q, c:DB.c, p:DB.p, m:DB.m, seq:DB._seq }, cfg:CFG };
    var blob = new Blob([JSON.stringify(data)], {type:'application/json'});
    var nome = 'ceara-gestao-copia-' + hojeISO() + '.json';
    localStorage.setItem(BK_KEY, hojeISO());
    compartilharArquivo(blob, nome, 'Cópia de segurança — Ceará Planejados');
    toast('Cópia pronta! Guarde o arquivo.');
    if(typeof renderHome==='function') renderHome();
  },

  importar: function(inp){
    var f = inp.files && inp.files[0]; if(!f) return;
    var rd = new FileReader();
    rd.onload = function(){
      inp.value = '';
      var d = null; try{ d = JSON.parse(rd.result); }catch(e){}
      if(d && d.app==='ceara-gestao' && d.db) return DB._importarNovo(d);
      if(d && d.app==='cearapla' && Array.isArray(d.orcamentos)) return DB._importarAntigo(d);
      toast('Esse arquivo não é uma cópia deste app.','err');
    };
    rd.readAsText(f);
  },

  _importarNovo: function(d){
    abrirModal({ titulo:'Recuperar esta cópia?',
      html:'<p>Hoje o aparelho tem <b>'+DB.q.length+'</b> orçamentos e <b>'+DB.c.length+'</b> clientes. A cópia tem <b>'+(d.db.q||[]).length+'</b> orçamentos e <b>'+(d.db.c||[]).length+'</b> clientes.</p><p>O que está no aparelho será trocado pela cópia.</p>',
      botoes:[{txt:'Cancelar',cls:'btn-sec'},{txt:'Sim, recuperar',cls:'btn-gold',fn:function(){
        DB.q = d.db.q||[]; DB.c = d.db.c||[]; DB.p = d.db.p||[]; DB.m = d.db.m||[]; DB._seq = d.db.seq||{q:1,r:1};
        if(d.cfg){ try{ localStorage.setItem(CFG_KEY, JSON.stringify(d.cfg)); loadCFG(); }catch(e){} }
        DB.sv(); irPara('home'); toast('Cópia recuperada!');
      }}]});
  },

  // cópia do app antigo (cearapla) — a importação fica em cp-importar.js
  _importarAntigo: function(d){
    var orcs = d.orcamentos||[], recs = d.comprovantes||[];
    abrirModal({ titulo:'Trazer dados do app antigo?',
      html:'<p>A cópia tem <b>'+orcs.length+'</b> orçamentos e <b>'+recs.length+'</b> comprovantes do app antigo. Eles serão <b>somados</b> ao que já está aqui (nada é apagado, e o que já foi trazido não repete).</p>',
      botoes:[{txt:'Cancelar',cls:'btn-sec'},{txt:'Trazer',cls:'btn-gold',fn:function(){
        var r = importarCearapla(d); DB.sv(); irPara('home');
        toast(r.q+' orçamentos e '+r.p+' pagamentos trazidos do app antigo.');
      }}]});
  }
};
