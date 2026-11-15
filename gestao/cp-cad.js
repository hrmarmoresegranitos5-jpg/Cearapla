// ════════════════════════════════════════════════════════════
// CEARÁ PLANEJADOS — desenho técnico (vista frontal cotada)
//   cadSVG(item)      → texto SVG (para tela)
//   cadDataURL(item)  → imagem (para o PDF)
// Marcenaria: vista frontal + lateral, portas com símbolo de abertura,
//             gavetas, prateleiras (tracejado = interno), rodapé.
// Vidraçaria: folhas fixas/móveis, setas de correr, pivôs, puxadores,
//             cor do vidro, fixo lateral, bandeirola, box de canto.
// Serralheria: portão, grade, guarda-corpo, corrimão, cobertura, escada.
// ════════════════════════════════════════════════════════════

var CAD = (function(){
  var W = 360, H = 250;
  var TINTA = '#1f1d1a', COTA = '#a6781c', FINO = '#8d877d';

  function n(v){ return Math.round(v*10)/10; }
  function txt(x, y, s, o){ o=o||{}; return '<text x="'+n(x)+'" y="'+n(y)+'" font-family="Arial,Helvetica,sans-serif" font-size="'+(o.fs||9)+'" fill="'+(o.c||COTA)+'" text-anchor="'+(o.a||'middle')+'"'+(o.b?' font-weight="700"':'')+(o.rot?' transform="rotate('+o.rot+' '+n(x)+' '+n(y)+')"':'')+'>'+String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</text>'; }
  function ln(x1,y1,x2,y2,o){ o=o||{}; return '<line x1="'+n(x1)+'" y1="'+n(y1)+'" x2="'+n(x2)+'" y2="'+n(y2)+'" stroke="'+(o.c||TINTA)+'" stroke-width="'+(o.w||1)+'"'+(o.d?' stroke-dasharray="'+o.d+'"':'')+' stroke-linecap="round"/>'; }
  function rc(x,y,w,h,o){ o=o||{}; return '<rect x="'+n(x)+'" y="'+n(y)+'" width="'+n(Math.max(w,0))+'" height="'+n(Math.max(h,0))+'" fill="'+(o.f||'none')+'" stroke="'+(o.c||TINTA)+'" stroke-width="'+(o.w==null?1.2:o.w)+'"'+(o.d?' stroke-dasharray="'+o.d+'"':'')+(o.r?' rx="'+o.r+'"':'')+'/>'; }
  function seta(x,y,ang){ // ponta de cota (pequeno traço oblíquo, estilo arquitetônico)
    var a = ang*Math.PI/180, l=3.2;
    return ln(x-l*Math.cos(a+0.785), y-l*Math.sin(a+0.785), x+l*Math.cos(a+0.785), y+l*Math.sin(a+0.785), {c:COTA, w:1.1});
  }
  // cota horizontal abaixo (y) entre x1 e x2
  function cotaH(x1, x2, y, rot, ext){
    var s = ln(x1,y,x2,y,{c:COTA,w:0.8}) + seta(x1,y,0) + seta(x2,y,0);
    if(ext!=null){ s += ln(x1,ext,x1,y+3,{c:COTA,w:0.5}) + ln(x2,ext,x2,y+3,{c:COTA,w:0.5}); }
    var bw = Math.min(44, Math.abs(x2-x1)-8);
    return s + (bw>0?'<rect x="'+n((x1+x2)/2-bw/2)+'" y="'+n(y-6)+'" width="'+n(bw)+'" height="11" fill="#fff"/>':'') + txt((x1+x2)/2, y+3, rot, {b:1});
  }
  function cotaV(x, y1, y2, rot, ext){
    var s = ln(x,y1,x,y2,{c:COTA,w:0.8}) + seta(x,y1,90) + seta(x,y2,90);
    if(ext!=null){ s += ln(ext,y1,x+3,y1,{c:COTA,w:0.5}) + ln(ext,y2,x+3,y2,{c:COTA,w:0.5}); }
    var bh = Math.min(44, Math.abs(y2-y1)-8);
    return s + (bh>0?'<rect x="'+n(x-6)+'" y="'+n((y1+y2)/2-bh/2)+'" width="11" height="'+n(bh)+'" fill="#fff"/>':'') + txt(x+3, (y1+y2)/2, rot, {b:1, rot:-90});
  }
  function cm(v){ return (Math.round(v*10)/10).toString().replace('.',',')+' cm'; }
  function moldura(titulo, extra){
    return '<rect x="0.5" y="0.5" width="'+(W-1)+'" height="'+(H-1)+'" fill="#fff" stroke="#d9d1bf" rx="6"/>'
      + '<rect x="0.5" y="'+(H-18)+'" width="'+(W-1)+'" height="17.5" fill="#f7f2e6" stroke="#d9d1bf"/>'
      + txt(10, H-6, titulo, {a:'start', c:'#5a4a20', fs:8.5, b:1}) + (extra?txt(W-10, H-6, extra, {a:'end', c:FINO, fs:8}):'');
  }
  function svg(corpo, defs){
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+W+' '+H+'" width="'+W+'" height="'+H+'">'+(defs?'<defs>'+defs+'</defs>':'')+corpo+'</svg>';
  }
  // escala para caber numa caixa
  function fit(wcm, hcm, boxW, boxH){ return Math.min(boxW/Math.max(wcm,1), boxH/Math.max(hcm,1)); }

  // ── padrões (hachuras) ───────────────────────────────────────
  var DEFS = ''
    + '<pattern id="hFixo" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="7" stroke="#7fb3c4" stroke-width="0.8"/></pattern>'
    + '<pattern id="hMadeira" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M0 5 Q2.5 3 5 5 T10 5" fill="none" stroke="#c9b48a" stroke-width="0.5"/></pattern>'
    + '<pattern id="hPiso" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="#9c958a" stroke-width="0.7"/></pattern>'
    + '<linearGradient id="gEsp" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eef2f4"/><stop offset=".5" stop-color="#c9d2d8"/><stop offset="1" stop-color="#f4f6f7"/></linearGradient>';

  // cor do vidro pela chave
  function corVidro(k){
    k = String(k||'');
    if(/esp/.test(k)) return 'url(#gEsp)';
    if(/fume/.test(k)) return '#bfc6c9';
    if(/jat/.test(k)) return '#eef3f4';
    if(/serig/.test(k)) return '#d8ecef';
    return '#d7eff6';
  }
  function reflexo(x,y,w,h){
    var s='', k=Math.min(w,h)*0.35;
    s += ln(x+w*0.18, y+h*0.30, x+w*0.18+k*0.5, y+h*0.30-k*0.5, {c:'#ffffff', w:1.6});
    s += ln(x+w*0.18, y+h*0.42, x+w*0.18+k*0.8, y+h*0.42-k*0.8, {c:'#ffffff', w:1.2});
    return s;
  }

  // ════════════════ MARCENARIA ════════════════
  function marc(d){
    var L=+d.L||0, A=+d.A||0, P=+d.P||0;
    if(!L || !A){ return null; }
    var portas=+d.portas||0, gav=+d.gavetas||0, prat=+d.prat||0, div=+d.divis||0;
    var lateral = P>0;
    var areaW = lateral ? 236 : 300, areaH = 178;
    var sc = fit(L + (lateral?0:0), A, areaW, areaH);
    var fw = L*sc, fh = A*sc;
    var x0 = 26 + (areaW-fw)/2, y0 = 14 + (areaH-fh)/2;
    var s = '';
    var chFr = porId(CFG.chapas, d.chapaFrente) || porId(CFG.chapas, d.chapa) || {nome:''};
    var corFrente = /branc/i.test(chFr.nome) ? '#ffffff' : '#efe3cc';
    // sem rodapé de madeira; só desenha pés quando o item tem "pé regulável" nas ferragens
    var nPes = +((d.acess||{}).pe)||0, rodape = nPes>0 ? Math.min(10*sc, fh*0.12) : 0;

    // caixa
    s += rc(x0, y0, fw, fh, {f:'#fbf8f1', w:1.6});
    var ix = x0, iy = y0, iw = fw, ih = fh - rodape;
    if(rodape){
      s = rc(x0, y0, fw, ih, {f:'#fbf8f1', w:1.6});
      var visiveis = Math.max(2, Math.min(4, Math.ceil(nPes/2)));
      for(var pp=0; pp<visiveis; pp++){ var pxp = x0 + 8 + (fw-16)*pp/(visiveis-1); s += rc(pxp-3, y0+ih, 6, rodape, {f:'#9aa0a6', w:0.7}); }
    }

    // divisão gaveteiro x portas
    var gx = ix, gw = 0;
    if(gav>0 && portas>0){ gw = Math.min(iw*0.42, Math.max(45*sc, iw*0.3)); gx = ix + iw - gw; }
    else if(gav>0){ gw = iw; gx = ix; }
    var pw = iw - (portas>0 && gav>0 ? gw : (portas>0 ? 0 : iw));
    if(portas>0 && gav===0) pw = iw;

    // prateleiras: internas (tracejado) quando tem porta; visíveis quando aberto
    var zonaPrat = portas>0 ? {x:ix, w:pw} : {x:ix, w:(gav>0?iw:iw)};
    if(prat>0){
      var hAberta = gav>0 && portas===0 ? ih*0.55 : ih;
      for(var i=1;i<=prat;i++){
        var yy = iy + hAberta*i/(prat+1);
        if(portas>0) s += ln(zonaPrat.x+2, yy, zonaPrat.x+zonaPrat.w-2, yy, {c:FINO, w:0.8, d:'4 3'});
        else s += rc(zonaPrat.x+2, yy-1.2, zonaPrat.w-4, 2.4, {f:'#e7dcc4', w:0.6});
      }
    }
    // divisórias
    for(var j=1;j<=div;j++){
      var xx = ix + (portas>0?pw:iw)*j/(div+1), yFim = (gav>0 && portas===0) ? iy+ih*0.55 : iy+ih-2;
      s += ln(xx, iy+2, xx, yFim, {c:FINO, w:0.8, d:portas>0?'4 3':''});
    }
    // portas
    if(portas>0){
      var dw = pw/portas;
      for(var k=0;k<portas;k++){
        var px = ix + dw*k, gap = 1.6;
        s += rc(px+gap, iy+gap, dw-gap*2, ih-gap*2, {f:corFrente, w:1.1});
        // dobradiça à esquerda nas portas pares, à direita nas ímpares (pares abrem pro meio)
        var dobEsq = (portas===1) ? true : (k%2===0);
        var hx = dobEsq ? px+gap : px+dw-gap, ox = dobEsq ? px+dw-gap : px+gap;
        s += ln(ox, iy+gap, hx, iy+ih/2, {c:FINO, w:0.7, d:'5 3'}) + ln(hx, iy+ih/2, ox, iy+ih-gap, {c:FINO, w:0.7, d:'5 3'});
        // puxador
        var pxh = dobEsq ? px+dw-gap-6 : px+gap+6, ph = Math.min(ih*0.18, 26);
        var py = d.movel==='aereo' ? iy+ih-ph-8 : (d.movel==='balcao'||d.movel==='gabinete' ? iy+8 : iy+ih/2-ph/2);
        s += ln(pxh, py, pxh, py+ph, {w:2.2, c:'#55504a'});
      }
    }
    // gavetas
    if(gav>0){
      var cols = (portas===0 && gav>4 && iw > 90*sc) ? 2 : 1, porCol = Math.ceil(gav/cols);
      var gaH = portas===0 && prat>0 ? ih*0.45 : ih, gaY = iy + ih - gaH, cw = gw/cols;
      var cont = 0;
      for(var c=0;c<cols;c++){
        for(var r=0;r<porCol && cont<gav;r++, cont++){
          var hh = gaH/porCol, gy = gaY + hh*r, gx2 = gx + cw*c;
          s += rc(gx2+1.6, gy+1.6, cw-3.2, hh-3.2, {f:corFrente, w:1.1});
          var hw = Math.min(cw*0.32, 30);
          s += ln(gx2+cw/2-hw/2, gy+Math.min(9, hh*0.28), gx2+cw/2+hw/2, gy+Math.min(9, hh*0.28), {w:2.2, c:'#55504a'});
        }
      }
    }
    // cotas
    s += cotaH(x0, x0+fw, y0+fh+12, cm(L), y0+fh+1);
    s += cotaV(x0-12, y0, y0+fh, cm(A), x0-1);

    // vista lateral
    if(lateral){
      var sP = P*sc, lx = x0+fw+34, maxP = W-lx-24;
      if(sP > maxP){ sP = maxP; }
      s += rc(lx, y0, sP, fh, {f:'url(#hMadeira)', w:1.2});
      if(rodape){ s += rc(lx, y0+ih, sP, rodape+1, {f:'#fff', c:'#fff', w:0}) + rc(lx+5, y0+ih, 5, rodape, {f:'#9aa0a6', w:0.6}) + rc(lx+sP-10, y0+ih, 5, rodape, {f:'#9aa0a6', w:0.6}); }
      for(var t=1;t<=prat && portas>0;t++){ var ys = iy + ih*t/(prat+1); s += ln(lx+3, ys, lx+sP-3, ys, {c:FINO, w:0.7, d:'3 2'}); }
      s += ln(lx+sP-2, y0+2, lx+sP-2, y0+fh-2, {c:'#55504a', w:1.6}); // frente
      s += cotaH(lx, lx+sP, y0+fh+12, cm(P), y0+fh+1);
      s += txt(lx+sP/2, y0-4, 'LATERAL', {c:FINO, fs:7.5, b:1});
      s += txt(x0+fw/2, y0-4, 'FRENTE', {c:FINO, fs:7.5, b:1});
    }
    var mv = porId(CFG.moveis, d.movel) || {nome:'Móvel'};
    var info = [portas?portas+' porta'+(portas>1?'s':''):'', gav?gav+' gaveta'+(gav>1?'s':''):'', prat?prat+' prat.':''].filter(Boolean).join(' · ');
    return svg(moldura((d.nome||mv.nome).slice(0,46), info) + s, DEFS);
  }

  // ════════════════ VIDRAÇARIA ════════════════
  function vid(d){
    var L=+d.L||0, A=+d.A||0; if(!L||!A) return null;
    var t = d.tipo, cor = corVidro(d.vidro), s = '';
    var preto = d.kitCor==='preto', perfil = preto ? '#2b2b2b' : '#b9bec2';
    var fixoL = t==='pivotante' ? (+d.fixoL||0) : 0, bandH = t==='pivotante' ? (+d.bandH||0) : 0;
    var LB = t==='box' && d.boxTipo==='canto' ? (+d.LB||80) : 0;
    var totW = L + fixoL + (LB?LB+12:0), totH = A + bandH;
    var sc = fit(totW, totH + (t==='guarda'?14:0), 290, 172);
    var fw = L*sc, fh = A*sc, bw = fixoL*sc, bh = bandH*sc, lbw = LB*sc;
    var x0 = 36 + (290 - (fw+bw+(LB?lbw+12*sc:0)))/2, y0 = 16 + (172 - (fh+bh))/2;
    var yP = y0 + bh; // topo da porta

    function vidro(x,y,w,h,fixo,num){
      var r = rc(x,y,w,h,{f:cor, w:1.1});
      if(fixo) r += rc(x,y,w,h,{f:'url(#hFixo)', w:0});
      r += reflexo(x,y,w,h);
      if(num!=null) r += txt(x+w/2, y+h/2+4, num, {c:'#4c6b75', fs:11, b:1});
      return r;
    }
    function setaH(xa, xb, y){ // seta de correr ↔
      var m = (xa+xb)/2, l = Math.min((xb-xa)*0.28, 24);
      return ln(m-l, y, m+l, y, {c:'#c0392b', w:1.4}) + '<path d="M'+n(m+l)+' '+n(y)+' l-6 -3.5 v7 z M'+n(m-l)+' '+n(y)+' l6 -3.5 v7 z" fill="#c0392b"/>';
    }
    function setaUni(xa, xb, y, dir){
      var m=(xa+xb)/2, l=Math.min((xb-xa)*0.25,22), a=m-l*dir, b=m+l*dir;
      return ln(a,y,b,y,{c:'#c0392b',w:1.4}) + '<path d="M'+n(b)+' '+n(y)+' l'+(-6*dir)+' -3.5 v7 z" fill="#c0392b"/>';
    }

    if(t==='pivotante'){
      var fol = +d.folhas===2 ? 2 : 1, w1 = fw/fol;
      for(var i=0;i<fol;i++){
        var xi = x0 + w1*i;
        s += vidro(xi+1, yP+1, w1-2, fh-2, false);
        var piv = fol===1 ? xi+9 : (i===0 ? xi+9 : xi+w1-9), op = fol===1 ? xi+w1-2 : (i===0 ? xi+w1-2 : xi+2);
        s += '<circle cx="'+n(piv)+'" cy="'+n(yP+5)+'" r="2.4" fill="'+TINTA+'"/><circle cx="'+n(piv)+'" cy="'+n(yP+fh-5)+'" r="2.4" fill="'+TINTA+'"/>';
        s += ln(piv, yP+5, piv, yP+fh-5, {c:FINO, w:0.6, d:'2 3'});
        s += ln(op, yP+2, piv, yP+fh/2, {c:FINO, w:0.7, d:'5 3'}) + ln(piv, yP+fh/2, op, yP+fh-2, {c:FINO, w:0.7, d:'5 3'});
        if(+d.puxador>0){ var pxx = fol===1 ? xi+w1-12 : (i===0 ? xi+w1-12 : xi+12); s += rc(pxx-1.6, yP+fh*0.32, 3.2, fh*0.36, {f:'#9aa0a6', c:'#555', w:0.7, r:1.5}); }
        if(+d.mola>0) s += rc(piv-6, yP+fh+1, 12, 4, {f:'#555', c:'#555', w:0.5});
      }
      if(fixoL) { s += vidro(x0+fw, yP+1, bw-1, fh-2, true, 'FIXO'); }
      if(bandH) { s += vidro(x0+1, y0+1, fw+bw-2, bh-2, true); s += txt(x0+(fw+bw)/2, y0+bh/2+3, 'BANDEIROLA', {c:'#4c6b75', fs:7.5, b:1}); }
      s += rc(x0, y0, fw+bw, fh+bh, {w:1.6});
    }
    else if(t==='correr' || (t==='box' && d.boxTipo!=='fixo' && d.boxTipo!=='canto') || t==='janela'){
      var nf = t==='correr' ? (+d.folhas||2) : t==='janela' ? (+d.folhas===4?4:2) : (d.boxTipo==='4p'?4:2);
      var moveis = t==='correr' ? (nf===1?1:2) : (nf===4?2:1);
      s += rc(x0-3, yP-3, fw+6, fh+6, {f:perfil, w:1.4});
      var ww = fw/nf;
      var movIdx = [];
      if(nf===2) movIdx = moveis===2 ? [0,1] : [1];
      else if(nf===3) movIdx = [0,2];
      else movIdx = [1,2];
      for(var f=0; f<nf; f++){
        var mov = movIdx.indexOf(f)>=0, off = mov ? 2.5 : 0;
        s += vidro(x0+ww*f+1, yP+1+off, ww-2+(f<nf-1&&mov?4:0), fh-2-off, !mov, f+1);
        if(mov){
          var dir = f < nf/2 ? 1 : -1;
          s += (nf===2 && moveis===2) ? setaUni(x0+ww*f, x0+ww*(f+1), yP+fh*0.62, f===0?1:-1) : (nf===2 ? setaH(x0+ww*f, x0+ww*(f+1), yP+fh*0.62) : setaUni(x0+ww*f, x0+ww*(f+1), yP+fh*0.62, dir));
          if(+d.puxador>0 && t==='correr') s += rc(x0+ww*f+(dir>0?6:ww-9), yP+fh*0.38, 3, fh*0.22, {f:'#9aa0a6', c:'#555', w:0.6, r:1.5});
        }
      }
      s += ln(x0-3, yP-1, x0+fw+3, yP-1, {c:preto?'#111':'#7f868b', w:2.4}) + ln(x0-3, yP+fh+1, x0+fw+3, yP+fh+1, {c:preto?'#111':'#7f868b', w:2.4});
    }
    else if(t==='box' && d.boxTipo==='canto'){
      s += rc(x0-2, yP-2, fw+4, fh+4, {f:perfil, w:1.2});
      s += vidro(x0+1, yP+1, fw/2, fh-2, true, 'A') + vidro(x0+fw/2, yP+3.5, fw/2-1, fh-4.5, false);
      s += setaUni(x0+fw/2, x0+fw, yP+fh*0.62, -1);
      var xb = x0+fw+12*sc;
      s += rc(xb-2, yP-2, lbw+4, fh+4, {f:perfil, w:1.2});
      s += vidro(xb+1, yP+3.5, lbw/2, fh-4.5, false) + vidro(xb+lbw/2, yP+1, lbw/2-1, fh-2, true, 'B');
      s += setaUni(xb, xb+lbw/2, yP+fh*0.62, 1);
      s += cotaH(xb, xb+lbw, yP+fh+12, cm(LB), yP+fh+3);
      s += txt(x0+fw/2, yP-6, 'LADO A', {c:FINO, fs:7.5, b:1}) + txt(xb+lbw/2, yP-6, 'LADO B', {c:FINO, fs:7.5, b:1});
    }
    else if(t==='espelho'){
      s += vidro(x0, yP, fw, fh, false);
      if(d.fixacao!=='colado'){ [[8,8],[fw-8,8],[8,fh-8],[fw-8,fh-8]].forEach(function(p){ s += '<circle cx="'+n(x0+p[0])+'" cy="'+n(yP+p[1])+'" r="3" fill="#c9a84c" stroke="#7a5d14" stroke-width="0.7"/>'; }); }
      s += rc(x0, yP, fw, fh, {w:1.4});
    }
    else if(t==='basculante'){
      s += rc(x0-3, yP-3, fw+6, fh+6, {f:perfil, w:1.4});
      s += vidro(x0+1, yP+1, fw-2, fh-2, false);
      s += ln(x0-6, yP+fh/2, x0+fw+6, yP+fh/2, {c:'#c0392b', w:0.9, d:'6 3 2 3'});
      s += txt(x0+fw+8, yP+fh/2+3, 'eixo', {c:'#c0392b', fs:7.5, a:'start'});
    }
    else if(t==='guarda'){
      var piso = yP+fh;
      s += rc(x0-14, piso, fw+28, 9, {f:'url(#hPiso)', c:'#9c958a', w:0.8});
      var nPan = Math.max(1, Math.round(L/110)), pwd = fw/nPan;
      for(var g=0; g<nPan; g++){
        s += vidro(x0+pwd*g+1.5, yP, pwd-3, fh-6, false);
        s += rc(x0+pwd*g+pwd*0.2-3, piso-8, 6, 8, {f:'#9aa0a6', w:0.7}) + rc(x0+pwd*g+pwd*0.8-3, piso-8, 6, 8, {f:'#9aa0a6', w:0.7});
      }
    }
    else { // comum, vidro_fixo, box fixo
      s += vidro(x0, yP, fw, fh, t!=='comum', t==='comum'?null:'FIXO');
      s += rc(x0, yP, fw, fh, {w:1.4});
      if(t==='vidro_fixo' && d.fixVidro==='suporte'){
        var nc = (d.supCanto===''||d.supCanto==null) ? 4 : +d.supCanto, nm = +d.supCentro||0;
        [[0,0],[fw,0],[0,fh],[fw,fh]].slice(0,nc).forEach(function(p){ s += rc(x0+p[0]-4, yP+p[1]-4, 8, 8, {f:'#9aa0a6', w:0.8}); });
        for(var m=1;m<=nm;m++){ s += rc(x0+fw*m/(nm+1)-4, yP+fh-4, 8, 8, {f:'#9aa0a6', w:0.8}); }
      }
    }

    s += cotaH(x0, x0+fw+bw, yP+fh+(t==='guarda'?22:14), cm(L+fixoL), yP+fh+3);
    s += cotaV(x0-14, y0, yP+fh, cm(A+bandH), x0-3);
    var V = (VID.cfg().vidros||{})[d.vidro] || {nome:''};
    var tl = (porId(VID_TIPOS, t)||{nome:'Vidro'}).nome;
    return svg(moldura((d.nome||tl).slice(0,40), V.nome + (t!=='espelho'&&t!=='comum'&&t!=='vidro_fixo'&&t!=='guarda'&&t!=='pivotante'?' · kit '+(preto?'preto':'branco'):'')) + s, DEFS);
  }

  // ════════════════ SERRALHERIA ════════════════
  function serr(d){
    var sv = porId(CFG.serr, d.serv) || {id:'outro', un:'m2', nome:'Serralheria'};
    var id = sv.id, s = '';
    var L = sv.un==='m' ? (parseNum(d.metros)*100||0) : (+d.L||0);
    var A = +d.A || (id==='guarda'?110:(id==='corrimao'?90:0));
    if(sv.un==='un' && id!=='escada') return null;
    if(id==='escada'){ L = L||280; A = A||280; }
    if(!L || !A) return null;
    var sc = fit(L, A, 290, 168), fw = L*sc, fh = A*sc;
    var x0 = 38 + (290-fw)/2, y0 = 16 + (168-fh)/2, aco = '#4a4f55';
    var extras = (d.extras||{});

    if(id==='portao' || id==='portao_al'){
      var duas = L >= 250, wf = duas ? fw/2 : fw;
      for(var f=0; f<(duas?2:1); f++){
        var xf = x0 + wf*f;
        s += rc(xf+1, y0, wf-2, fh, {f:id==='portao_al'?'#e8eaec':'#f1efea', c:aco, w:2.2});
        s += ln(xf+1, y0+fh*0.5, xf+wf-1, y0+fh*0.5, {c:aco, w:1.6});
        if(id==='portao_al'){ for(var r=1; r<12; r++){ var yy=y0+fh*r/12; s += ln(xf+3, yy, xf+wf-3, yy, {c:'#b4b9be', w:0.8}); } }
        else { var nb = Math.max(3, Math.round((wf/sc)/12)); for(var b=1;b<nb;b++){ var xb=xf+wf*b/nb; s += ln(xb, y0+2, xb, y0+fh-2, {c:aco, w:1.2}); } }
        s += rc(xf+(duas&&f===0?wf-10:6), y0+fh*0.46, 4, fh*0.08, {f:'#222', w:0});
      }
      s += ln(x0-14, y0+fh+1, x0+fw+14, y0+fh+1, {c:'#9c958a', w:2});
      if(+extras.motor>0) s += rc(x0+fw-26, y0+fh-14, 22, 12, {f:'#c9a84c', c:'#7a5d14', w:0.8}) + txt(x0+fw-15, y0+fh-5, 'M', {c:'#3a2a00', fs:8, b:1});
    }
    else if(id==='grade'){
      s += rc(x0, y0, fw, fh, {f:'#f3f7f8', c:aco, w:2});
      var nv = Math.max(3, Math.round(L/12)); for(var i=1;i<nv;i++){ var x=x0+fw*i/nv; s += ln(x, y0, x, y0+fh, {c:aco, w:1.2}); }
      s += ln(x0, y0+fh*0.33, x0+fw, y0+fh*0.33, {c:aco, w:1.4}) + ln(x0, y0+fh*0.66, x0+fw, y0+fh*0.66, {c:aco, w:1.4});
    }
    else if(id==='guarda' || id==='corrimao'){
      var piso = y0+fh;
      s += rc(x0-12, piso, fw+24, 8, {f:'url(#hPiso)', c:'#9c958a', w:0.8});
      var np = Math.max(2, Math.round(L/120)+1);
      for(var p=0;p<np;p++){ var xp = x0 + fw*p/(np-1); s += ln(xp, y0, xp, piso, {c:aco, w:2.4}); }
      s += ln(x0-4, y0, x0+fw+4, y0, {c:aco, w:3.2});
      if(id==='guarda'){ var nbal = Math.max(4, Math.round(L/12)); for(var k=1;k<nbal;k++){ var xk = x0+fw*k/nbal; s += ln(xk, y0+4, xk, piso-6, {c:aco, w:0.9}); } s += ln(x0, piso-6, x0+fw, piso-6, {c:aco, w:1.4}); }
    }
    else if(id==='cobertura'){
      s += ln(x0, y0+fh, x0+fw, y0+fh, {c:aco, w:2}) + ln(x0, y0+fh, x0+fw/2, y0, {c:aco, w:2}) + ln(x0+fw/2, y0, x0+fw, y0+fh, {c:aco, w:2});
      var nt = 6; for(var q=1;q<nt;q++){ var xq = x0+fw*q/nt, yq = y0 + fh*Math.abs(xq-(x0+fw/2))/(fw/2); s += ln(xq, y0+fh, xq, yq, {c:aco, w:1}); if(q<nt) s += ln(xq, y0+fh, x0+fw*(q+ (q<nt/2?1:-1))/nt, y0 + fh*Math.abs(x0+fw*(q+(q<nt/2?1:-1))/nt-(x0+fw/2))/(fw/2), {c:aco, w:0.8}); }
    }
    else if(id==='escada'){
      var deg = Math.max(8, Math.round(A/18)), dx = fw/deg, dy = fh/deg, path='M'+n(x0)+' '+n(y0+fh);
      for(var e=0;e<deg;e++){ path += ' v'+n(-dy)+' h'+n(dx); }
      s += '<path d="'+path+'" fill="none" stroke="'+aco+'" stroke-width="1.8"/>' + ln(x0, y0+fh, x0+fw, y0, {c:aco, w:1.2, d:'5 3'});
    }
    else { s += rc(x0, y0, fw, fh, {f:'#f1efea', c:aco, w:2}); }

    s += cotaH(x0, x0+fw, y0+fh+(id==='guarda'||id==='corrimao'?20:13), sv.un==='m' ? n2(L/100)+' m' : cm(L), y0+fh+3);
    if(id!=='escada' || true) s += cotaV(x0-14, y0, y0+fh, cm(A), x0-3);
    return svg(moldura((d.nome||sv.nome).slice(0,40), d.material||(extras.pintura?'com pintura':'')) + s, DEFS);
  }

  function cadSVG(it){
    if(!it) return null;
    var d = it.dados || it;
    try{
      if(it.cat==='marc') return marc(d);
      if(it.cat==='vid') return vid(d);
      if(it.cat==='serr') return serr(d);
    }catch(e){ console.warn('CAD', e); }
    return null;
  }
  function cadDataURL(it){ var s = cadSVG(it); return s ? 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s) : ''; }
  return { svg:cadSVG, url:cadDataURL };
})();
