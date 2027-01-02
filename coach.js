"use strict";
/* The movement checker. No screen code here, so it can be tested alone: node test/coach.test.js
   Input: 33 body points (picture and 3D) from MediaPipe Pose Landmarker. She may face the phone or be turned; facing it, how far
   each foot rises in the picture is the signal, because knee angles cannot be read from the front. All limits are starting values, tuned on test figures and not on patients. */
(function(root){
const deg=r=>r*180/Math.PI;
const angle=(a,b,c)=>{const r=Math.abs(deg(Math.atan2(a.y-b.y,a.x-b.x)-Math.atan2(c.y-b.y,c.x-b.x)));return r>180?360-r:r};
const mid=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2});
const median=a=>{const b=[...a].sort((x,y)=>x-y);return b[b.length>>1]};

const rise=(m,b)=>[0,1].map(o=>(b.ankY[o]-m.ankY[o])/b.U);   // how far each foot has gone up, in body lengths
/* view: where the phone must be. up/rest: how far counts as moved / back to start. good: full marks.
   check: "full" = right or wrong can be judged, "count" = only movement can be seen, "pose" = only sitting posture */
const EX={
 0:{view:"side",sit:1,check:"pose"},
 1:{view:"side",sit:1,check:"pose"},
 2:{view:"side",any:1,sit:1,check:"full",two:1,persp:1,up:20,rest:9,good:38,sig:(m,b)=>Math.max(m.knee-b.knee,m.farOk?m.farKnee-b.farKnee:-99),
  front:{up:.15,rest:.08,good:.36,sig:(m,b)=>Math.max(...rise(m,b))}},
 3:{view:"side",sit:1,check:"count",up:.055,rest:.025,good:.055,sig:(m,b)=>m.heel-b.heel},
 4:{view:"side",any:1,sit:1,check:"full",two:1,persp:1,up:8,rest:4,good:12,sig:(m,b)=>Math.max(m.thigh-b.thigh,m.farOk?m.farThigh-b.farThigh:-99),
  front:{up:.11,rest:.06,good:.18,sig:(m,b)=>Math.max(...rise(m,b))}},
 5:{view:"side",any:1,sit:1,check:"full",up:.5,rest:.17,good:.6,sig:(m,b)=>(b.hipY-m.hipY)/b.U},
 6:{view:"side",sit:1,check:"pose"},
 7:{view:"side",stand:1,check:"count",up:.045,rest:.02,good:.045,sig:(m,b)=>Math.min(b.hipY-m.hipY,b.shY-m.shY)/b.U},
 9:{check:"none"},11:{check:"none"},12:{check:"none"},
 /* both arms up: the lower arm counts */
 10:{view:"side",any:1,sit:1,check:"full",up:.6,rest:.25,good:1.1,sig:(m,b)=>Math.min(m.armL-b.armL,m.armR-b.armR)},
 /* side shift: ribs glide over still hips, away from the side the spine bulges to. dir: 1 = to her left, -1 = to her right */
 13:{view:"front",any:1,sit:1,check:"full",up:.07,rest:.03,good:.12,sig:(m,b,dir)=>(m.shift-b.shift)*b.ax*dir},
 8:{view:"back",stand:1,check:"full",two:1,up:9,rest:4.5,good:11,sig:(m,b)=>Math.max(m.legL-b.legL,m.legR-b.legR)}
};

function measure(lm,w,h,world){
 if(!lm)return null;const k3=o=>{if(!world)return null;const [a,b,c]=[23+o,25+o,27+o].map(n=>world[n]),u=[a.x-b.x,a.y-b.y,a.z-b.z],v=[c.x-b.x,c.y-b.y,c.z-b.z],d=u[0]*v[0]+u[1]*v[1]+u[2]*v[2];return deg(Math.acos(Math.max(-1,Math.min(1,d/((Math.hypot(...u)*Math.hypot(...v))||1)))))};const P=n=>({x:lm[n].x*w,y:lm[n].y*h,z:(lm[n].z||0)*w,v:lm[n].visibility===undefined?1:lm[n].visibility});
 const S=[0,1].map(o=>({sh:P(11+o),hip:P(23+o),knee:P(25+o),ank:P(27+o),heel:P(29+o),toe:P(31+o)}));
 const zz=s=>s.sh.z+s.hip.z+s.knee.z,near=zz(S[0])<=zz(S[1])?0:1,n=S[near],f=S[1-near],nose=P(0);
 const inside=p=>p.x>w*.01&&p.x<w*.99&&p.y>h*.01&&p.y<h*.99;
 const U=Math.hypot(n.sh.x-n.hip.x,n.sh.y-n.hip.y)||1;
 const dir=Math.sign(Math.abs(n.knee.x-n.hip.x)>.45*U?n.knee.x-n.hip.x:n.toe.x-n.heel.x)||1;
 const legOut=(s,o)=>{const a=deg(Math.atan2(s.ank.x-s.hip.x,s.ank.y-s.hip.y)),out=Math.sign(s.hip.x-S[1-o].hip.x)||1;return a*out};
 const sm=mid(S[0].sh,S[1].sh),hm=mid(S[0].hip,S[1].hip);
 const ok=p=>p.v>.35&&inside(p),top=ok(n.sh)&&ok(n.hip);
 const ax=Math.sign(S[0].sh.x-S[1].sh.x)||1,wr=o=>{const q=P(15+o),e=P(13+o);return q.v>.3||e.v>.3?(S[o].sh.y-(q.v>.3?q.y:e.y-U*.5))/U:null},aL=wr(0),aR=wr(1);
 return {near,U,nose,top,armL:aL===null?aR===null?0:aR:aL,armR:aR===null?aL===null?0:aL:aR,ax,shift:(sm.x-hm.x)/U,level:deg(Math.atan2((S[0].sh.y-S[1].sh.y)*1,Math.abs(S[0].sh.x-S[1].sh.x)||1)),feet:ok(n.knee)&&ok(n.ank),vis:top&&ok(n.knee)&&ok(n.ank),ankY:[S[0].ank.y,S[1].ank.y],shin:[S[0].ank.y-S[0].knee.y,S[1].ank.y-S[1].knee.y],k3:[k3(0),k3(1)],
  parts:[ok(n.sh)&&nose.v>.35,ok(n.hip)&&ok(n.knee),ok(n.ank)],
  gap:Math.abs(S[0].sh.x-S[1].sh.x)/U,tall:(n.ank.y-n.sh.y)/h,room:n.sh.y/U,
  lean:deg(Math.atan2((n.sh.x-n.hip.x)*dir,n.hip.y-n.sh.y)),tilt:deg(Math.atan2(sm.x-hm.x,hm.y-sm.y)),
  knee:angle(n.hip,n.knee,n.ank),farKnee:angle(f.hip,f.knee,f.ank),farOk:f.knee.v>.4&&f.ank.v>.4,
  thigh:deg(Math.atan2(n.hip.y-n.knee.y,Math.abs(n.knee.x-n.hip.x))),farThigh:deg(Math.atan2(f.hip.y-f.knee.y,Math.abs(f.knee.x-f.hip.x))),
  thighDrop:(n.knee.y-n.hip.y)/U,heel:((n.toe.y-n.heel.y)+(f.toe.y-f.heel.y))/2/U,hipY:n.hip.y,hipX:n.hip.x,shY:n.sh.y,legL:legOut(S[0],0),legR:legOut(S[1],1),
  kneeL:angle(S[0].hip,S[0].knee,S[0].ank),kneeR:angle(S[1].hip,S[1].knee,S[1].ank)};
}

const FRONT=.78;   // shoulders this wide (in body lengths) = facing the phone or facing away
/* Before each exercise: is she in view, turned the right way and still? Returns the first thing to fix, or "ok". */
function setupProblem(ex,m,luma){const X=EX[ex];
 if(luma!==undefined&&luma<28)return "light";
 if(!m)return "see";
 if(!m.vis)return m.top||m.nose.v>.5?"feet":"see";   // her body is there but the feet are cut off
 if(m.tall<.16)return "near";
 if(X.view==="side"&&!X.any&&m.gap>.8)return "side";
 if(X.view==="front"&&(m.gap<.62||m.ax<0))return "front";
 if(X.view==="back"&&m.gap<.35)return "back";
 if(ex===5&&m.room<.7)return "far";                 // she needs room in the picture to stand up
 if(X.sit&&(m.gap>FRONT||X.view==="front"?m.k3[0]!==null&&Math.min(...m.k3)>140&&m.thighDrop>.72:m.knee>150&&m.thigh<-50))return "sit";
 if(X.stand&&(m.gap>FRONT?m.thighDrop<.5:m.knee<135))return "stand";
 return "ok"}

function Calib(ex){this.ex=ex;this.buf=[];this.t0=null}
Calib.prototype.feed=function(m,t,luma){const p=setupProblem(this.ex,m,luma);
 if(p!=="ok"){this.buf=[];this.t0=null;return {say:p}}
 if(this.t0===null)this.t0=t;this.buf.push(m);
 if(this.buf.length>3){const hy=this.buf.map(x=>x.hipY),k=this.buf.map(x=>x.knee);
  if(Math.max(...hy)-Math.min(...hy)>.25*m.U||Math.max(...k)-Math.min(...k)>22){this.buf=[m];this.t0=t;return {say:"still"}}}
 if(t-this.t0<.9||this.buf.length<3)return {say:"still"};
 const b={near:m.near};for(const f in m)if(typeof m[f]==="number"&&f!=="near")b[f]=median(this.buf.map(x=>x[f]));for(const f of["ankY","shin"])b[f]=[0,1].map(o=>median(this.buf.map(x=>x[f][o])));return {say:"ok",base:b}};

/* Counts from her real movement: start -> up -> hold -> back to start. A repeat counts only when she comes back. */
function Coach(ex,base,o){this.ex=ex;this.X=EX[ex];this.b=base;this.front=base.gap>FRONT;if(this.front&&this.X.front)this.X={...this.X,...this.X.front,persp:0};/* seen at an angle, movements look smaller, so ask for less */this.k=this.X.persp?1-.55*Math.min(.75,base.gap||0):1;this.up=this.X.up*this.k;this.full=this.X.good*this.k;this.low=this.X.rest*(this.k<1?Math.max(.7,this.k):1);this.hold=(o&&o.hold)||1;this.dir=(o&&o.dir)||1;this.notLeg=o?o.notLeg:undefined;this.n=0;this.right=0;this.faults={};this.peaks=[];
 this.s=null;this.t=null;this.state="rest";this.seen={};this.lostAt=null;this.fps=10;this.moveT=null;this.last=null}
Coach.prototype.fault=function(name,on,t,rep){const f=this.seen[name]||(this.seen[name]={t0:null,n:0});if(!on){f.t0=null;f.n=0;return false}
 if(f.t0===null)f.t0=t;f.n++;if(t-f.t0>=.35&&f.n>=3){if(rep)this.rep&&(this.rep.bad=this.rep.bad||name);return true}return false};
Coach.prototype.feed=function(m,t){const X=this.X,b=this.b,out={event:null,say:null,part:null,n:this.n,right:this.right};
 const usable=m&&(m.vis||(this.ex===5&&m.nose.v>.4));
 if(!usable){if(this.lostAt===null)this.lostAt=t;if(t-this.lostAt>1.2){out.say="see";if(t-this.lostAt>3){this.rep=null;this.state="rest";this.s=null}}out.state=this.state;return out}
 this.lostAt=null;const dt=this.t===null?.1:Math.max(.01,t-this.t);this.t=t;this.fps=.85*this.fps+.15/dt;
 const ratio=m.U/b.U;if(this.fault("moved",ratio<.62||ratio>1.6,t)){out.event="recalibrate";return out}
 /* posture while sitting */
 const lean=m.lean-b.lean;let bad=null;
 if(X.sit&&this.ex!==5&&this.ex!==13&&this.fault("tall",this.front?Math.abs(m.tilt-b.tilt)>14:(lean<-15&&m.lean<-12)||lean>(this.ex===6?13:26),t,true))bad=["tall","trunk"];
 if(X.view==="back"&&this.fault("tilt",Math.abs(m.tilt-b.tilt)>10,t,true))bad=["tilt","trunk"];
 if(X.check==="pose"){out.state="pose";if(bad){out.say=bad[0];out.part=bad[1]}else out.say="good";return out}
 if((this.ex===2||this.ex===4||this.ex===3||this.ex===10)&&this.fault("sit",(b.hipY-m.hipY)/b.U>.2,t,true))bad=bad||["sit","trunk"];
 const raw=X.sig(m,b,this.dir);this.s=this.s===null?raw:this.s+(raw-this.s)*(1-Math.exp(-dt/.12));const s=this.s;
 const up2=rise(m,b);out.leg=X.two&&X.view!=="back"?(up2[0]>up2[1]?0:1):null;
 const farMoves=m.farOk&&(this.ex===2?m.farKnee-b.farKnee>m.knee-b.knee:m.farThigh-b.farThigh>m.thigh-b.thigh);   // either leg may move
 if(this.front){ /* facing the phone: tell a lifted knee from a kicked foot by the 3D knee angle at the top */
  if(this.rep&&s>=.8*this.rep.peak&&m.k3[out.leg||0]!==null&&(this.ex===2||this.ex===4))(this.rep.k3=this.rep.k3||[]).push(m.k3[out.leg||0])}
 else if(this.ex===2&&b.gap>.4&&this.rep&&s>=.8*this.rep.peak&&m.k3[out.leg||0]!==null)(this.rep.k3=this.rep.k3||[]).push(m.k3[out.leg||0]);
 if(!this.front&&this.ex===4)if(this.fault("foot",Math.max(m.knee-b.knee,m.farOk?m.farKnee-b.farKnee:0)>(b.gap>.4?26*this.k:30)&&s<this.full*.9,t,true))bad=bad||["foot","shin"];
 if(this.ex===2&&!this.front)if(this.fault("thigh",(farMoves?m.farThigh-b.farThigh:m.thigh-b.thigh)>26,t,true))bad=bad||["thigh","leg"];
 if(this.ex===10&&this.fault("both",Math.abs(m.armL-m.armR-(b.armL-b.armR))>.45,t,true))bad=bad||["both","arm"];
 if(this.ex===13){if(this.fault("otherway",raw<-.075,t))bad=bad||["otherway","trunk"];
  /* bending to the side is not a glide: the shoulders tip along with the lean */
  const tip=Math.abs(m.level-b.level),bend=deg(Math.atan(Math.abs(raw)));if(this.fault("level",tip>11||(raw>.06&&tip>.6*bend),t,true))bad=bad||["level","trunk"]}
 if(this.ex===8){const k=m.legL-b.legL>m.legR-b.legR?m.kneeL:m.kneeR;if(this.state==="up"&&this.fault("straight",k<145,t,true))bad=bad||["straight","leg"]}
 if(this.ex===7&&this.state==="up"&&this.fault("straight",m.knee<145,t,true))bad=bad||["straight","leg"];
 if(this.ex===5&&this.state==="up"){this.rep.kneeMax=Math.max(this.rep.kneeMax||0,m.knee);this.rep.riseMax=Math.max(this.rep.riseMax||0,s)}
 if(this.state==="rest"){
  if(s>=this.up){this.upN=(this.upN||0)+1;if(this.upN>=2){this.state="up";this.tryP=0;this.rep={leg:out.leg,t0:t,peak:s,held:0,topT:t,bad:this.seen.tall&&this.seen.tall.n>=3?"tall":null}}}else{this.upN=0;
   /* a small try that did not reach the counting line still gets an answer */
   if(s>(this.tryP||0)){this.tryP=s;if(s>(this.ex===5?.1:.4*this.up)&&!this.tryT)this.tryT=t}
   if(this.tryP>=(this.ex===5?.2:.72*this.up)&&s<.45*this.tryP){if(t-this.tryT>.8&&!bad){out.event="try";out.say=this.ex===5?"tallstand":"more";out.part=this.ex===10?"arm":this.ex===13?"trunk":"leg"}this.tryP=0;this.tryT=0}else if(s<(this.ex===5?.05:.2*this.up)){this.tryP=0;this.tryT=0}
   /* foot pointing straight at the lens: the knee opens in 3D but the picture hardly changes */
   if(this.front&&this.ex===2&&m.k3[0]!==null&&this.fault("side",Math.max(...m.k3)>138&&(this.sideT=(this.sideT||0)+dt)>2.5,t)){bad=bad||["side","leg"]}else if(m.k3[0]===null||Math.max(...m.k3)<120)this.sideT=0}
 }else{const r=this.rep;if(s>r.peak){r.peak=s;r.leg=X.view==="back"?(m.legL-b.legL>m.legR-b.legR?0:1):out.leg}if(s>=.72*r.peak){r.held+=dt;r.topT=t}if(this.rp!==undefined&&t>r.topT){const v=(this.rp-raw)/dt/X.good;if(v>(r.vmax||0))r.vmax=v}
  if(!r.top&&s>=(this.goal())){r.top=true;out.event="top"}
  if(s<=this.low){this.dnN=(this.dnN||0)+1;if(this.dnN>=2){this.dnN=0;this.finish(t,out)}}else{this.dnN=0;
   if(this.state==="up"&&t-r.t0>this.hold+9){bad=bad||["lower","leg"];r.bad=r.bad||"lower"}
   else if(this.ex===5&&t-r.t0>4&&r.riseMax<X.good)bad=bad||["tallstand","leg"]}
 }
 this.rp=raw;out.n=this.n;out.right=this.right;out.state=this.state==="up"?(this.rep.held>=this.hold?"back":"hold"):"rest";out.held=this.rep?this.rep.held:0;
 out.p=Math.max(0,Math.min(1,s/this.goal()));
 /* where her foot (or head) should get to, for the line drawn on her picture */
 if(this.ex===2||this.ex===4){const o=out.leg,g=this.goal();out.line={o,y:b.ankY[o]-(this.front?g*b.U:this.ex===2?b.shin[o]*(1-Math.cos(g/this.k*Math.PI/180)):.9*Math.sin(g/this.k*Math.PI/180)*b.U)}}
 else if(this.ex===10)out.line={arms:1,y:b.shY-(b.armL+b.armR)/2*b.U-this.goal()*b.U};else if(this.ex===13)out.arrow=this.dir*b.ax;else if(this.ex===5)out.line={o:null,y:b.shY-this.goal()*b.U};
 if(bad){out.say=bad[0];out.part=bad[1]}
 return out};
/* after a pause: forget a half-done repeat */
Coach.prototype.resume=function(){this.rep=null;this.state="rest";this.s=null;this.t=null;this.rp=undefined;this.lostAt=null;this.seen={}};
/* full marks: the usual range, or most of her own usual range if she is stiff, but never less than 3/4, so short tries are not praised */
Coach.prototype.goal=function(){const X=this.X;if(this.peaks.length>=3)return Math.max(this.up*1.1,.75*this.full,Math.min(this.full,.85*median(this.peaks)));return this.full};
Coach.prototype.finish=function(t,out){const r=this.rep,X=this.X,dur=t-r.t0,low=t-r.topT;this.state="rest";this.rep=null;
 if(dur<.7){out.event="toofast";out.say="slow";out.part="leg";this.faults.slow=(this.faults.slow||0)+1;return}
 let why=r.bad,opened=false;out.repLeg=r.leg;
 /* second half: the other leg must do the work. Two in a row before saying so, one look can be wrong */
 if(this.notLeg!==undefined&&X.two&&r.leg===this.notLeg){this.sameN=(this.sameN||0)+1;if(this.sameN>=2){out.event="rep-not-counted";out.say="other";out.part="leg";return}}else this.sameN=0;
 this.legs=this.legs||[0,0];if(r.leg===0||r.leg===1)this.legs[r.leg]++;
 if(why==="sit"){out.event="rep-not-counted";out.say="sit";out.part="trunk";this.faults.sit=(this.faults.sit||0)+1;return}
 if(!why&&r.k3&&r.k3.length>2){const k=median(r.k3);if(this.ex===4&&k>132)why="foot";if(this.ex===2){if(k<(this.front?118:125))why="more";else opened=this.front&&k>=138}}   // knee open in 3D: good, even if the foot points at the phone
 if(!why&&!opened&&r.peak<this.goal())why=this.ex===5?"tallstand":"more";
 if(!why&&this.ex===5&&!this.front&&(r.kneeMax||0)<150)why="tallstand";
 /* dropping onto the chair shows best as top speed; other moves by how long lowering takes */
 if(!why&&this.fps>=4&&(this.ex===5?(r.vmax||0)>7||low<.4||(low<.5&&r.vmax>5.2):low<.45))why="slow";
 if(!why&&X.check==="full"&&r.held<Math.min(1,this.hold)*.4)why="holdmore";
 this.peaks.push(r.peak);this.n++;if(why)this.faults[why]=(this.faults[why]||0)+1;else this.right++;
 out.event="rep";out.ok=!why;out.say=why||"good";out.part=why?(["tall","tilt","level"].includes(why)?"trunk":["both"].includes(why)||this.ex===10?"arm":this.ex===13?"trunk":"leg"):null};
const api={FRONT,EX,measure,setupProblem,Calib,Coach,angle};
if(typeof module!=="undefined")module.exports=api;else root.CoachKit=api;
})(this);
