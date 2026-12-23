// Pose channels: pelvis, spine pitch, head pitch, torso rotation, wrists and ankles.
// Local +X always points at the opponent. Heights in the pose tables are positive upwards.
const guard0=[-6,146,12,7,1, 50,228,119,252, -108,18,3, 84,18,0];
const poseSet={
 ready:guard0,
 guard:[-14,132,18,16,.74,52,248,78,267,-105,18,4,81,18,0],
 brace:[-28,122,12,21,.68,41,234,63,251,-114,18,0,74,18,0],
 dash:[4,109,50,4,.65,86,149,155,192,-122,36,32,76,19,0],
 dodge:[-27,102,-13,5,1,28,170,98,185,-110,18,0,114,39,29],
 leap:[-2,147,17,6,.85,66,235,102,280,-95,77,53,75,101,15],
 jumpkick:[-10,153,-21,4,.5,36,228,-83,216,-94,98,55,177,100,51],
 jumpfist:[8,151,43,12,-.36,209,167,104,218,-116,58,51,61,118,25],
 load:[-15,122,24,10,.87,47,209,107,234,-106,18,2,75,18,0],
 glide:[20,121,30,6,.34,65,219,118,223,-98,47,43,69,18,0],
 catch:[-16,126,5,10,.75,49,217,119,219,-94,18,0,84,29,8],
 airRise:[-4,146,20,2,.83,72,245,108,288,-110,57,43,71,106,10],
 airFall:[2,143,14,11,.62,65,209,124,222,-78,48,32,81,43,-7],
 wind1:[-8,140,14,11,.96,50,244,95,244,-112,19,4,81,20,0],
 jab:[7,150,22,5,1,66,244,215,261,-124,28,18,84,18,0],
 reach:[10,150,24,5,.96,64,245,219,263,-120,27,16,83,18,0],
 retract:[1,142,18,7,.89,53,232,144,249,-101,25,9,84,18,0],
 wind2:[-6,133,18,6,1.03,12,190,98,246,-111,19,3,77,18,0],
 turn:[6,139,23,7,.2,97,204,73,237,-118,28,19,81,18,0],
 cross:[17,146,31,7,-.85,228,234,61,226,-119,34,27,83,18,0],
 crossOut:[19,144,33,9,-.96,229,233,57,218,-119,35,27,84,18,0],
 reload:[2,137,22,12,.12,82,207,79,234,-106,25,10,85,18,0],
 wind3:[-10,109,28,12,1,-13,148,111,212,-114,19,4,89,18,0],
 coil:[1,120,29,11,.72,54,164,98,218,-123,29,19,87,18,0],
 rise:[17,158,19,-6,-.71,177,295,45,233,-116,41,34,81,18,0],
 follow:[17,163,13,-12,-.86,154,324,43,234,-102,44,40,79,18,0],
 reset:[1,148,8,3,-.26,91,267,81,237,-85,33,24,81,18,0],
 shift:[-20,132,16,9,.96,34,226,111,231,-94,18,0,64,35,21],
 chamber:[-4,151,-5,6,.84,55,245,99,224,-70,18,0,42,111,41],
 extend:[15,165,-18,5,.48,35,252,-16,185,-56,18,0,129,158,4],
 kick:[22,168,-24,0,.55,30,249,-125,198,-51,18,0,216,214,-44],
 through:[26,166,-27,-4,.32,28,248,-137,209,-51,18,0,215,224,-48],
 fold:[3,154,-12,2,.60,40,237,12,181,-55,18,0,96,143,24],
 plant:[-6,135,12,10,.78,52,225,96,232,-70,18,0,83,21,4],
 launch:[-9,149,-24,-46,.68,-39,142,97,236,-85,28,24,91,47,-16],
 bounce:[3,43,-82,-73,.48,-3,24,-41,71,122,32,-29,162,42,-55],
 windSuper:[-23,108,23,10,1.15,-55,147,115,214,-138,18,0,86,18,0],
 blast:[29,127,43,9,-.83,245,223,143,184,-125,36,38,111,18,0],
 hurt:[-8,140,-8,-25,.84,-8,171,113,192,-102,18,0,74,18,0],
 gut:[-18,127,35,28,.7,56,165,107,161,-110,18,0,78,18,0],
 stunned:[-8,108,36,43,.7,12,92,112,98,-93,20,9,78,18,0],
 flying:[-6,150,-47,-53,.77,-121,142,7,252,-31,29,25,139,96,-7],
 fall:[-8,85,-70,-62,.65,-141,53,10,170,75,29,7,146,89,-11],
 down:[-4,35,-87,-81,.45,-9,23,-45,51,123,20,-40,161,23,-58],
 sit:[-26,62,-32,13,.82,-104,21,56,108,36,18,0,108,18,0],
 kneel:[-21,92,38,32,.86,42,23,110,129,-86,17,11,96,18,0],
 win:[0,158,0,-6,.78,18,229,88,352,-79,18,0,73,18,0]
};
const blend=(a,b,z)=>a.map((v,i)=>mix(v,b[i],lim(z)));
// Shape-preserving cubic interpolation keeps a joint moving through
// intermediate keys without overshooting a reversal or a contact pose.
function anim(track,t){
 let i=1;while(i<track.length&&track[i][0]<t)i++;
 if(i>=track.length)return poseSet[track.at(-1)[1]].slice();
 const [ta,A]=track[i-1],[tb,B]=track[i],pa=poseSet[A],pb=poseSet[B];
 const prev=track[i-2],next=track[i+1],dt=tb-ta,w=lim((t-ta)/dt);
 const slope=(d1,d2)=>d1*d2>0?2*d1*d2/(d1+d2):0;
 return pa.map((a,k)=>{
  let b=pb[k],d=(b-a)/dt;
  let m=prev?slope(d,(a-poseSet[prev[1]][k])/(ta-prev[0])):0;
  let n=next?slope(d,(poseSet[next[1]][k]-b)/(next[0]-tb)):0;
  return mix(a,b,sCurve(w))+dt*w*(1-w)*((1-w)*m-w*n)
 })
}
const attacks={
 jab: {a:5,end:9,len:17,wait:9, reach:229,step:30,dmg:6,stun:18,stop:4,push:4,limb:7,keys:[[0,"ready"],[1,"wind1"],[5,"jab"],[7,"reach"],[11,"retract"],[17,"ready"]]},
 cross:{a:6,end:10,len:21,wait:10,reach:238,step:42,dmg:7,stun:21,stop:6,push:5.35,limb:5,keys:[[0,"ready"],[2,"wind2"],[4,"turn"],[6,"cross"],[9,"crossOut"],[14,"reload"],[21,"ready"]]},
 rise:{a:10,end:15,len:32,wait:18,reach:198,step:52,dmg:10,stun:26,stop:8,push:10.6,launch:10,limb:5,keys:[[0,"ready"],[5,"wind3"],[7,"coil"],[10,"rise"],[14,"follow"],[22,"reset"],[32,"ready"]]},
 kick:{a:14,end:20,len:39,wait:22,reach:252,step:43,dmg:15,stun:26,stop:9,push:12.8,launch:7,limb:12,keys:[[0,"ready"],[4,"shift"],[9,"chamber"],[12,"extend"],[14,"kick"],[17,"through"],[23,"fold"],[27,"chamber"],[33,"plant"],[39,"ready"]]},
 airK:{a:8,end:22,len:30,reach:211,step:0,dmg:12,stun:22,stop:7,push:7,limb:12,keys:[[0,"leap"],[3,"chamber"],[8,"jumpkick"],[19,"jumpkick"],[26,"fold"],[30,"leap"]]},
 airJ:{a:5,end:16,len:24,reach:222,step:0,dmg:7,stun:18,stop:4,push:5,limb:5,keys:[[0,'leap'],[5,'jumpfist'],[14,'jumpfist'],[24,'leap']]},
 super:{a:14,end:23,len:49,reach:264,step:298,dmg:30,stun:40,stop:13,push:19,launch:14,limb:5,keys:[[0,"ready"],[6,"windSuper"],[10,"windSuper"],[14,"blast"],[19,"blast"],[29,"reload"],[40,"load"],[49,"ready"]]}
};
// One gait cycle covers two steps. During support the ankle travels
// exactly the distance the root has moved, in the opposite direction.
function footCycle(phase,lead,run,dir){
 let cycle=(phase+(lead?.5:0))%1,forward=dir>0;
 const total=mix(182,forward?274:226,run);
 const support=mix(.54,forward?.405:.46,run);
 const span=total*support;
 const home=mix(lead?58:-73,forward?(lead?2:-23):(lead?54:-53),run);
 const frac=lim((cycle-support)/(1-support)),lift=sin(frac*PI);
 let x=home+dir*(span*.5-total*min(cycle,support)+span*sCurve(frac));
 let y=18+lift*(19+run*(forward?54:28));
 let pitch=(lead?-7:11)*lift;
 if(forward){
  x-=run*lift*(22+27*cos(frac*PI));
  pitch+=run*(60*lift*cos(frac*PI)+22*lift)
 }else{
  pitch+=run*lift*(-24+20*cos(frac*PI))
 }
 // Keep the toe touching the floor as the heel peels up.
 y=max(y,16*cos(pitch*rad)+max(40*sin(pitch*rad),-14*sin(pitch*rad)));
 return [x,y,pitch]
}
function locomotive(o,t){
 let p=guard0.slice(),w=o.stride%1,v=o.walk,r=o.run,dir=o.pace;
 let s=sin(t),sw=sin(TAU*(w-.18)),rock=sin(TAU*2*(w-.075));
 let bend=sin(PI*o.brake/8),land=o.land?sin(PI*o.land/7):0;
 let base=146+3.3*s+(o.i?6:0);
 p[0]+=3*cos(t)+v*(dir*5-r*9)+bend*7*dir;
 p[1]=mix(base,142-rock*5+r*(4-5*rock),v)-land*15-bend*11;
 p[2]+=1.6*sin(t+.8)-(o.i?6:0)+v*(dir>0?7+14*r:-7-9*r)-bend*12*dir+land*8;
 p[3]+=1.3*cos(t)+dir*v*(3+3*r)-bend*3+land*4;
 p[4]-=v*(.22+sw*dir*.18+r*(.50+.71*sw*dir));
 let bob=p[1]-146;
 p[5]+=s*4+v*sw*dir*(13+r*60)+r*8;
 p[7]+=cos(t)*5-v*sw*dir*(13+r*57)-49*r;
 p[6]+=bob+3*s-2*cos(t)+v*sw*10+r*(sw*27-37);
 p[8]+=bob+3*s+cos(t)*4-v*sw*9-r*(sw*34+49);
 if(o.i){p[7]+=14;p[8]-=21;p[5]-=7;p[6]+=5}
 for(let i=0;i<2;i++){
  let a=footCycle(w,i,r,dir);
  for(let j=0;j<3;j++){let index=9+i*3+j;p[index]=mix(p[index],a[j],v)}
 }
 return p
}
function takeFlight(o){
 let up=lim((o.vh+16)/32),tuck=sCurve(o.h/132);
 let p=blend(poseSet.airFall,poseSet.airRise,up);
 p[10]+=tuck*26;p[13]+=tuck*20;p[3]+=12*(1-up);
 return blend(guard0,p,sCurve(o.h/93))
}
function stagger(o,u){
 let hard=o.state==='broken',a=hard?'stunned':o.low?'gut':'hurt';
 let p=poseSet[a].slice(),release=sCurve(1-o.stun/(hard?15:10));
 let snap=sin((u+1)*.62)*exp(-u*.15);
 p[3]+=snap*(o.low?13:-19);p[2]+=snap*(o.low?5:-7);
 p[0]-=8*exp(-u*.16);p[1]-=6*sin(min(1,u/12)*PI);
 p[5]+=10*snap;p[7]+=14*snap;p[6]-=10*sin(min(1,u/12)*PI);
 return blend(p,guard0,release)
}
function flightPose(o,u){
 let arc=lim(.52-o.vh/23);
 let p=blend(poseSet.launch,poseSet.flying,sCurve(arc*1.7));
 p=blend(p,poseSet.fall,sCurve((arc-.58)*2.55));
 p[3]+=11*cos(.28*u);p[2]+=5*sin(.19*u);p[13]+=sin(PI*arc)*28;p[10]+=arc*26;
 return blend(o.low?poseSet.gut:poseSet.hurt,p,sCurve((u+1)/7))
}
function makePose(o){
 let u=o.time,t=tick*.1+o.i*2,p;
 if(o.state==='atk'){
  let a=attacks[o.move];p=anim(a.keys,u);
  if(o.cap!=null){
   const j=a.limb;
   let q=sCurve((u-a.a+4)/4)*sCurve((a.end+4-u)/5);
   p[j]=mix(p[j],min(p[j],o.cap),q);
   let rising=o.move==='rise'?lim((u-a.a)/4)*27:0;
   p[j+1]=mix(p[j+1],o.targetY+rising,q)
  }
  if(o.drive&&u<a.a+4){
   let lean=o.drive*(1-sCurve(u/(a.a+4)));p[2]+=lean*8;p[0]+=lean*6;
  }
  if(o.connected&&o.struckAt!=null&&u>o.struckAt){
   let r=u-o.struckAt,returning=sin(min(1,r/9)*PI);
   p[a.limb]-=returning*(a.limb===12?14:9);
   p[2]-=returning*4;p[1]-=returning*4;
  }
 }else if(o.state==='down'){
  p=anim([[0,'fall'],[3,'down'],[6,'bounce'],[10,'down'],[13,'down'],[21,'sit'],[28,'kneel'],[36,'ready']],o.hp<=0?min(u,11):u)
 }else if(o.state==='fly')p=flightPose(o,u);
 else if(o.state==='hurt'||o.state==='broken')p=stagger(o,u);
 else if(o.state==='block')p=blend(poseSet.brace,poseSet.guard,sCurve(u/12));
 else if(o.state==='guard')p=blend(guard0,poseSet.guard,ease((u+1)/5));
 else if(o.state==='dash')p=anim(o.dir===o.face?[[0,'ready'],[3,'load'],[6,'dash'],[10,'glide'],[15,'ready']]:[[0,'ready'],[3,'load'],[6,'dodge'],[11,'catch'],[15,'ready']],u);
 else if(o.h>0)p=takeFlight(o);
 else if(o.state==='win')p=blend(guard0,poseSet.win,ease(u/33));
 else p=locomotive(o,t);
 if(o.fromPose&&u<o.blendFrames)p=blend(o.fromPose,p,sCurve((u+1)/o.blendFrames));
 return p
}

function ik(x,y,tx,ty,l1,l2,bend){
 let dx=tx-x,dy=ty-y,d=max(.001,hypot(dx,dy)),a=lim((l1*l1-l2*l2+d*d)/(2*d),0,d),h=sqrt(max(0,l1*l1-a*a))*bend;
 return [x+(dx*a-dy*h)/d,y+(dy*a+dx*h)/d]
}
function bones(p){
 let [x,h,r,a,tw]=p,y=-h,s=sin(r*rad),co=cos(r*rad);
 const at=(dx,dy)=>[x+dx*co-dy*s,y+dx*s+dy*co], head=at(13,-138),arms=[],legs=[];
 for(let i=0;i<2;i++){
  let dir=i?1:-1,sh=at(1+dir*tw*24,-91+dir*tw*3),j=5+i*2,hand=[p[j],-p[j+1]];
  let elbow=ik(...sh,...hand,66,75,1);
  if(hand[0]<sh[0]-20&&hand[1]>sh[1]){
   let fold=sCurve((sh[0]-hand[0]-20)/62)*sCurve((hand[1]-sh[1])/36);
   elbow=blend(elbow,ik(...sh,...hand,66,75,-1),fold)
  }
  if(r< -52){elbow[1]=min(elbow[1],-17);if(!i&&r< -80)elbow[0]=min(elbow[0],-60)}
  arms.push({sh,elbow,hand});
  j=9+i*3;let hip=[x+dir*18,y+4],foot=[p[j],-p[j+1]],kn=ik(...hip,...foot,i?91:81,i?91:80,-1);
  kn[1]=min(kn[1],-18);
  legs.push({hip,kn,foot,rot:p[j+2]})
 }
 return {x,y,r,a,tw,head,arms,legs,neck:at(0,-109)}
}
