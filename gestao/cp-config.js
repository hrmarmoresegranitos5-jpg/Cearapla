// ════════════════════════════════════════════════════════════
// CEARÁ PLANEJADOS — configuração (CFG) com padrões + ajustes salvos
// Tudo que é preço fica aqui e é editável em "Ajustes" dentro do app.
// ════════════════════════════════════════════════════════════

var CFG_KEY = 'cp2_cfg';

var CFG_DEF = {
  emp: {
    nome: 'Ceará Planejados',
    tagline: 'Vidraçaria · Marcenaria · Serralheria',
    end: 'Av. Joaquim Ribeiro, nº 398, Centro',
    cidade: 'Pilão Arcado - BA',
    tel: '(74) 99963-3270',
    ig: '',
    cnpj: '',
    pix: '',
    logo: ''
  },
  com: {
    descVista: 10,        // % de desconto para pagamento à vista
    maxParc: 10,          // parcelas sem juros no cartão
    entradaPct: 50,       // % de entrada sugerida
    validadeDias: 15,
    prazoDias: 30,        // prazo de entrega (dias úteis após aprovação e medição)
    freteGratisKm: 20,
    fretePorKm: 3,
    mostrarVista: true,
    mostrarValorItem: true,
    garantia: 'Garantia de 1 ano contra defeitos de fabricação e montagem. Ferragens com garantia do fabricante.',
    obsPadrao: 'Medidas sujeitas a conferência na medição final. Valores válidos até a data de validade deste orçamento.'
  },
  precosConferidos: false,

  // ── MARCENARIA ── preço de venda por m² de chapa (já com mão de obra)
  chapas: [
    { id:'mdf_br15', nome:'MDF Branco 15mm',              preco:180 },
    { id:'mdf_br18', nome:'MDF Branco 18mm',              preco:210 },
    { id:'mdf_cor15', nome:'MDF Cor/Amadeirado 15mm',     preco:240 },
    { id:'mdf_cor18', nome:'MDF Cor/Amadeirado 18mm',     preco:270 },
    { id:'mdp_br15', nome:'MDP Branco 15mm',              preco:150 }
  ],
  fundos: [
    { id:'hdf3', nome:'Fundo HDF 3mm',   preco:45 },
    { id:'mdf6', nome:'Fundo MDF 6mm',   preco:80 },
    { id:'nenhum', nome:'Sem fundo',     preco:0 }
  ],
  perdaChapa: 10,         // % de perda/aproveitamento
  acessMarc: [
    { id:'dobradica', nome:'Dobradiça com amortecedor', preco:18, un:'un', auto:'dobradica' },
    { id:'corredica', nome:'Corrediça telescópica (par)', preco:45, un:'par', auto:'corredica' },
    { id:'puxador',   nome:'Puxador',                    preco:25, un:'un', auto:'puxador' },
    { id:'perfil',    nome:'Perfil puxador alumínio',    preco:60, un:'m',  auto:null },
    { id:'pe',        nome:'Pé regulável / sapata',      preco:8,  un:'un', auto:null },
    { id:'cabideiro', nome:'Cabideiro (tubo oval)',      preco:35, un:'m',  auto:null },
    { id:'led',       nome:'Fita LED com fonte',         preco:70, un:'m',  auto:null },
    { id:'pistao',    nome:'Pistão a gás (porta basculante)', preco:30, un:'un', auto:null }
  ],
  moveis: [
    { id:'aereo',   nome:'Armário aéreo',           L:120, A:70,  P:35, portas:2, gavetas:0, prat:1 },
    { id:'balcao',  nome:'Balcão / armário inferior', L:120, A:85, P:55, portas:2, gavetas:3, prat:1 },
    { id:'torre',   nome:'Torre quente / paneleiro', L:60, A:220, P:55, portas:3, gavetas:1, prat:3 },
    { id:'roupeiro',nome:'Guarda-roupa',             L:180, A:240, P:55, portas:4, gavetas:3, prat:3 },
    { id:'painel',  nome:'Painel / rack de TV',      L:180, A:180, P:40, portas:2, gavetas:2, prat:1 },
    { id:'gabinete',nome:'Gabinete de banheiro',     L:80,  A:60,  P:45, portas:2, gavetas:0, prat:0 },
    { id:'closet',  nome:'Closet / estante aberta',  L:150, A:240, P:55, portas:0, gavetas:2, prat:5 },
    { id:'outro',   nome:'Outro móvel',              L:100, A:100, P:50, portas:2, gavetas:0, prat:1 }
  ],

  // ── VIDRAÇARIA ── os preços ficam no motor reaproveitado (cp-vid-motor.js, chave 'ceara_cfg')

  // ── SERRALHERIA ──
  serr: [
    { id:'portao',   nome:'Portão de ferro',         un:'m2', preco:450 },
    { id:'portao_al',nome:'Portão de alumínio',      un:'m2', preco:650 },
    { id:'grade',    nome:'Grade de janela',         un:'m2', preco:280 },
    { id:'guarda',   nome:'Guarda-corpo de ferro',   un:'m',  preco:320 },
    { id:'corrimao', nome:'Corrimão',                un:'m',  preco:180 },
    { id:'cobertura',nome:'Estrutura de cobertura',  un:'m2', preco:220 },
    { id:'escada',   nome:'Escada metálica',         un:'un', preco:2500 },
    { id:'outro',    nome:'Outro (serralheria)',     un:'m2', preco:300 }
  ],
  serrExtras: [
    { id:'pintura',  nome:'Pintura (fundo + esmalte)', un:'m2', preco:35 },
    { id:'motor',    nome:'Motor de portão',            un:'un', preco:1400 },
    { id:'fechadura',nome:'Fechadura',                  un:'un', preco:120 },
    { id:'instal',   nome:'Instalação',                 un:'un', preco:0 }
  ]
};

var CFG = {};

function _clone(o){ return JSON.parse(JSON.stringify(o)); }

function loadCFG(){
  var s = {};
  try{ s = JSON.parse(localStorage.getItem(CFG_KEY)||'{}') || {}; }catch(e){ s = {}; }
  CFG = _clone(CFG_DEF);
  ['emp','com'].forEach(function(k){ if(s[k]) for(var x in s[k]) CFG[k][x] = s[k][x]; });
  ['chapas','fundos','acessMarc','moveis','serr','serrExtras'].forEach(function(k){ if(Array.isArray(s[k]) && s[k].length) CFG[k] = s[k]; });
  if(s.perdaChapa!=null) CFG.perdaChapa = s.perdaChapa;
  if(s.precosConferidos) CFG.precosConferidos = true;
}
function saveCFG(){
  try{ localStorage.setItem(CFG_KEY, JSON.stringify(CFG)); }
  catch(e){ toast('Não consegui salvar os ajustes (memória cheia?)','err'); return false; }
  return true;
}
function porId(lista, id){ for(var i=0;i<(lista||[]).length;i++) if(lista[i].id===id) return lista[i]; return null; }

// ════════════════════════════════════════════════════════════
// TELA DE AJUSTES
// ════════════════════════════════════════════════════════════
var _cfgAba = 'empresa';

function renderConfig(){
  var w = $('pgCfg');
  var abas = [['empresa','🏢 Empresa'],['venda','💳 Venda'],['marc','🪚 Marcenaria'],['vid','🪟 Vidraçaria'],['serr','🔩 Serralheria'],['dados','💾 Dados']];
  var h = '<div class="pg-hdr"><div class="pg-tit">Ajustes</div><div class="pg-sub">Preços, dados da empresa e cópia de segurança</div></div>';
  h += '<div class="chips">' + abas.map(function(a){ return '<button class="chip'+(_cfgAba===a[0]?' on':'')+'" onclick="_cfgAba=\''+a[0]+'\';renderConfig()">'+a[1]+'</button>'; }).join('') + '</div>';

  if(_cfgAba==='empresa'){
    var e = CFG.emp;
    h += '<div class="card">'
      + _campo('Nome da empresa','emp.nome',e.nome)
      + _campo('Frase abaixo do nome','emp.tagline',e.tagline)
      + _campo('Endereço','emp.end',e.end)
      + _campo('Cidade - UF','emp.cidade',e.cidade)
      + _campo('Telefone / WhatsApp','emp.tel',e.tel)
      + _campo('Instagram','emp.ig',e.ig,'@...')
      + _campo('CNPJ (se vazio, não aparece)','emp.cnpj',e.cnpj)
      + _campo('Chave Pix (aparece no comprovante)','emp.pix',e.pix)
      + '<div class="lbl">Logo do PDF</div><div class="row g8"><img src="'+(e.logo||'logo.png')+'" style="width:56px;height:56px;border-radius:10px;background:#000;object-fit:contain">'
      + '<button class="btn btn-sec" onclick="$(\'cfgLogoIn\').click()">Trocar logo</button>'
      + (e.logo?'<button class="btn btn-ghost" onclick="CFG.emp.logo=\'\';_logoB64=null;saveCFG();renderConfig()">Usar padrão</button>':'')
      + '<input type="file" id="cfgLogoIn" accept="image/*" hidden onchange="_cfgLogo(this)"></div>'
      + '</div>';
  }
  if(_cfgAba==='venda'){
    var c = CFG.com;
    h += '<div class="card">'
      + '<div class="hint">O valor do projeto é o preço cheio, que pode ser parcelado sem juros no cartão. Quem paga à vista ganha o desconto abaixo.</div>'
      + _campoN('Desconto à vista (%)','com.descVista',c.descVista)
      + _campoN('Parcelas sem juros no cartão (até)','com.maxParc',c.maxParc)
      + _campoN('Entrada sugerida (%)','com.entradaPct',c.entradaPct)
      + _campoN('Validade do orçamento (dias)','com.validadeDias',c.validadeDias)
      + _campoN('Prazo de entrega padrão (dias úteis)','com.prazoDias',c.prazoDias)
      + _campoN('Frete grátis até (km)','com.freteGratisKm',c.freteGratisKm)
      + _campoN('Frete por km acima disso (R$)','com.fretePorKm',c.fretePorKm)
      + _sw('Mostrar o valor à vista no PDF','com.mostrarVista',c.mostrarVista)
      + _sw('Mostrar o valor de cada item no PDF','com.mostrarValorItem',c.mostrarValorItem)
      + '<div class="lbl">Garantia (texto do PDF)</div><textarea class="inp" rows="3" data-cfg="com.garantia">'+esc(c.garantia)+'</textarea>'
      + '<div class="lbl">Observação padrão</div><textarea class="inp" rows="3" data-cfg="com.obsPadrao">'+esc(c.obsPadrao)+'</textarea>'
      + '</div>';
  }
  if(_cfgAba==='marc'){
    h += _aviso();
    h += '<div class="card"><div class="sec">Chapas — preço de venda por m² (com mão de obra)</div>' + _lista('chapas', 'R$/m²') + '</div>';
    h += '<div class="card"><div class="sec">Fundos — por m²</div>' + _lista('fundos', 'R$/m²') + '</div>';
    h += '<div class="card"><div class="sec">Acessórios</div>' + _lista('acessMarc', 'R$', true) + '</div>';
    h += '<div class="card">' + _campoN('Perda de chapa (%)','perdaChapa',CFG.perdaChapa) + '</div>';
  }
  if(_cfgAba==='vid'){
    var VC = VID.cfg();
    h += '<div class="hint">São os mesmos preços do app de vidraçaria da Ceará. O que já foi ajustado lá aparece aqui, e o que mudar aqui vale lá também.</div>';
    h += '<div class="card"><div class="sec">Vidros — preço por m²</div>' + Object.keys(VC.vidros).map(function(k){
        return '<div class="ac-row mb6"><span>'+esc(VC.vidros[k].nome)+'</span><input class="inp sm" inputmode="decimal" value="'+numCampo(VC.vidros[k].preco)+'" onchange="_cfgVid(\'vidros\',\''+k+'\',this.value)"></div>';
      }).join('') + '</div>';
    var AC = [['kit_pivotante','Kit pivotante'],['kit_jumbo','Kit jumbo'],['kit_basculante','Kit basculante'],['puxador','Puxador'],['fixador','Fixador'],
      ['fechadura_vv','Fechadura VV'],['contra_fechadura','Contra fechadura'],['ferrolho','Ferrolho (cada)'],['bate_vp','Bate-fecha VP'],['bate_vv','Bate-fecha VV']];
    var CO = [['kit_eng_branco','Kit engenharia branco (R$/m²)'],['kit_eng_preto','Kit engenharia preto (R$/m²)'],['kit_eng_extra','Extra 2 móveis / 4 folhas (R$/m²)'],
      ['roldana','Roldana (cada)'],['mola_hidraulica','Mola hidráulica'],['pu_por_m','PU / vedação (R$/m)'],['pu_vidro_fixo_m2','PU vidro fixo (R$/m²)'],
      ['suporte_vidro_fixo','Suporte vidro fixo (cada)'],['botao_frances','Botão francês (cada)'],['botoes_quant','Botões por espelho (qtd)']];
    h += '<div class="card"><div class="sec">Ferragens e kits</div>'
      + '<div class="ac-row mb6"><span>Fechadura VP (porta de correr)</span><input class="inp sm" inputmode="decimal" value="'+numCampo(VC.correr.fechadura)+'" onchange="_cfgVid(\'correr\',\'fechadura\',this.value)"></div>'
      + AC.map(function(x){ return '<div class="ac-row mb6"><span>'+x[1]+'</span><input class="inp sm" inputmode="decimal" value="'+numCampo(VC.acessorios[x[0]])+'" onchange="_cfgVid(\'acessorios\',\''+x[0]+'\',this.value)"></div>'; }).join('')
      + CO.map(function(x){ return '<div class="ac-row mb6"><span>'+x[1]+'</span><input class="inp sm" inputmode="decimal" value="'+numCampo(VC.comercial[x[0]])+'" onchange="_cfgVid(\'comercial\',\''+x[0]+'\',this.value)"></div>'; }).join('')
      + '</div>';
  }
  if(_cfgAba==='serr'){
    h += _aviso();
    h += '<div class="card"><div class="sec">Serviços de serralheria</div>' + _lista('serr', 'R$', true) + '</div>';
    h += '<div class="card"><div class="sec">Extras</div>' + _lista('serrExtras', 'R$', true) + '</div>';
  }
  if(_cfgAba==='dados'){
    h += '<div class="card"><div class="sec">Cópia de segurança</div>'
      + '<div class="hint">Os dados ficam guardados neste aparelho. Faça uma cópia toda semana e guarde no WhatsApp ou Google Drive.</div>'
      + '<button class="btn btn-gold w100" onclick="DB.exportar()">⬇️ Fazer cópia de segurança</button>'
      + '<button class="btn btn-sec w100 mt8" onclick="$(\'impIn\').click()">⬆️ Recuperar uma cópia</button>'
      + '<input type="file" id="impIn" accept=".json,application/json" hidden onchange="DB.importar(this)">'
      + '<div class="hint mt8">Também aceita a cópia do app antigo de orçamentos da Ceará (arquivo <b>cearapla-copia-….json</b>).</div>'
      + '<button class="btn btn-sec w100 mt8" onclick="importarAppsAntigosManual()">📦 Procurar dados dos apps antigos neste aparelho</button>'
      + '</div>'
      + '<div class="card"><div class="sec">⭐ Itens guardados</div>'
      + (DB.m.length ? DB.m.map(function(m,i){ return '<div class="ac-row mb6"><span>'+esc(m.nome)+' <small>'+fm(m.valor)+'</small></span><button class="ic-btn" onclick="_cfgDelModelo('+i+')">✕</button></div>'; }).join('')
         : '<div class="hint">Nenhum. Ao adicionar um "Item livre" no orçamento, marque "Guardar este item".</div>')
      + '</div>'
      + '<div class="card"><div class="sec">Números</div>'
      + _campoN('Próximo nº de orçamento','_seqQ',DB.seq('q',true))
      + _campoN('Próximo nº de recibo','_seqR',DB.seq('r',true))
      + '</div>'
      + '<div class="card"><button class="btn btn-ghost w100" onclick="_cfgRestaurar()">Voltar os preços para o padrão</button></div>';
  }
  h += '<div class="pad-b"></div>';
  w.innerHTML = h;
  w.querySelectorAll('[data-cfg]').forEach(function(el){ el.onchange = function(){ _cfgSet(el); }; });
}

function _aviso(){
  if(CFG.precosConferidos) return '';
  return '<div class="alerta">⚠️ Estes preços de marcenaria e serralheria são um ponto de partida. Confira e coloque os seus antes de mandar orçamentos. <button class="btn btn-gold mt8" onclick="CFG.precosConferidos=true;saveCFG();renderConfig();toast(\'Preços marcados como conferidos\')">Já conferi os preços</button></div>';
}
function _campo(lbl,key,val,ph){ return '<div class="lbl">'+lbl+'</div><input class="inp" data-cfg="'+key+'" value="'+esc(val)+'" placeholder="'+esc(ph||'')+'">'; }
function _campoN(lbl,key,val){ return '<div class="lbl">'+lbl+'</div><input class="inp" inputmode="decimal" data-cfg="'+key+'" data-num="1" value="'+esc(numCampo(val)||'0')+'">'; }
function _sw(lbl,key,val){ return '<label class="sw-row"><span>'+lbl+'</span><input type="checkbox" data-cfg="'+key+'" '+(val?'checked':'')+'><i class="sw"></i></label>'; }

function _lista(key, unLbl, comUn){
  var arr = CFG[key];
  var h = arr.map(function(it,i){
    return '<div class="cfg-row">'
      + '<input class="inp" value="'+esc(it.nome)+'" onchange="CFG.'+key+'['+i+'].nome=this.value;saveCFG()">'
      + (comUn?'<select class="inp un" onchange="CFG.'+key+'['+i+'].un=this.value;saveCFG()">'+['m2','m','un','par'].map(function(u){return '<option value="'+u+'"'+(it.un===u?' selected':'')+'>'+_unLbl(u)+'</option>';}).join('')+'</select>':'')
      + '<input class="inp pr" inputmode="decimal" value="'+numCampo(it.preco)+'" placeholder="'+unLbl+'" onchange="CFG.'+key+'['+i+'].preco=parseNum(this.value);saveCFG()">'
      + '<button class="ic-btn" title="Remover" onclick="_cfgRemove(\''+key+'\','+i+')">✕</button>'
      + '</div>';
  }).join('');
  return h + '<button class="btn btn-ghost mt8" onclick="_cfgAdd(\''+key+'\')">+ Adicionar</button>';
}
function _unLbl(u){ return {m2:'m²',m:'metro',un:'unid.',par:'par'}[u]||u; }

function _cfgSet(el){
  var key = el.getAttribute('data-cfg');
  var val = el.type==='checkbox' ? el.checked : (el.getAttribute('data-num') ? parseNum(el.value) : el.value);
  if(key==='_seqQ'){ DB.setSeq('q', Math.max(1,Math.round(val))); toast('Numeração ajustada'); return; }
  if(key==='_seqR'){ DB.setSeq('r', Math.max(1,Math.round(val))); toast('Numeração ajustada'); return; }
  var p = key.split('.');
  if(p.length===1) CFG[p[0]] = val; else CFG[p[0]][p[1]] = val;
  if(saveCFG()) toast('Salvo');
}
function _cfgVid(ns, k, val){
  var o = {}; o[ns] = {}; o[ns][k] = ns==='vidros' ? { preco:parseNum(val) } : parseNum(val);
  if(ns==='vidros'){ var VC = VID.cfg(); o.vidros[k] = parseNum(val); }
  VID.salvar(o); toast('Salvo');
}
function _cfgDelModelo(i){
  var m = DB.m.splice(i,1)[0]; DB.sv(); renderConfig();
  toastDesfazer('"'+m.nome+'" removido.', function(){ DB.m.splice(i,0,m); DB.sv(); renderConfig(); });
}
function _cfgAdd(key){
  var novo = { id: key+'_'+uid(), nome:'Novo item', preco:0 };
  if(key==='acessMarc' || key==='serr' || key==='serrExtras') novo.un = 'un';
  CFG[key].push(novo); saveCFG(); renderConfig();
}
function _cfgRemove(key,i){
  var it = CFG[key].splice(i,1)[0]; saveCFG(); renderConfig();
  toastDesfazer('"'+it.nome+'" removido.', function(){ CFG[key].splice(i,0,it); saveCFG(); renderConfig(); });
}
function _cfgLogo(inp){
  var f = inp.files && inp.files[0]; if(!f) return;
  var rd = new FileReader();
  rd.onload = function(){
    var img = new Image();
    img.onload = function(){
      var s = 256/Math.max(img.width,img.height), c = document.createElement('canvas');
      c.width = Math.round(img.width*s); c.height = Math.round(img.height*s);
      c.getContext('2d').drawImage(img,0,0,c.width,c.height);
      CFG.emp.logo = c.toDataURL('image/png'); _logoB64 = null;
      saveCFG(); renderConfig(); toast('Logo trocada');
    };
    img.src = rd.result;
  };
  rd.readAsDataURL(f);
}
function _cfgRestaurar(){
  abrirModal({ titulo:'Voltar preços para o padrão?', html:'<p>Os preços de chapas, acessórios, vidros e serralheria voltam para os valores iniciais. Os dados da empresa, orçamentos e clientes não mudam.</p>',
    botoes:[{txt:'Cancelar',cls:'btn-sec'},{txt:'Sim, voltar',cls:'btn-red',fn:function(){
      var emp = CFG.emp, com = CFG.com;
      CFG = _clone(CFG_DEF); CFG.emp = emp; CFG.com = com; saveCFG(); try{ VID.resetar(); }catch(e){} renderConfig(); toast('Preços restaurados');
    }}]});
}
