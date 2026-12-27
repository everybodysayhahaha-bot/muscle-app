/* 記録から計算するもの: 次回の目標、体重の平均と傾向、メニューの順番。画面にも保存にも触らない(tests/log.test.js で確かめる) */
(function(root){
const sum=a=>a.reduce((x,y)=>x+y,0),clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),r2=x=>Math.round(x*100)/100;
/* 次回の目標
   hist: その種目の過去の記録。新しい順に {sets:[{kg,reps,rir}], pain}(準備運動は除いておく)
   ex: {reps:[下限,上限], step:重さの刻み(0は重さを変えない種目), bw:自重を足すか}
   o: {sets:今日のセット数, bw:体重kg(わからなければ無し)}
   why: up=重くする / rep=1回増やす / far=次の重さが遠いので回数で伸ばす / keep=余力を残して同じ回数 / again=前回落ちたので同じ目標 / pain=痛みの印 */
function next(hist,ex,o={}){
  if(!hist.length||!hist[0].sets.length)return null;
  const[lo,hi]=ex.reps,n=o.sets||hist[0].sets.length,S=hist[0].sets.slice(0,n);
  const out=(sets,why)=>{const a=sets.map(s=>({kg:s.kg,reps:s.reps}));while(a.length<n)a.push({...a[a.length-1]});return{sets:a,why}};
  if(hist[0].pain)return out(S,'pain');
  // 同じ重さで、前々回より合計が2回以上落ちた
  const P=hist[1]&&!hist[1].pain?hist[1].sets.slice(0,S.length):[],k=P.length;
  if(!o.once&&k&&P.every((s,i)=>s.kg===S[i].kg)&&sum(S.slice(0,k).map(s=>s.reps))<=sum(P.map(s=>s.reps))-2){
    const t=next(hist.slice(1),ex,{...o,sets:n,once:true});return out(t.why==='up'?P:t.sets,'again')}
  const more=(can,why)=>{ // 余力が大きいセット、同じなら回数の少ないセットを1回増やす
    let b=-1;S.forEach((s,i)=>{if(!can(s))return;const c=S[b],d=c?(s.rir??-1)-(c.rir??-1):1;if(d>0||d===0&&s.reps<c.reps)b=i});
    return out(S.map((s,i)=>i===b?{...s,reps:s.reps+1}:s),why)};
  if(!ex.step)return more(()=>true,'rep');
  if(!S.every(s=>s.reps>=hi))return more(s=>s.reps<hi,'rep');
  if(S.some(s=>s.rir===0))return out(S,'keep');
  // 刻みのぶん重くしたとき、同じ余力で何回できそうか
  const est=s=>{const L=s.kg+(ex.bw?o.bw||0:0),R=s.rir??1;return ex.bw&&!o.bw||L<=0?lo:Math.floor(30*(L*(1+(s.reps+R)/30)/(L+ex.step)-1)-R+1e-9)};
  if(est(S[0])<lo)return more(()=>true,'far');
  return out(S.map(s=>({kg:r2(s.kg+ex.step),reps:clamp(est(s),lo,hi)})),'up');
}
// 日付は 'YYYY-MM-DD'(端末の時刻)。差は日数で返す
const day=s=>{const[y,m,d]=s.split('-').map(Number);return Math.round(Date.UTC(y,m-1,d)/864e5)};
const ymd=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const shift=(s,n)=>{const[y,m,d]=s.split('-').map(Number);return ymd(new Date(y,m-1,d+n))};
const span=(body,to,n)=>{const t=day(to);return body.filter(b=>b.kg>0&&t-day(b.date)>=0&&t-day(b.date)<n)};
const avg7=(body,to)=>{const a=span(body,to,7);return a.length?sum(a.map(b=>b.kg))/a.length:null};
// 直近3週の体重の傾向(1週あたりの%)。6日分以上あり、2週間以上にまたがるときだけ出す
function trend(body,to){const a=span(body,to,21).map(b=>[day(b.date),b.kg]);if(a.length<6)return null;const x=a.map(p=>p[0]);if(Math.max(...x)-Math.min(...x)<13)return null;
  const mx=sum(x)/a.length,my=sum(a.map(p=>p[1]))/a.length;return 700*sum(a.map(p=>(p[0]-mx)*(p[1]-my)))/sum(x.map(v=>(v-mx)**2))/my}
// メニューは曜日ではなく順番で回す。最後に使ったものの次を返す
function turn(plans,sessions){if(!plans.length)return null;const ids=plans.map(p=>p.id),l=sessions.filter(s=>s.end&&ids.includes(s.plan)).sort((a,b)=>b.start-a.start)[0];return plans[l?(ids.indexOf(l.plan)+1)%plans.length:0]}
const api={next,avg7,trend,turn,ymd,shift,day};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.MODEL=api;
})(typeof self!=='undefined'?self:this);
