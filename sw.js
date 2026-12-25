// 電波がなくても開けるように、アプリのファイルを端末に保存する
// FILES は tools/make_app.py が {ファイル名: 中身の指紋} に置き換える。中身が変わったファイルだけ取り直す
// LAZY は大きいので、撮影の機能を初めて使ったときに保存する
const FILES={"OrbitControls.js": "b4c6e53f9853", "body.bin": "b2fc3db43eae", "body.json": "b8bb41ab6285", "capture.js": "e161a7aaa4f0", "clips.json": "4f53cda18c2b", "exercises.js": "d287f40ba2c7", "icon-180.png": "cf5bbe33f02e", "icon-192.png": "522570db0c3f", "icon-512.png": "bb9e480e616f", "index.html": "fd3ea3bf566f", "manifest.webmanifest": "0c02dc197ee3", "motions.js": "a20d53b65fdd", "pose.task": "4eaa5eb7a983", "record.js": "54b7733b9abf", "rig.js": "2a2d75dec3a6", "three.min.js": "f34446bf875b", "viewer.js": "0257588c6d26", "vision.js": "c8341c13009c", "vision_wasm.js": "4a97e2520ba5", "vision_wasm.wasm": "f00ec4731faa"},LAZY=["vision.js", "vision_wasm.js", "vision_wasm.wasm", "pose.task"],CACHE='sebone',base=new URL('./',self.location).href;
const key=f=>base+f+'?'+FILES[f];
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(CACHE);
  await Promise.all(Object.keys(FILES).filter(f=>!LAZY.includes(f)).map(async f=>{if(await c.match(key(f)))return;const r=await fetch(base+f,{cache:'no-cache'});if(!r.ok)throw Error(f+' '+r.status);await c.put(key(f),r)}))})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{const c=await caches.open(CACHE),keep=new Set(Object.keys(FILES).map(key));
  await Promise.all((await c.keys()).map(q=>keep.has(q.url)||!q.url.startsWith(base)?0:c.delete(q)))})()));
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;const u=new URL(q.url);
  if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){e.respondWith((async()=>{const c=await caches.open(CACHE),h=await c.match(q);if(h)return h;const r=await fetch(q);if(r.ok||r.type==='opaque')c.put(q,r.clone());return r})());return}
  if(!q.url.startsWith(base))return;const f=u.pathname.slice(new URL(base).pathname.length)||'index.html';if(!(f in FILES))return;
  e.respondWith((async()=>{const c=await caches.open(CACHE),h=await c.match(key(f));if(h)return h;const r=await fetch(q);if(r.ok&&LAZY.includes(f))e.waitUntil(c.put(key(f),r.clone()));return r})())});
