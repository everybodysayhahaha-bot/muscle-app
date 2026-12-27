// 指紋がずれたまま公開すると、使っている端末に新しい中身が届かない
const test=require('node:test'),{execFileSync}=require('child_process'),path=require('path');
test('sw.js の指紋がファイルの中身と合っている',()=>{execFileSync(process.execPath,[path.join(__dirname,'../tools/stamp.js'),'--check'],{stdio:'pipe'})});
