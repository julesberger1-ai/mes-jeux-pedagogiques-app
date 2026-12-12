// Service worker de l'app (mode hors ligne).
// C et F sont réécrits par outils/build.py : C = préfixe ci-dessous + empreinte du contenu, F = tous les fichiers publiés.
// Installation : le noyau (page + icônes) doit réussir ; le reste est téléchargé « au mieux » (un échec n'empêche pas l'installation).
// Page : réseau d'abord, mais au-delà de 3 s on sert la copie gardée (la mise à jour continue en arrière-plan).
// Autres fichiers : copie gardée d'abord, sinon réseau, et on garde la réponse si elle est correcte.
// Les caches dont le nom commence par « voix- » (voix enregistrées) survivent aux mises à jour de l'app.
const C="jeux-v85-22-14eba807";const F=["./", "index.html", "france-regions.json", "icon-180.png", "icon-192.png", "icon-512.png", "manifest.json", "regions.json", "fonts/atkinson-hyperlegible-latin-400-normal.woff2", "fonts/atkinson-hyperlegible-latin-700-normal.woff2", "fonts/bitter-latin-700-normal.woff2", "fonts/bitter-latin-800-normal.woff2", "fonts/lexend-latin-400-normal.woff2", "fonts/lexend-latin-700-normal.woff2", "fonts/lexend-latin-800-normal.woff2", "fonts/opendyslexic-latin-400-normal.woff2", "fonts/opendyslexic-latin-700-normal.woff2", "fonts/playwrite-fr-moderne-latin-400-normal.woff2", "sons/a.mp3", "sons/an.mp3", "sons/b.mp3", "sons/ch.mp3", "sons/d.mp3", "sons/e1.mp3", "sons/e2.mp3", "sons/e3.mp3", "sons/eu.mp3", "sons/f.mp3", "sons/g.mp3", "sons/gn.mp3", "sons/i.mp3", "sons/in.mp3", "sons/j.mp3", "sons/k.mp3", "sons/l.mp3", "sons/m.mp3", "sons/n.mp3", "sons/o.mp3", "sons/on.mp3", "sons/ou.mp3", "sons/p.mp3", "sons/r.mp3", "sons/s.mp3", "sons/t.mp3", "sons/u.mp3", "sons/v.mp3", "sons/wa.mp3", "sons/z.mp3"];
const NOYAU=["./","index.html","manifest.json","icon-192.png","icon-512.png","icon-180.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(NOYAU.filter(u=>F.includes(u)||u==="./")).then(()=>Promise.allSettled(F.filter(u=>!NOYAU.includes(u)).map(u=>c.add(u))))));self.skipWaiting();});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&!x.startsWith("voix-")).map(x=>caches.delete(x)))));self.clients.claim();});
const garder=(r,x)=>{if(x&&x.ok&&x.type!=="opaque"){const c=x.clone();caches.open(C).then(k=>k.put(r,c));}return x;};
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;
 const u=new URL(r.url);if(u.origin!==self.location.origin)return;
 if(r.mode==="navigate"||/index\.html$|sw\.js$|\/$/.test(u.pathname)){
  const reseau=fetch(r).then(x=>garder(r,x));
  const copie=()=>caches.match(r,{ignoreSearch:true}).then(x=>x||caches.match("index.html"));
  const delai=new Promise(ok=>setTimeout(ok,3000)).then(copie);
  e.respondWith(Promise.race([reseau.catch(copie),delai.then(x=>x||reseau)]).then(x=>x||reseau));
  e.waitUntil(reseau.catch(()=>{}));return;}
 if(u.pathname.includes("/voix/"))return; // voix enregistrées : gérées par VOIX (cache « voix-… »)
 e.respondWith(caches.match(r,{ignoreSearch:true}).then(x=>x||fetch(r).then(y=>garder(r,y))));});
