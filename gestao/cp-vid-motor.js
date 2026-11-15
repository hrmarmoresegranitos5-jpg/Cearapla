// ════════════════════════════════════════════════════════════
// MOTOR DE VIDRAÇARIA — reaproveitado do app de vidraçaria da Ceará
// (repositório "Ceara": cear-dados.js + calcularOrcamento + cear-cad.js)
// Os preços ficam na mesma chave 'ceara_cfg' do app antigo: no mesmo
// endereço do GitHub, os preços que o seu pai já ajustou são usados aqui.
// Tudo fica dentro desta função para não misturar com o resto do app.
// ════════════════════════════════════════════════════════════
var VID = (function(){
// ════════════════════════════════════════════════════════════
// DADOS / CONFIGURAÇÃO — com suporte a override via localStorage
// ════════════════════════════════════════════════════════════

// ── Defaults (tabela oficial) ─────────────────────────────────
const VIDROS_DEF = {
  temp_trans: { nome:'Transparente 8mm (Temp.)', preco:420,  temperado:true  },
  temp_fume:  { nome:'Fumê 8mm (Temp.)',         preco:455,  temperado:true  },
  temp_serig: { nome:'Serigrafado 8mm (Temp.)',  preco:650,  temperado:true  },
  temp_jat:   { nome:'Jateado 8mm (Temp.)',      preco:440,  temperado:true  },
  temp_esp:   { nome:'Espelhado 8mm (Temp.)',    preco:620,  temperado:true  },
  com_4:      { nome:'Incolor 4mm',              preco:220,  temperado:false },
  com_6:      { nome:'Incolor 6mm',              preco:240,  temperado:false },
  com_fume3:  { nome:'Fumê 3mm',                 preco:210,  temperado:false },
  com_fume4:  { nome:'Fumê 4mm',                 preco:245,  temperado:false },
  esp_3:      { nome:'Espelho 3mm',              preco:260,  temperado:false },
  esp_4:      { nome:'Espelho 4mm',              preco:280,  temperado:false },
};

const CORRER_PRECOS_DEF = {
  trilho_sup:   85,
  guia_inf:     45,
  kit_carrinho: 95,
  fechadura:   150,
  puxador:     100,
};

const COMERCIAL_DEF = {
  frete_gratis_km:      20,
  frete_por_km_extra:    3,
  desconto_avista:    0.10,
  botao_frances:      2.50,
  botoes_quant:          4,
  recorte_por_m2:       10,
  mola_hidraulica:     500,
  cantoneira_por_m:     10,
  pu_por_m:             70,
  pu_vidro_fixo_m2:     30,  // R$/m² de PU pro Vidro Fixo (colado)
  suporte_vidro_fixo:   20,  // R$ por suporte (canto ou centro, mesmo preço)
  // Kit engenharia (janelas, correr, box)
  kit_eng_branco:      120,  // R$/m² — alumínios + trilhos + perfis
  kit_eng_preto:       130,  // R$/m² — kit preto
  kit_eng_extra:        10,  // R$/m² a mais em 4 folhas
  roldana:              10,  // R$ cada roldana
};

const ACESSORIOS_DEF = {
  kit_pivotante:     150,
  kit_jumbo:         350,
  kit_janela_2:      100,
  kit_janela_4:      110,
  kit_basculante:    150,
  puxador:           100,
  fixador:            60,
  fechadura_vp:      150,
  fechadura_vv:      180,
  fechadura_macaret: 180,
  contra_fechadura:   50,
  ferrolho:          120,
  bate_vp:            50,
  bate_vv:            80,
};

const EMPRESA_DEF = {
  nome:      'Ceará Planejados',
  subtitulo: 'Vidraçaria · Marcenaria · Serralheria',
  whatsapp:  '5585999999999',
  horario:   'Seg–Sex 8h–18h · Sáb 8h–13h',
  pagamento: 'PIX · Dinheiro · Cartão · Parcelado',
  frete_txt: 'Grátis até 20 km · Acima sob consulta',
};

// ── Carregar CFG com overrides do localStorage ────────────────
let CFG = {};

function loadCFG() {
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem('ceara_cfg') || '{}'); } catch(e) {}

  // Vidros: merge preços
  const vPrices = saved.vidros || {};
  CFG.vidros = {};
  for (const k in VIDROS_DEF) {
    CFG.vidros[k] = { ...VIDROS_DEF[k], preco: (vPrices[k] && typeof vPrices[k]==='object' ? vPrices[k].preco : vPrices[k]) ?? VIDROS_DEF[k].preco };
  }

  // Correr
  const cp = saved.correr || {};
  CFG.correr = {
    trilho_sup:   cp.trilho_sup   ?? CORRER_PRECOS_DEF.trilho_sup,
    guia_inf:     cp.guia_inf     ?? CORRER_PRECOS_DEF.guia_inf,
    kit_carrinho: cp.kit_carrinho ?? CORRER_PRECOS_DEF.kit_carrinho,
    fechadura:    cp.fechadura    ?? CORRER_PRECOS_DEF.fechadura,
    puxador:      cp.puxador      ?? CORRER_PRECOS_DEF.puxador,
  };

  // Comercial
  const co = saved.comercial || {};
  CFG.comercial = {};
  for (const k in COMERCIAL_DEF) {
    CFG.comercial[k] = co[k] ?? COMERCIAL_DEF[k];
  }

  // Acessórios e ferragens
  const ac = saved.acessorios || {};
  CFG.acessorios = {};
  for (const k in ACESSORIOS_DEF) {
    CFG.acessorios[k] = ac[k] ?? ACESSORIOS_DEF[k];
  }

  // Empresa
  const em = saved.empresa || {};
  CFG.empresa = {};
  for (const k in EMPRESA_DEF) {
    CFG.empresa[k] = em[k] ?? EMPRESA_DEF[k];
  }

  // Re-exporta como globais para compatibilidade com código existente
  VIDROS        = CFG.vidros;
  CORRER_PRECOS = CFG.correr;
  FRETE_GRATIS_KM     = CFG.comercial.frete_gratis_km;
  FRETE_POR_KM_EXTRA  = CFG.comercial.frete_por_km_extra;
  DESCONTO_AVISTA     = CFG.comercial.desconto_avista;
}

function saveCFG(data) {
  localStorage.setItem('ceara_cfg', JSON.stringify(data));
  loadCFG();
}

function resetCFG() {
  localStorage.removeItem('ceara_cfg');
  loadCFG();
}

// ── Estruturas estáticas (não configuráveis) ──────────────────
const CORRER_MOVEIS = { 1:1, 2:2, 3:2, 4:2 }; // 3 folhas = 1 fixa + 2 móveis

const ACESSORIOS_CONFIG = {
  pivotante:  [{ id:'kit',      nome:'Kit Pivotante',        preco:150, obrig:true  },
               { id:'puxador',  nome:'Puxador',              preco:100, obrig:false },
               { id:'fixador',  nome:'Fixador',              preco:60,  obrig:false }],
  correr:     [],
  janela:     [{ id:'kit',      nome:'Kit Janela',           preco:null,obrig:true  },
               { id:'bate',     nome:'Bate-fecha VP',        preco:null,obrig:true  }],
  basculante: [{ id:'kit',      nome:'Kit Basculante',       preco:null, obrig:true  }],
  box:        [{ id:'kit',      nome:'Kit Box',              preco:null, obrig:true  }],
  espelho:    [{ id:'botoes',   nome:'Botões (≥60cm larg.)', preco:null, obrig:false },
               { id:'colado',   nome:'Fixação Colada',       preco:0,   obrig:false }],
  comum:      [{ id:'recorte',  nome:'Recorte (+R$10/m²)',   preco:null, obrig:false }],
  guarda:     [],
  vidro_fixo: [],
};

const VIDROS_POR_TIPO = {
  pivotante:  ['temp_trans','temp_fume','temp_serig','temp_jat','temp_esp'],
  correr:     ['temp_trans','temp_fume','temp_serig','temp_jat','temp_esp'],
  janela:     ['temp_trans','temp_fume','com_4','com_6'],
  box:        ['temp_trans','temp_fume','temp_serig','temp_jat'],
  espelho:    ['esp_3','esp_4'],
  basculante: ['com_4','com_6','temp_trans'],
  guarda:     ['temp_trans','temp_fume','temp_serig'],
  comum:      ['com_4','com_6','com_fume3','com_fume4','esp_3','esp_4'],
  vidro_fixo: ['temp_trans','temp_fume','temp_serig','temp_jat','com_4','com_6'],
};

const DEFAULTS = {
  pivotante:  { larg:90,  alt:210 },
  correr:     { larg:150, alt:210 },
  janela:     { larg:100, alt:120 },
  box:        { larg:80,  alt:195 },
  espelho:    { larg:60,  alt:80  },
  basculante: { larg:60,  alt:40  },
  guarda:     { larg:120, alt:110 },
  comum:      { larg:60,  alt:60  },
  vidro_fixo: { larg:80,  alt:120 },
};

const TIPOS = [
  { id:'pivotante',  label:'Porta Pivotante', icon:'🚪' },
  { id:'correr',     label:'Porta de Correr', icon:'🔲' },
  { id:'janela',     label:'Janela',          icon:'🪟' },
  { id:'box',        label:'Box de Banheiro', icon:'🛁' },
  { id:'espelho',    label:'Espelho',         icon:'🪞' },
  { id:'basculante', label:'Basculante',      icon:'⬆️' },
  { id:'guarda',     label:'Guarda Corpo',    icon:'🏗️' },
  { id:'comum',      label:'Vidro Comum',     icon:'🔷' },
  { id:'vidro_fixo', label:'Vidro Fixo',      icon:'🔷' },
];

const TIPO_LABEL = { pivotante:'Porta Pivotante',correr:'Porta de Correr',janela:'Janela',box:'Box de Banheiro',espelho:'Espelho',guarda:'Guarda Corpo',basculante:'Basculante',comum:'Vidro Comum',vidro_fixo:'Vidro Fixo' };
const TIPO_ICON  = { pivotante:'🚪',correr:'🔲',janela:'🪟',box:'🛁',espelho:'🪞',guarda:'🏗️',basculante:'⬆️',comum:'🔷',vidro_fixo:'🔷' };

// Declara os globais que loadCFG vai preencher
let VIDROS = {}, CORRER_PRECOS = {};
let FRETE_GRATIS_KM = 20, FRETE_POR_KM_EXTRA = 3, DESCONTO_AVISTA = 0.10;

function calcularOrcamento({ tipo, larg, alt, vidro, accs, km, folhasCorrer, pivFolhas, kitPivotante, temFixo, fixoLarg, temBandeirola, bandH, temMola, puxadoresQtd, janelaFolhas, kitCor, molaQtd, boxTipo, largB, puxadoresCorrerQtd, fixacaoVidro, qtdSuporteCanto, qtdSuporteCentro }) {
  if (!larg || !alt || isNaN(larg) || isNaN(alt)) return null;

  // ── Dimensões mínimas por tipo ───────────────────────────────
  const MINS = {
    pivotante:  { larg:40, alt:80,  msg:'Porta pivotante: mín. 40×80cm' },
    correr:     { larg:60, alt:100, msg:'Porta de correr: mín. 60×100cm' },
    janela:     { larg:30, alt:30,  msg:'Janela: mín. 30×30cm' },
    box:        { larg:40, alt:100, msg:'Box: mín. 40×100cm' },
    espelho:    { larg:20, alt:20,  msg:'Espelho: mín. 20×20cm' },
    basculante: { larg:30, alt:20,  msg:'Basculante: mín. 30×20cm' },
    guarda:     { larg:60, alt:60,  msg:'Guarda corpo: mín. 60×60cm' },
    comum:      { larg:10, alt:10,  msg:'Vidro: mín. 10×10cm' },
    vidro_fixo: { larg:20, alt:20,  msg:'Vidro fixo: mín. 20×20cm' },
  };
  const min = MINS[tipo];
  if (min && (larg < min.larg || alt < min.alt)) {
    return { erro: min.msg, linhas:[], total:0, totalAvista:0 };
  }
  const linhas = []; let total = 0, descontoBase = 0;
  const area = (larg/100)*(alt/100);
  const vidroObj = VIDROS[vidro];

  // ── PORTA DE CORRER — kit engenharia por m² ───────────────
  if (tipo === 'correr') {
    const nFolhas = Number(folhasCorrer) || 2;
    const nMoveis = CORRER_MOVEIS[nFolhas] ?? 2;
    const nFixas  = nFolhas - nMoveis;
    const co      = CFG.comercial;
    const isPreto = kitCor === 'preto';

    // Vidro
    if (vidroObj) {
      const valVidro = area * vidroObj.preco;
      linhas.push({ nome: 'Vidro ' + vidroObj.nome, valor: valVidro });
      total += valVidro;
      if (vidroObj.temperado) descontoBase += valVidro;
    }

    // Kit engenharia (alumínios + trilhos + perfis)
    // +R$10/m² quando há 2 móveis (cadeirinha no encontro)
    const kitM2 = (isPreto ? co.kit_eng_preto : co.kit_eng_branco)
                + (nMoveis >= 2 ? co.kit_eng_extra : 0);
    const valKit = area * kitM2;
    linhas.push({ nome: 'Kit engenharia ' + (isPreto?'preto':'branco')
                + (nMoveis>=2?' (+R$'+co.kit_eng_extra+'/m² cadeirinha)':'')
                + ' (' + kitM2 + '/m²)', valor: valKit });
    total += valKit;

    // Roldanas: 2 por folha móvel
    const nRoldanas = nMoveis * 2;
    const valRoldanas = nRoldanas * co.roldana;
    linhas.push({ nome: 'Roldanas ×' + nRoldanas, valor: valRoldanas });
    total += valRoldanas;

    // Fechadura VP ou VV
    const vpvv   = nMoveis <= 1 ? 'VP' : 'VV';
    const fPreco = nMoveis <= 1 ? CFG.correr.fechadura : CFG.acessorios.fechadura_vv;
    linhas.push({ nome: 'Fechadura ' + vpvv, valor: fPreco });
    total += fPreco;
    descontoBase += fPreco;

    // Puxador (opcional, 1 ou 2)
    if (accs && accs.puxador) {
      const nPux = Number(puxadoresCorrerQtd) || 1;
      const valPux = nPux * CFG.acessorios.puxador;
      linhas.push({ nome: 'Puxador ×' + nPux, valor: valPux });
      total += valPux;
      descontoBase += valPux;
    }

    // Frete
    const kmNum = parseFloat(km) || 0;
    let frete = 0;
    if (kmNum > FRETE_GRATIS_KM) frete = (kmNum-FRETE_GRATIS_KM) * FRETE_POR_KM_EXTRA;
    linhas.push({ nome: 'Frete (' + kmNum + ' km)', valor: frete });
    total += frete;

    const totalAvista = total - (descontoBase * DESCONTO_AVISTA);
    return { linhas, total, totalAvista, nFolhas, nMoveis, nFixas };
  }

  // ── JANELA — kit engenharia por m² ─────────────────────────
  if (tipo === 'janela') {
    const nFj    = Number(janelaFolhas) || (larg<=120?2:4);
    const nMj    = nFj===4?2:1;
    const co     = CFG.comercial;
    const isPreto= kitCor === 'preto';

    // Vidro
    if (vidroObj) {
      const valVidro = area * vidroObj.preco;
      linhas.push({ nome: 'Vidro ' + vidroObj.nome, valor: valVidro });
      total += valVidro;
      if (vidroObj.temperado) descontoBase += valVidro;
    }

    // Kit engenharia (+R$10/m² em 4 folhas)
    const kitM2j = (isPreto ? co.kit_eng_preto : co.kit_eng_branco)
                 + (nFj === 4 ? co.kit_eng_extra : 0);
    const valKitJ = area * kitM2j;
    linhas.push({ nome: 'Kit engenharia ' + (isPreto?'preto':'branco')
                + (nFj===4?' (+R$'+co.kit_eng_extra+'/m² 4 folhas)':'')
                + ' (' + kitM2j + '/m²)', valor: valKitJ });
    total += valKitJ;

    // Roldanas: 2 por folha móvel
    const nRolJ = nMj * 2;
    const valRolJ = nRolJ * co.roldana;
    linhas.push({ nome: 'Roldanas ×' + nRolJ, valor: valRolJ });
    total += valRolJ;

    // Bate-fecha VP ou VV
    const bfPreco = nFj===4 ? CFG.acessorios.bate_vv : CFG.acessorios.bate_vp;
    const bfNome  = nFj===4 ? 'Bate-fecha VV' : 'Bate-fecha VP';
    linhas.push({ nome: bfNome, valor: bfPreco });
    total += bfPreco;
    descontoBase += bfPreco;

    // Frete
    const kmNumJ = parseFloat(km) || 0;
    let freteJ = 0;
    if (kmNumJ > FRETE_GRATIS_KM) freteJ = (kmNumJ-FRETE_GRATIS_KM) * FRETE_POR_KM_EXTRA;
    linhas.push({ nome: 'Frete (' + kmNumJ + ' km)', valor: freteJ });
    total += freteJ;

    const totalAvistaJ = total - (descontoBase * DESCONTO_AVISTA);
    return { linhas, total, totalAvista: totalAvistaJ };
  }

  // ── DEMAIS TIPOS ────────────────────────────────────────────
  if (vidroObj) {
    const val = area * vidroObj.preco;
    linhas.push({ nome:vidroObj.nome + (tipo==='pivotante'&&(pivFolhas||1)>1?' (2 folhas)':''), valor:val });
    total += val;
    if (vidroObj.temperado) descontoBase += val;

    // Fixo lateral
    if (tipo === 'pivotante' && temFixo && fixoLarg > 0) {
      const areaFixo = (fixoLarg/100) * (alt/100);
      const valFixo = areaFixo * vidroObj.preco;
      linhas.push({ nome:'Vidro fixo lateral (' + fixoLarg + 'cm)', valor:valFixo });
      total += valFixo;
      if (vidroObj.temperado) descontoBase += valFixo;
      // PU do fixo
      const perFixo = 2*(fixoLarg/100 + alt/100);
      const valPU = perFixo * (CFG.comercial.pu_por_m || 70);
      linhas.push({ nome:'PU fixo lateral (' + perFixo.toFixed(1) + 'm)', valor:valPU });
      total += valPU;
    }

    // Bandeirola
    if (tipo === 'pivotante' && temBandeirola && bandH > 0) {
      const areaBand = (larg/100) * (bandH/100);
      const valBand = areaBand * vidroObj.preco;
      linhas.push({ nome:'Bandeirola (' + bandH + 'cm)', valor:valBand });
      total += valBand;
      if (vidroObj.temperado) descontoBase += valBand;
      const perBand = 2*(larg/100 + bandH/100);
      const valPUB = perBand * (CFG.comercial.pu_por_m || 70);
      linhas.push({ nome:'PU bandeirola (' + perBand.toFixed(1) + 'm)', valor:valPUB });
      total += valPUB;
    }
  }

  // Vidro Fixo — PU (colado) ou Suportes (canto/centro)
  if (tipo === 'vidro_fixo') {
    if ((fixacaoVidro||'pu') === 'suporte') {
      const qtdC = Number(qtdSuporteCanto)||0;
      const qtdM = Number(qtdSuporteCentro)||0;
      const qtdTotal = qtdC+qtdM;
      const valSup = qtdTotal * (CFG.comercial.suporte_vidro_fixo || 20);
      linhas.push({ nome:'Suportes (' + qtdC + ' canto + ' + qtdM + ' centro)', valor: valSup });
      total += valSup;
    } else {
      const valPUVF = area * (CFG.comercial.pu_vidro_fixo_m2 || 30);
      linhas.push({ nome:'PU (fixação)', valor: valPUVF });
      total += valPUVF;
    }
  }
  // Mola hidráulica — molaQtd: 0, 1 ou 2
  if (tipo === 'pivotante' && (molaQtd||0) > 0) {
    const molaPreco = (CFG.comercial.mola_hidraulica || 500) * (molaQtd||1);
    linhas.push({ nome:'Mola Hidráulica ×' + (molaQtd||1), valor: molaPreco });
    total += molaPreco;
    descontoBase += molaPreco;
  }

  // Pivotante: usa lista customizada em vez de ACESSORIOS_CONFIG
  if (tipo === 'pivotante') {
    // Kit (comum ou jumbo) — 2 folhas = 2 kits
    const nKits    = (pivFolhas||1) === 2 ? 2 : 1;
    const kitUnit  = kitPivotante === 'jumbo' ? CFG.acessorios.kit_jumbo : CFG.acessorios.kit_pivotante;
    const kitPreco = kitUnit * nKits;
    const kitNome  = kitPivotante === 'jumbo'
      ? 'Kit Jumbo ×' + nKits
      : 'Kit Pivotante ×' + nKits;
    linhas.push({ nome: kitNome, valor: kitPreco });
    total += kitPreco;
    descontoBase += kitPreco;

    // Puxador
    if (accs && accs.puxador) {
      const nPux = Number(puxadoresQtd) || 1;
      const valPux = nPux * CFG.acessorios.puxador;
      linhas.push({ nome: 'Puxador ×' + nPux, valor: valPux });
      total += valPux;
      descontoBase += valPux;
    }

    // Fixador
    if (accs && accs.fixador) {
      linhas.push({ nome: 'Fixador', valor: CFG.acessorios.fixador });
      total += CFG.acessorios.fixador;
      descontoBase += CFG.acessorios.fixador;
    }

    // Ferrolho — obrigatório em 2 folhas (2 unidades)
    if ((pivFolhas||1) === 2) {
      const ferrolhoVal = CFG.acessorios.ferrolho * 2;
      linhas.push({ nome: 'Ferrolho (2×)', valor: ferrolhoVal });
      total += ferrolhoVal;
      descontoBase += ferrolhoVal;
    }

    // Contra fechadura (2 folhas)
    if ((pivFolhas||1) === 2) {
      linhas.push({ nome: 'Contra fechadura', valor: CFG.acessorios.contra_fechadura });
      total += CFG.acessorios.contra_fechadura;
      descontoBase += CFG.acessorios.contra_fechadura;
    }
  } else {
    (ACESSORIOS_CONFIG[tipo] || []).forEach(a => {
      const ativo = accs[a.id] ?? a.obrig;
      if (!ativo) return;
      let val = 0;
      if (a.preco !== null && a.preco !== undefined) { val = a.preco; }
      else {
        if (tipo === 'janela' && a.id === 'kit')  val = (larg/100) * 100;
        if (tipo === 'janela' && a.id === 'bate') val = CFG.acessorios.bate_vp;
        if (tipo === 'basculante' && a.id === 'kit') val = CFG.acessorios.kit_basculante;
        if (tipo === 'box') {
          const coB = CFG.comercial;
          const isPretoB = kitCor==='preto';
          const bt = boxTipo || 'conv';
          if (bt === 'fixo') {
            // Só fixo: PU no perímetro
            val = 0; // vidro já calculado acima
            const perim = 2*(larg/100 + alt/100);
            const valPU = perim * (coB.pu_por_m || 70);
            linhas.push({ nome:'PU perímetro (' + perim.toFixed(1) + 'm)', valor:valPU }); total+=valPU;
          } else if (bt === 'canto') {
            // Box de canto: área A + área B, +R$100/m² no kit
            const areaB = (largB/100)*(alt/100);
            const areaTotal = area + areaB;
            const kitM2Canto = (isPretoB?coB.kit_eng_preto:coB.kit_eng_branco) + 100;
            val = areaTotal * kitM2Canto;
            linhas.push({ nome:'Vidro lado B (' + largB + '×' + alt + 'cm)', valor: areaB * vidroObj.preco }); total += areaB * vidroObj.preco;
            const rolCanto = 4 * coB.roldana;
            linhas.push({ nome:'Roldanas ×4', valor:rolCanto }); total+=rolCanto;
          } else {
            // conv, 3p, 4p
            const nMovBox = bt==='4p'?2:1;
            const kitM2B = (isPretoB?coB.kit_eng_preto:coB.kit_eng_branco) + (nMovBox>=2?coB.kit_eng_extra:0);
            val = area * kitM2B;
            const nRolB = nMovBox * 2;
            const rolB = nRolB * coB.roldana;
            linhas.push({ nome:'Roldanas ×'+nRolB, valor:rolB }); total+=rolB;
          }
        }
        if (tipo === 'espelho' && a.id === 'botoes') val = larg >= 60 ? (CFG.comercial.botoes_quant||4) * (CFG.comercial.botao_frances||2.5) : 0;
        if (tipo === 'comum'   && a.id === 'recorte') val = area * 10;
      }
      linhas.push({ nome:a.nome, valor:val });
      total += val;
    });
  }
  const kmNum = parseFloat(km) || 0;
  let frete = 0;
  if (kmNum > FRETE_GRATIS_KM) frete = (kmNum - FRETE_GRATIS_KM) * FRETE_POR_KM_EXTRA;
  linhas.push({ nome:`Frete (${kmNum} km)`, valor:frete });
  total += frete;
  return { linhas, total, totalAvista: total - (descontoBase * DESCONTO_AVISTA) };
}

// CAD simples — só o formato da porta, sem ferragens
const ns = 'http://www.w3.org/2000/svg';
function E(tag, a, txt) {
  const e = document.createElementNS(ns, tag);
  Object.entries(a||{}).forEach(([k,v]) => e.setAttribute(k,v));
  if (txt !== undefined) e.textContent = txt;
  return e;
}

function renderCAD(svgEl, state) {
  const { tipo, larg, alt, folhas, fixoLarg, bandH, temFixo, temBandeirola,
          pivFolhas, janelaFolhas } = state;
  if (!svgEl || !larg || !alt) return;
  while (svgEl.firstChild) svgEl.removeChild(svgEl.firstChild);

  const W=320, H=200;
  // Fundo branco com borda
  svgEl.appendChild(E('rect',{x:0,y:0,width:W,height:H,fill:'#f8f9fa'}));
  svgEl.appendChild(E('rect',{x:2,y:2,width:W-4,height:H-4,fill:'none',stroke:'#aac8d8','stroke-width':'5',rx:'3'}));
  svgEl.appendChild(E('rect',{x:6,y:6,width:W-12,height:H-12,fill:'none',stroke:'#333','stroke-width':'1.2',rx:'1'}));

  // Cores
  const COR_MOVEL = '#2AC4D8';  // azul ciano = painel móvel (porta)
  const COR_FIXO  = '#a8e4ef';  // azul claro = painel fixo
  const BORDA     = '#000';
  const NUM       = 'rgba(0,0,0,0.55)';
  const DIM       = '#0044cc';

  // Escala
  const hasFixo = temFixo && fixoLarg>0 && tipo==='pivotante';
  const hasBand = temBandeirola && bandH>0 && tipo==='pivotante';
  const tW = larg + (hasFixo ? Number(fixoLarg)||0 : 0);
  const tH = alt  + (hasBand ? Number(bandH)||0  : 0);

  const sc = Math.min((W-60)/tW, (H-44)/tH);
  const pw = Math.round(larg*sc), ph = Math.round(alt*sc);
  const fxW = hasFixo ? Math.round((Number(fixoLarg)||0)*sc) : 0;
  const bdH = hasBand ? Math.round((Number(bandH)||0)*sc) : 0;
  const ox = Math.round((W - (pw+fxW)) / 2);
  const oy = Math.round((H - (ph+bdH)) / 2 - 4);

  const pX=ox, pY=oy+bdH, fX=ox+pw, bY=oy;

  // Painel móvel (porta)
  function movel(x, y, w, h, n) {
    svgEl.appendChild(E('rect',{x,y,width:w,height:h,fill:COR_MOVEL}));
    svgEl.appendChild(E('rect',{x,y,width:w,height:h,fill:'none',stroke:BORDA,'stroke-width':'2.5'}));
    if (n) svgEl.appendChild(E('text',{x:x+w/2,y:y+h/2+6,'text-anchor':'middle','font-size':'16','font-family':'Arial,sans-serif','font-weight':'bold',fill:NUM},String(n)));
  }
  // Painel fixo
  function fixo(x, y, w, h, n) {
    svgEl.appendChild(E('rect',{x,y,width:w,height:h,fill:COR_FIXO}));
    // Hachura leve indicando fixo
    for (let i=0; i<w+h; i+=10) {
      svgEl.appendChild(E('line',{x1:x+i,y1:y,x2:x,y2:y+i,stroke:'rgba(0,100,140,0.12)','stroke-width':'1'}));
    }
    svgEl.appendChild(E('rect',{x,y,width:w,height:h,fill:'none',stroke:BORDA,'stroke-width':'2.5','stroke-dasharray':'5,3'}));
    if (n) svgEl.appendChild(E('text',{x:x+w/2,y:y+h/2+6,'text-anchor':'middle','font-size':'14','font-family':'Arial,sans-serif','font-weight':'bold',fill:'rgba(0,80,100,0.6)'},String(n)));
  }
  // Divisória
  function div(x, y, h) {
    svgEl.appendChild(E('line',{x1:x,y1:y,x2:x,y2:y+h,stroke:BORDA,'stroke-width':'3.5'}));
  }
  // Cota horizontal
  function cotaH(x1, x2, y, lbl) {
    svgEl.appendChild(E('line',{x1,y1:y-3,x2:x1,y2:y+3,stroke:DIM,'stroke-width':'1'}));
    svgEl.appendChild(E('line',{x1:x2,y1:y-3,x2,y2:y+3,stroke:DIM,'stroke-width':'1'}));
    svgEl.appendChild(E('line',{x1,y1:y,x2,y2:y,stroke:DIM,'stroke-width':'1.2'}));
    svgEl.appendChild(E('text',{x:(+x1+ +x2)/2,y:y+10,'text-anchor':'middle','font-size':'9','font-family':'Arial,sans-serif','font-weight':'bold',fill:DIM},lbl));
  }
  // Cota vertical
  function cotaV(x, y1, y2, lbl) {
    svgEl.appendChild(E('line',{x1:x-3,y1,x2:x+3,y2:y1,stroke:DIM,'stroke-width':'1'}));
    svgEl.appendChild(E('line',{x1:x-3,y1:y2,x2:x+3,y2,stroke:DIM,'stroke-width':'1'}));
    svgEl.appendChild(E('line',{x1:x,y1,x2:x,y2,stroke:DIM,'stroke-width':'1.2'}));
    const t = E('text',{x:x+10,y:(+y1+ +y2)/2,'text-anchor':'middle','font-size':'9','font-family':'Arial,sans-serif','font-weight':'bold',fill:DIM,transform:`rotate(-90,${x+10},${(+y1+ +y2)/2})`},lbl);
    svgEl.appendChild(t);
  }

  // ── PIVOTANTE ──────────────────────────────────────────────
  if (tipo==='pivotante') {
    const nF = Number(pivFolhas)||1;

    if (hasBand) {
      fixo(pX, bY, pw+fxW, bdH, null);
      svgEl.appendChild(E('text',{x:pX+(pw+fxW)/2,y:bY+bdH/2+5,'text-anchor':'middle','font-size':'10','font-family':'Arial,sans-serif',fill:'rgba(0,80,100,0.6)'},'bandeirola'));
      svgEl.appendChild(E('line',{x1:pX,y1:pY,x2:pX+pw+fxW,y2:pY,stroke:BORDA,'stroke-width':'3'}));
    }
    if (hasFixo) {
      fixo(fX, pY, fxW, ph, null);
      svgEl.appendChild(E('text',{x:fX+fxW/2,y:pY+ph/2+5,'text-anchor':'middle','font-size':'10','font-family':'Arial,sans-serif',fill:'rgba(0,80,100,0.6)'},'fixo'));
      div(fX, pY, ph);
    }

    if (nF===2) {
      const hw=Math.round(pw/2);
      movel(pX,    pY, hw, ph, 1);
      movel(pX+hw, pY, hw, ph, 2);
      div(pX+hw, pY, ph);
    } else {
      movel(pX, pY, pw, ph, 1);
    }

    cotaH(pX, pX+pw, pY+ph+18, larg+' cm');
    if (hasFixo) cotaH(fX, fX+fxW, pY+ph+18, (fixoLarg||0)+' cm');
    cotaV(pX+pw+(hasFixo?fxW:0)+18, pY, pY+ph, alt+' cm');
    if (hasBand) cotaV(pX+pw+(hasFixo?fxW:0)+18, bY, pY, (bandH||0)+' cm');

  // ── CORRER ──────────────────────────────────────────────────
  } else if (tipo==='correr') {
    const nF=Number(folhas)||2;
    const nM={1:1,2:2,3:2,4:2}[nF]||2;
    const fixaIdx = (nF-nM)===2?[0,nF-1]:(nF-nM)===1?[0]:[];
    const fw=Math.round(pw/nF);

    for (let i=0; i<nF; i++) {
      const fx=pX+fw*i, isF=fixaIdx.includes(i);
      if (isF) fixo(fx, pY, fw, ph, i+1);
      else     movel(fx, pY, fw, ph, i+1);
      if (i>0) div(fx, pY, ph);
    }

    cotaH(pX, pX+pw, pY+ph+18, larg+' cm');
    cotaV(pX+pw+18, pY, pY+ph, alt+' cm');

  // ── JANELA ──────────────────────────────────────────────────
  } else if (tipo==='janela') {
    const nFj = janelaFolhas||(larg<=120?2:4);
    const fixaJ = nFj===4?[0,nFj-1]:nFj===3?[0]:[0];
    const fw2=Math.round(pw/nFj);

    for (let i=0; i<nFj; i++) {
      const fx=pX+fw2*i, isF=fixaJ.includes(i);
      if (isF) fixo(fx, pY, fw2, ph, i+1);
      else     movel(fx, pY, fw2, ph, i+1);
      if (i>0) div(fx, pY, ph);
    }

    cotaH(pX, pX+pw, pY+ph+18, larg+' cm');
    cotaV(pX+pw+18, pY, pY+ph, alt+' cm');

  // ── DEMAIS ──────────────────────────────────────────────────
  } else {
    if (tipo==='box') {
      const hw3=Math.round(pw/2);
      movel(pX, pY, hw3, ph, 1);
      movel(pX+hw3, pY, hw3, ph, 2);
      div(pX+hw3, pY, ph);
    } else {
      movel(pX, pY, pw, ph, 1);
      if (tipo==='espelho') {
        svgEl.appendChild(E('line',{x1:pX+pw*.15,y1:pY+6,x2:pX+pw*.04,y2:pY+ph-6,stroke:'rgba(255,255,255,0.5)','stroke-width':'5','stroke-linecap':'round'}));
      } else if (tipo==='basculante') {
        svgEl.appendChild(E('path',{d:`M${pX+pw/2-8},${pY} Q${pX+pw/2},${pY-10} ${pX+pw/2+8},${pY}`,fill:'#333'}));
      } else if (tipo==='guarda') {
        const m=Math.max(1,Math.ceil(larg/120));
        for (let i=1;i<m;i++) div(pX+Math.round(pw/m*i), pY, ph);
        svgEl.appendChild(E('rect',{x:pX+2,y:pY+2,width:pw-4,height:7,rx:'2',fill:'rgba(0,0,0,0.5)'}));
      } else {
        const a=((larg/100)*(alt/100)).toFixed(2);
        svgEl.appendChild(E('text',{x:pX+pw/2,y:pY+ph/2+5,'text-anchor':'middle','font-size':'11','font-family':'Arial,sans-serif','font-weight':'bold',fill:'rgba(0,0,0,0.4)'},a+' m²'));
      }
    }
    cotaH(pX, pX+pw, pY+ph+18, larg+' cm');
    cotaV(pX+pw+18, pY, pY+ph, alt+' cm');
  }

  // Legenda de cores
  const ly = H - 14;
  svgEl.appendChild(E('rect',{x:10,y:ly-7,width:12,height:8,fill:COR_MOVEL,stroke:BORDA,'stroke-width':'1'}));
  svgEl.appendChild(E('text',{x:24,y:ly,'font-size':'7','font-family':'Arial,sans-serif',fill:'#333'},'móvel'));
  svgEl.appendChild(E('rect',{x:58,y:ly-7,width:12,height:8,fill:COR_FIXO,stroke:BORDA,'stroke-width':'1','stroke-dasharray':'3,2'}));
  svgEl.appendChild(E('text',{x:72,y:ly,'font-size':'7','font-family':'Arial,sans-serif',fill:'#333'},'fixo'));
}

// Mini-CADs dos botões de configuração

loadCFG();
return {
  calc: calcularOrcamento,
  renderCAD: renderCAD,
  load: loadCFG,
  cfg: function(){ return CFG; },
  salvar: function(novo){
    var saved = {};
    try { saved = JSON.parse(localStorage.getItem('ceara_cfg') || '{}'); } catch(e) {}
    ['empresa','vidros','correr','comercial','acessorios'].forEach(function(ns){
      saved[ns] = Object.assign({}, CFG[ns]||{}, saved[ns]||{}, (novo&&novo[ns])||{});
    });
    // vidros são guardados só pelo preço
    var vp = {}; Object.keys(saved.vidros||{}).forEach(function(k){ var v=saved.vidros[k]; vp[k] = (v && typeof v==='object') ? v.preco : v; });
    saved.vidros = vp;
    saveCFG(saved);
  },
  resetar: resetCFG,
  TIPOS: TIPOS, TIPO_LABEL: TIPO_LABEL, VIDROS_POR_TIPO: VIDROS_POR_TIPO, DEFAULTS: DEFAULTS
};
})();
