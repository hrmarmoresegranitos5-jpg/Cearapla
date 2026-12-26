// Service worker "rede primeiro": sempre tenta a versão nova; sem internet, usa a cópia guardada.
// Não precisa trocar número de versão a cada atualização (mesma ideia do app HR).
var CACHE = 'ceara-gestao-v3';
var ARQS = ['./','index.html','styles.css','cp-util.js','cp-config.js','cp-db.js','cp-vid-motor.js','cp-calc.js','cp-cad.js','cp-importar.js','logo.png','cp-orcamento.js','cp-pdf.js','cp-gestao.js','cp-app.js','manifest.json','icon-192.png','icon-512.png','apple-touch-icon.png'];
self.addEventListener('install', function(e){
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function(c){ return Promise.all(ARQS.map(function(u){ return c.add(u).catch(function(){}); })); }));
});
self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(ks){ return Promise.all(ks.filter(function(k){ return k.indexOf('ceara-gestao-')===0 && k!==CACHE; }).map(function(k){ return caches.delete(k); })); }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener('fetch', function(e){
  if(e.request.method!=='GET') return;
  e.respondWith(
    fetch(e.request).then(function(r){
      if(r && r.ok && (r.type==='basic' || r.type==='cors')){ var cp=r.clone(); caches.open(CACHE).then(function(c){ c.put(e.request, cp); }); }
      return r;
    }).catch(function(){ return caches.match(e.request, {ignoreSearch:true}).then(function(m){ return m || (e.request.mode==='navigate' ? caches.match('index.html') : Response.error()); }); })
  );
});
