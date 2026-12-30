// Plays right and WRONG movements to the checker. Run: node test/coach.test.js
const K=require("../coach.js");let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647-.5;
const W=480,H=640,U=150,D=Math.PI/180;
// side view, facing right. o: knee (deg open), thigh (deg up), lean, rise (hip up in U), far leg, heel
function body(o){const p=Array.from({length:33},()=>({x:.5,y:.5,z:0,visibility:.95}));const put=(i,x,y,z)=>{p[i]={x:(x+rnd()*o.noise*2)/W,y:(y+rnd()*o.noise*2)/H,z:z/W,visibility:.95}};
 const hx=170+(o.hx||0),hy=380-(o.rise||0)*U,l=(o.lean||0)*D;
 for(const s of[0,1]){const nearS=s===(o.near||0),z=nearS?-40:40,dx=nearS?0:14,L=nearS?o:(o.far||{});const th=(L.thigh===undefined?(nearS?0:0):L.thigh)*D,kn=(L.knee===undefined?92:L.knee);
  const sx=hx+Math.sin(l)*U+dx,sy=hy-Math.cos(l)*U,kx=hx+dx+Math.cos(th)*135,ky=hy-Math.sin(th)*135,dirn=th+Math.PI-kn*D; // shin direction
  const back=Math.PI+(-th),a=back+kn*D*-1;const ax=kx+Math.cos(a)*-0+Math.cos(Math.PI-kn*D+0-th)*135,ay=ky+Math.sin(Math.PI-kn*D-th)*135;
  put(11+s,sx+(nearS?0:(o.turn||0)),sy,z);put(23+s,hx+dx,hy,z);put(25+s,kx,ky,z);put(27+s,ax,ay,z);const hl=(L.heel||0)*U;put(29+s,ax-12,ay+12-hl,z);put(31+s,ax+38,ay+14,z);if(s===0)put(0,sx+22,sy-60,0)}
 return p}
const base={knee:92,thigh:0,lean:0,rise:0,far:{knee:92,thigh:0}};
const wave=(t,up,hold,down,rest)=>{const T=up+hold+down+rest;t%=T;const e=x=>x*x*(3-2*x);return t<rest?0:t<rest+up?e((t-rest)/up):t<rest+up+hold?1:e(1-(t-rest-up-hold)/down)};
function play(ex,f,{fps=8,secs=36,noise=1.5,drop=0,hold=1}={}){const c=new K.Calib(ex);let t=0,b=null;for(;t<6&&!b;t+=1/fps){const r=c.feed(K.measure(body({...base,...f(0),noise}),W,H),t,120);if(r.base)b=r.base}
 if(!b)return {setup:c.feed(K.measure(body({...base,...(f(0)||{}),noise}),W,H),t,120).say};
 const k=new K.Coach(ex,b,{hold});const says={};for(let u=0;u<secs;u+=1/fps){if(Math.random()<drop)continue;const o=f(u);const r=k.feed(o===null?null:K.measure(body({...base,...o,noise}),W,H),t+u);if(r.say)says[r.say]=(says[r.say]||0)+1}
 return {n:k.n,right:k.right,says}}
let fails=0;const T=(name,r,ok)=>{const good=ok(r);if(!good)fails++;console.log(good?"ok  ":"FAIL",name,JSON.stringify(r))};
const w=t=>wave(t,2,2,2,1.2),N=5; // 7.2 s each, 36 s = 5 repeats
for(const fps of[4,8,20])T(`knee straighten, correct, ${fps} fps`,play(2,t=>({knee:92+65*w(t)}),{fps}),r=>Math.abs(r.n-N)<=1&&r.right>=r.n-1&&r.n>=4);
T("knee, stiff but her best (35 deg)",play(2,t=>({knee:92+36*w(t)}),{secs:58}),r=>r.n>=7&&r.right>=3);
T("knee, dropped frames",play(2,t=>({knee:92+65*w(t)}),{fps:10,drop:.2}),r=>r.n>=4&&r.right>=3);
T("the leg further from the phone also counts",play(2,t=>({far:{knee:92+65*w(t),thigh:0}})),r=>r.n>=4&&r.right>=4);
T("half-turned chair (movement looks smaller)",play(2,t=>({knee:92+30*w(t),turn:70}),{start:1}),r=>r.n>=4&&r.right>=4);
T("WRONG held up, never lowered",play(2,t=>({knee:92+65*Math.min(1,t/2)})),r=>r.n===0&&r.says.lower);
T("WRONG half range",play(2,t=>({knee:92+22*w(t)}),{secs:22}),r=>r.right===0&&r.says.more);
T("WRONG leaning back",play(2,t=>({knee:92+65*w(t),lean:-22*w(t)})),r=>r.right===0&&r.says.tall);
T("WRONG standing up instead",play(2,t=>({knee:92+80*w(t),thigh:-85*w(t),rise:.85*w(t)})),r=>r.n===0&&r.says.sit);
T("WRONG kicking fast",play(2,t=>({knee:92+65*wave(t,.3,.1,.25,1)}),{fps:12}),r=>r.right===0);
T("WRONG dropping the leg",play(2,t=>({knee:92+65*wave(t,2,2,.25,1.5)}),{fps:12}),r=>r.right===0&&r.says.slow);
T("still",play(2,t=>({})),r=>r.n===0);T("empty room",play(2,(()=>{let c=0;return t=>c++<30&&t===0?{}:null})()),r=>r.n===0&&r.says.see);
T("knee lift, correct",play(4,t=>({thigh:20*w(t),knee:92+18*w(t)})),r=>r.n>=4&&r.right>=4);
T("WRONG knee lift with foot only",play(4,t=>({knee:92+55*w(t),thigh:0})),r=>r.right===0&&r.says.foot);
T("stand up, correct",play(5,t=>({rise:.85*w(t),thigh:-86*w(t),knee:92+82*w(t),lean:30*Math.sin(Math.PI*w(t))})),r=>r.n>=4&&r.right>=4);
T("WRONG stands only half way",play(5,t=>({rise:.42*w(t),thigh:-35*w(t),knee:92+35*w(t),lean:30*w(t)})),r=>r.right===0);
T("WRONG drops onto the chair",play(5,t=>{const x=wave(t,2,2,.35,1.5);return{rise:.85*x,thigh:-86*x,knee:92+82*x}},{fps:12}),r=>r.right===0&&r.says.slow);
T("seated heel raise",play(3,t=>({heel:.14*w(t),far:{knee:92,thigh:0,heel:.14*w(t)}})),r=>r.n>=4);
console.log(fails?fails+" FAILED":"all passed");process.exit(fails?1:0);
