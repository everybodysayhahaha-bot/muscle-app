/* 記録に使う種目。id は記録と結び付いているので、変えたり使い回したりしない。
   form: 3Dアプリ「背中の筋肉と骨格」にある同じ種目の id(今は使っていない)
   main: 一覧での分け方。parts: セット数の数え方(主にねらう部位1、手伝う部位0.5)
   reps: 回数の範囲。step: 重さの刻みkg(0は重さを変えない)。rest: 休憩の秒。bw: 自重を足す種目(重さの欄は加重) */
(function(root){
const MAIN=['胸','背中','肩','二頭','三頭','脚'];
const STEP={バーベル:2.5,EZバー:2.5,ダンベル:2,ケーブル:5,マシン:5,自重:2.5};
const A=[6,10],B=[8,12],C=[10,15];
const p=(main,parts,reps,rest,o)=>({main,parts,reps,rest,...o});
const row=(o={})=>p('背中',{背中:1,二頭:.5,肩後:.5},B,120,o),curl=(o={})=>p('二頭',{二頭:1},C,90,o),press=(o={})=>p('肩',{肩前:1,肩横:.5,三頭:.5},B,120,o),light=(main,parts,o={})=>p(main,parts,C,90,o);
// 背中・肩・二頭の32種目の名前と器具
const NAME={
row:['ベントオーバーロウ','バーベル'],tbar:['Tバーロウ','バーベル'],invrow:['斜め懸垂','自重'],smithrow:['スミスマシン斜め懸垂','マシン'],
seatrow:['シーテッドロウ','ケーブル'],widerow:['ワイドケーブルロウ','ケーブル'],mrow:['胸当てつきロウマシン','マシン'],cstbar:['胸当てつきTバーロウ','マシン'],
dbrow:['ワンハンドロウ','ダンベル'],pullup:['懸垂','自重'],chinup:['チンアップ(逆手)','自重'],latpull:['ラットプルダウン','ケーブル'],
sapull:['ストレートアームプルダウン','ケーブル'],iyt:['I-Y-Tレイズ','ダンベル'],yincline:['インクラインYレイズ','ダンベル'],yraise:['床でYレイズ','自重'],
traise:['うつ伏せTレイズ','ダンベル'],proneer:['うつ伏せ外旋','ダンベル'],scaption:['スキャプション','ダンベル'],facepull:['フェイスプル','ケーブル'],
deadlift:['デッドリフト','バーベル'],inclinecurl:['インクラインカール','ダンベル'],preachercurl:['プリーチャーカール','EZバー'],spidercurl:['スパイダーカール','ダンベル'],
sideraise:['サイドレイズ','ダンベル'],shoulderpress:['ショルダープレス','ダンベル'],militarypress:['ミリタリープレス','バーベル'],machinepress:['ショルダープレスマシン','マシン'],
smithpress:['スミスマシンショルダープレス','マシン'],machineraise:['サイドレイズマシン','マシン'],reardelt:['リアデルトマシン','マシン'],cableraise:['ケーブルサイドレイズ','ケーブル']};
const FORM={
row:row({reps:A,rest:150}),tbar:row({reps:A,rest:150}),invrow:row({step:0}),smithrow:row({step:0}),seatrow:row(),widerow:row(),mrow:row(),cstbar:row({step:2.5}),dbrow:row(),
pullup:row({reps:A,rest:150,bw:1}),chinup:p('背中',{背中:1,二頭:.5},A,150,{bw:1}),latpull:row(),sapull:light('背中',{背中:1}),
iyt:light('背中',{背中:.5,肩後:.5},{step:1}),yincline:light('背中',{背中:.5,肩後:.5},{step:1}),yraise:light('背中',{背中:.5,肩後:.5},{step:0}),traise:light('背中',{背中:.5,肩後:1},{step:1}),proneer:light('肩',{肩後:.5},{step:1}),scaption:light('肩',{肩横:.5,肩前:.5},{step:1}),facepull:light('肩',{肩後:1,背中:.5}),
deadlift:p('背中',{背中:1,脚:1},[4,8],180),inclinecurl:curl(),preachercurl:curl(),spidercurl:curl(),
sideraise:light('肩',{肩横:1},{step:1}),shoulderpress:press(),militarypress:press({reps:A,rest:150}),machinepress:press(),smithpress:press({step:2.5}),machineraise:light('肩',{肩横:1}),reardelt:light('肩',{肩後:1}),cableraise:light('肩',{肩横:1},{step:2.5})};
const chest=(o={})=>p('胸',{胸:1,三頭:.5,肩前:.5},B,120,o),fly=()=>p('胸',{胸:1},C,90),tri=(o={})=>p('三頭',{三頭:1},C,90,o),leg=(reps,rest,o)=>p('脚',{脚:1},reps,rest,o);
// ほかの種目 [id, 名前, 器具, 値]
const MORE=[
['bench','ベンチプレス','バーベル',chest({reps:A,rest:150})],['inclinebench','インクラインベンチプレス','バーベル',chest({reps:A,rest:150})],['dbbench','ダンベルベンチプレス','ダンベル',chest()],['inclinedb','インクラインダンベルプレス','ダンベル',chest()],['smithbench','スミスマシンベンチプレス','マシン',chest({step:2.5})],['chestpress','チェストプレス','マシン',chest()],['dips','ディップス','自重',chest({bw:1})],['dbfly','ダンベルフライ','ダンベル',fly()],['inclinedbfly','インクラインダンベルフライ','ダンベル',fly()],['cablefly','ケーブルフライ','ケーブル',fly()],['pecdeck','ペックデック','マシン',fly()],
['pushdown','プレスダウン','ケーブル',tri()],['overheadext','オーバーヘッドエクステンション','ケーブル',tri()],['lyingext','ライイングエクステンション','EZバー',tri()],['closebench','ナローベンチプレス','バーベル',p('三頭',{三頭:1,胸:.5,肩前:.5},A,150)],
['barcurl','バーベルカール','バーベル',curl({reps:B})],['dbcurl','ダンベルカール','ダンベル',curl()],['hammercurl','ハンマーカール','ダンベル',curl()],['cablecurl','ケーブルカール','ケーブル',curl()],
['squat','スクワット','バーベル',leg(A,180)],['legpress','レッグプレス','マシン',leg(B,150,{step:10})],['bulgarian','ブルガリアンスクワット','ダンベル',leg(B,120)],['rdl','ルーマニアンデッドリフト','バーベル',leg(A,150)],['legext','レッグエクステンション','マシン',leg(C,90)],['legcurl','レッグカール','マシン',leg(C,90)],['calf','カーフレイズ','マシン',leg(C,90)]];
const fill=(id,name,tool,v)=>({id,name,tool,step:STEP[tool],...v});
const chestOf=m=>m[3].main==='胸',MOVES=[...MORE.filter(chestOf),...Object.keys(FORM).map(id=>[id,...NAME[id],{...FORM[id],form:id}]),...MORE.filter(m=>!chestOf(m))].map(a=>fill(...a));
const api={MAIN,TOOLS:Object.keys(STEP),STEP,MOVES,fill,own:(id,name,tool,main)=>fill(id,name,tool,{...p(main,{[main]:1},B,120),own:1,...(tool==='自重'?{bw:1}:{})})};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.MOVES=api;
})(typeof self!=='undefined'?self:this);
