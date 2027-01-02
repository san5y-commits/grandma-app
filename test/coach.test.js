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
// facing the phone: legs[s] = foot rise in body lengths, k3 = 3D knee angle
function front(o){const p=Array.from({length:33},()=>({x:.5,y:.5,z:0,visibility:.95})),w=Array.from({length:33},()=>({x:0,y:0,z:0}));const put=(i,x,y)=>{p[i]={x:(x+rnd()*3)/W,y:(y+rnd()*3)/H,z:0,visibility:.95}};
 const hy=330-(o.rise||0)*U,tx=Math.sin((o.tilt||0)*D)*U;put(0,240+tx,hy-U-55);for(const s of[0,1]){const q=s?-1:1,k=(o.k3&&o.k3[s]||95)*D;put(11+s,240+q*65+tx,hy-U);put(23+s,240+q*35,hy);put(25+s,240+q*42,365);put(27+s,240+q*42,515-(o.foot?o.foot[s]:0)*U);put(29+s,240+q*42,525);put(31+s,240+q*45,535);
  w[23+s]={x:0,y:0,z:0};w[25+s]={x:0,y:0,z:-.4};w[27+s]={x:0,y:.4*Math.sin(k),z:-.4+.4*Math.cos(k)}}
 return {p,w}}
const base={knee:92,thigh:0,lean:0,rise:0,far:{knee:92,thigh:0}};
const wave=(t,up,hold,down,rest)=>{const T=up+hold+down+rest;t%=T;const e=x=>x*x*(3-2*x);return t<rest?0:t<rest+up?e((t-rest)/up):t<rest+up+hold?1:e(1-(t-rest-up-hold)/down)};
function playF(ex,f,{fps=8,secs=36}={}){const c=new K.Calib(ex);let t=0,b=null;const M=o=>{const z=front(o);return K.measure(z.p,W,H,z.w)};for(;t<6&&!b;t+=1/fps){const r=c.feed(M(f(0)),t,120);if(r.base)b=r.base}if(!b)return {setup:c.feed(M(f(0)),t,120).say};
 const k=new K.Coach(ex,b,{hold:1}),says={};for(let u=0;u<secs;u+=1/fps){const r=k.feed(M(f(u)),t+u);if(r.say)says[r.say]=(says[r.say]||0)+1}return {n:k.n,right:k.right,says}}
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
T("WRONG stands only half way",play(5,t=>({rise:.42*w(t),thigh:-35*w(t),knee:92+35*w(t),lean:30*w(t)})),r=>r.right===0&&r.says.tallstand);
T("WRONG drops onto the chair",play(5,t=>{const x=wave(t,2,2,.35,1.5);return{rise:.85*x,thigh:-86*x,knee:92+82*x}},{fps:12}),r=>r.right===0&&r.says.slow);
T("seated heel raise",play(3,t=>({heel:.14*w(t),far:{knee:92,thigh:0,heel:.14*w(t)}})),r=>r.n>=4);
T("sit tall: coming up from a slouch is fine",play(6,t=>({lean:t<3?18:-2}),{secs:14}),r=>r.says.good&&!r.says.tall);
T("WRONG sit tall: slumps forward",play(6,t=>({lean:t<3?0:20}),{secs:14}),r=>r.says.tall);
T("FACING knee straighten, correct",playF(2,t=>({foot:[0,.7*w(t)],k3:[95+20*w(t),95+60*w(t)]})),r=>r.n>=4&&r.right>=4);
T("FACING other leg",playF(2,t=>({foot:[.7*w(t),0],k3:[95+60*w(t),95+20*w(t)]})),r=>r.n>=4&&r.right>=4);
T("FACING knee lift, correct",playF(4,t=>({foot:[.3*w(t),0],k3:[95-15*w(t),95]})),r=>r.n>=4&&r.right>=4);
T("FACING WRONG knee lift with foot only",playF(4,t=>({foot:[.4*w(t),0],k3:[95+58*w(t),95]})),r=>r.right===0&&r.says.foot);
T("FACING WRONG small movement",playF(2,t=>({foot:[0,.22*w(t)],k3:[95,95+25*w(t)]}),{secs:22}),r=>r.right===0&&r.says.more);
T("FACING WRONG leans to the side",playF(2,t=>({foot:[0,.7*w(t)],k3:[95,95+60*w(t)],tilt:22*w(t)})),r=>r.right===0&&r.says.tall);
T("FACING foot points at the lens",playF(2,t=>({foot:[0,.05*w(t)],k3:[95,95+55*w(t)]})),r=>r.n===0);
T("FACING stand up, correct",playF(5,t=>({rise:.85*w(t),k3:[95+60*w(t),95+60*w(t)]})),r=>r.n>=4&&r.right>=4);
T("FACING still",playF(2,t=>({})),r=>r.n===0&&!r.says.more);
// back exercises, facing the phone. arm[s]: hand height over the shoulder in body lengths, shift: ribs to her left, tip: one shoulder up
function backBody(o){const p=Array.from({length:33},()=>({x:.5,y:.5,z:0,visibility:.95})),put=(i,x,y)=>{p[i]={x:(x+rnd()*2)/W,y:(y+rnd()*2)/H,z:0,visibility:.95}},hy=330,sx=(o.shift||0)*U;
 put(0,240+sx,hy-U-55);for(const s of[0,1]){const q=s?-1:1,a=o.arm?o.arm[s]:-.8;put(11+s,240+q*65+sx,hy-U-q*(o.tip||0)*65);put(13+s,240+q*90+sx,hy-U-a*U/2);put(15+s,240+q*70+sx,hy-U-a*U);put(23+s,240+q*35,hy);put(25+s,240+q*42,365);put(27+s,240+q*42,515);put(29+s,240+q*42,525);put(31+s,240+q*45,535)}return K.measure(p,W,H)}
function playB(ex,f,dir){const c=new K.Calib(ex);let t=0,b=null;for(;t<6&&!b;t+=.1){const r=c.feed(backBody(f(0)),t,120);if(r.base)b=r.base}const k=new K.Coach(ex,b,{hold:1,dir}),says={};for(let u=0;u<36;u+=.1){const r=k.feed(backBody(f(u)),t+u);if(r.say)says[r.say]=(says[r.say]||0)+1}return {n:k.n,right:k.right,says}}
T("arms up, correct",playB(10,t=>({arm:[-.8+1.7*w(t),-.8+1.7*w(t)]})),r=>r.n>=4&&r.right>=4);
T("WRONG arms up with one arm only",playB(10,t=>({arm:[-.8+1.7*w(t),-.8]})),r=>r.right===0);
T("WRONG arms uneven",playB(10,t=>({arm:[-.8+1.9*w(t),-.8+1.2*w(t)]})),r=>r.right===0&&r.says.both);
T("side shift to her left, correct",playB(13,t=>({shift:.2*w(t)}),1),r=>r.n>=4&&r.right>=4);
T("side shift to her right, correct",playB(13,t=>({shift:-.2*w(t)}),-1),r=>r.n>=4&&r.right>=4);
T("WRONG side shift to the other side",playB(13,t=>({shift:-.2*w(t)}),1),r=>r.n===0&&r.says.otherway);
T("WRONG side shift by tipping the shoulders",playB(13,t=>({shift:.2*w(t),tip:.35*w(t)}),1),r=>r.right===0&&r.says.level);
for(const d of[7.5,9,10.5])T("WRONG side bend of "+d+" degrees is not a glide",playB(13,t=>({shift:Math.tan(d*D)*w(t),tip:Math.tan(d*D)*w(t)}),1),r=>r.right===0);
/* the tracker mixes up left and right half-way: the side must stay as it was at the start */
function swapB(dirMove){const k0=backBody({}),c=new K.Calib(13);let b=null,t=0;for(;t<6&&!b;t+=.1){const r=c.feed(backBody({}),t,120);if(r.base)b=r.base}const k=new K.Coach(13,b,{hold:1,dir:1});for(let u=0;u<36;u+=.1){const m=backBody({shift:dirMove*.2*w(u)});if(u>6)m.ax=-m.ax;k.feed(m,t+u)}return {n:k.n,right:k.right}}
T("labels swap, correct side still right",swapB(1),r=>r.right>=4);T("labels swap, WRONG side still not right",swapB(-1),r=>r.right===0);
console.log(fails?fails+" FAILED":"all passed");process.exit(fails?1:0);
