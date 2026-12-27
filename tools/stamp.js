// sw.js の FILES に、各ファイルの中身の指紋(SHA-256の先頭12文字)を書き込む。アプリのファイルを変えたら実行する
//   node tools/stamp.js          書き込む
//   node tools/stamp.js --check  ずれていれば知らせて失敗する(tests/stamp.test.js で使う)
const fs=require('fs'),path=require('path'),{createHash}=require('crypto'),root=path.join(__dirname,'..'),check=process.argv.includes('--check');let bad=0;
for(const sw of ['sw.js','log/sw.js']){const p=path.join(root,sw),s=fs.readFileSync(p,'utf8'),m=s.match(/const FILES=(\{.*?\})/),F=JSON.parse(m[1]);
  for(const f in F){const h=createHash('sha256').update(fs.readFileSync(path.join(path.dirname(p),f))).digest('hex').slice(0,12);if(F[f]!==h){console.log(sw,f,F[f]||'(なし)','→',h);F[f]=h;bad++}}
  if(!check)fs.writeFileSync(p,s.replace(m[1],()=>JSON.stringify(F).replace(/":"/g,'": "').replace(/","/g,'", "')))}
if(check&&bad){console.error('指紋がずれています。 node tools/stamp.js を実行してください');process.exit(1)}
