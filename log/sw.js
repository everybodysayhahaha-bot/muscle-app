// 電波がなくても開けるように、記録アプリのファイルを端末に保存する。3Dアプリ(../sw.js)とは保存場所を分ける
// FILES は tools/stamp.js が {ファイル名: 中身の指紋} に置き換える。中身が変わったファイルだけ取り直す
const FILES={"index.html": "2cf4513a1041", "ui.js": "2ec32b321d85", "db.js": "1e62134bb1dc", "model.js": "16ee03f602c4", "moves.js": "ce76856c3f59", "../motions.js": "a20d53b65fdd", "../exercises.js": "d287f40ba2c7", "manifest.webmanifest": "0f3ec70d06c4", "icon-192.png": "cda80ed9143b", "icon-512.png": "311643e7b74d"},CACHE='kinlog',base=new URL('./',self.location).href;
const url=f=>new URL(f,base).href,key=f=>url(f)+'?'+FILES[f],BY=Object.fromEntries(Object.keys(FILES).map(f=>[url(f),f]));
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(CACHE);
  await Promise.all(Object.keys(FILES).map(async f=>{if(await c.match(key(f)))return;const r=await fetch(url(f),{cache:'no-cache'});if(!r.ok)throw Error(f+' '+r.status);await c.put(key(f),r)}))})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{const c=await caches.open(CACHE),keep=new Set(Object.keys(FILES).map(key));
  await Promise.all((await c.keys()).map(q=>keep.has(q.url)||/^https:\/\/fonts\./.test(q.url)?0:c.delete(q)));await self.clients.claim()})()));
self.addEventListener('message',e=>{if(e.data==='skip')self.skipWaiting()});
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;const u=new URL(q.url);
  if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){e.respondWith((async()=>{const c=await caches.open(CACHE),h=await c.match(q);if(h)return h;const r=await fetch(q);if(r.ok||r.type==='opaque')c.put(q,r.clone());return r})());return}
  const f=BY[u.origin+u.pathname]||(u.origin+u.pathname===base?'index.html':null);if(!f)return;
  e.respondWith((async()=>(await(await caches.open(CACHE)).match(key(f)))||fetch(q))())});
