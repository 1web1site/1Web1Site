var C='site-v4',FILES=['./','index.html','todo.html','site.css','short-five.html','ai-at-home.html','college-checklist.html','curious-corner.html','ai-explained.html','legal.html','diary.html','email.js','manifest.webmanifest','Docs/images/icon-192.png','Docs/images/icon-512.png','Docs/images/apple-touch-icon.png'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(C).then(function(c){return Promise.all(FILES.map(function(f){return c.add(f).catch(function(){})}))}));self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim())});
/* network first, so updates show up; saved copy when offline */
self.addEventListener('fetch',function(e){
  var q=e.request;if(q.method!=='GET'||new URL(q.url).origin!==location.origin)return;
  e.respondWith(fetch(q).then(function(r){if(r.ok){var copy=r.clone();caches.open(C).then(function(c){c.put(q,copy)})}return r}).catch(function(){return caches.match(q,{ignoreSearch:true})}));
});
