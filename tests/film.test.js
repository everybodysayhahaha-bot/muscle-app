// 画面録画の緑の枠から、動画の部分と使う範囲を見つける計算のテスト
const test=require('node:test'),assert=require('node:assert/strict'),F=require('../film.js');
const W=360,H=800,pic=(...R)=>{const d=new Uint8ClampedArray(W*H*4);for(let i=0;i<W*H;i++)d.set([36,26,36,255],i*4);for(const[x0,y0,x1,y1,c]of R)for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)d.set(c,(y*W+x)*4);return d};
const G=[10,215,95,255],K=[120,110,100,255],frame=(x0,y0,x1,y1,t=7)=>[[x0-t,y0-t,x1+t,y1+t,G],[x0,y0,x1,y1,K]];
const close=(q,x0,y0,x1,y1)=>{assert.ok(q,'枠が見つからない');[x0/W,y0/H,x1/W,y1/H].forEach((v,i)=>assert.ok(Math.abs(q[i]-v)<.012,`${i}: ${q[i]} と ${v}`))};
test('横長の動画の枠を見つける',()=>close(F.find(pic(...frame(20,130,340,310)),W,H),20,130,340,310));
test('縦長の動画の枠を見つける',()=>close(F.find(pic(...frame(90,60,270,380)),W,H),90,60,270,380));
test('録画の丸いボタンが枠に少し重なっても見つける',()=>close(F.find(pic(...frame(20,130,340,310),[320,150,360,190,[240,60,60,255]]),W,H),20,130,340,310));
test('動画の中に緑の物が映っていても、外側の枠を使う',()=>close(F.find(pic(...frame(20,130,340,310),[60,200,200,300,G]),W,H),20,130,340,310));
test('枠が無い絵、緑の面だけの絵では見つけない',()=>{assert.equal(F.find(pic([20,130,340,310,K]),W,H),null);assert.equal(F.find(pic([20,130,340,310,G]),W,H),null);assert.equal(F.find(pic([0,790,360,800,G]),W,H),null)});
test('枠が出ていた時間を使う範囲にし、いちばん長い区間を選ぶ',async()=>{const c=[.05,.2,.95,.4],on=t=>t>3.2&&t<5||t>9.37&&t<21.81,q=await F.span(async t=>on(t)?c:null,30);assert.ok(Math.abs(q.a-9.45)<.06,q.a);assert.ok(Math.abs(q.b-21.73)<.06,q.b);assert.deepEqual(q.crop,c)});
test('枠が一度も出ていない録画は null',async()=>assert.equal(await F.span(async()=>null,12),null));
