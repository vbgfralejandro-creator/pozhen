function player(i){
 return {i,x:i?1080:520,h:0,vh:0,face:i?-1:1,dir:1,hp:100,ghostHP:100,qi:mode===2?100:25,guard:0,guardTime:0,blink:0,land:0,inv:0,dashCD:0,parryCD:0,parry:0,walk:0,stride:0,vel:0,run:0,runDir:0,tapDir:0,tapAt:-999,pushOff:0,pace:1,wind:0,brake:0,drive:0,impact:0,kb:0,state:'idle',time:0,stun:0,pose:guard0.slice(),buf:[],hits:0,hitTime:0,hitDmg:0,combo:0,comboTime:0,pressed:new Set(),think:5,plan:0,aiDir:0,aiGuard:false,alert:0,blinkQi:0,usedAir:false,chain:0,regen:0};
}
function clearKeys(){keys.clear();held.forEach(k=>k.clear());pads.forEach(k=>k.clear());for(let o of f){o.buf=[];clearRun(o)}touchMap.clear()}
function resetRound(skip=false){
 clearKeys();contact=null;f=[player(0),player(1)];fx=[];ghosts=[];labels=[];
 stage=skip?'fight':'intro';phaseTime=0;timer=60;freeze=shock=slow=flash=0;who=-1;finish='';paused=false;superFx=null;
 camera={x:800,z:1.12,pump:0,y:0};lastCombat=tick;fade=skip?0:17;
 for(let o of f)o.pose=makePose(o);volumes();if(!skip)sound('gong')
}
function start(m){mode=m;wins=[0,0];roundNo=1;resetRound(m===2)}
function clearRun(o){o.runDir=o.pushOff=o.tapDir=0}
function change(o,s,n=0,blendFrames=3){if(s!=='idle')clearRun(o);if(o.state===s&&s==='idle')return;o.fromPose=o.pose;o.time=0;o.state=s;o.stun=n;o.blendFrames=blendFrames}
function moveKey(o,k){
 if(!o||paused||stage!=='fight'&&!(stage==='intro'&&phaseTime>64))return;
 if(k==='super'&&o.qi<100){o.blinkQi=24;sound('deny',o.x);return}
 o.buf.push({k,life:k==='guard'?5:13});if(o.buf.length>3)o.buf.shift()
}
function take(o,k){let i=o.buf.findIndex(a=>a.k===k);if(i>=0){o.buf.splice(i,1);return true}return false}
function ai(o,e){
 let lvl=level,d=abs(o.x-e.x),z=Math.random(),attack=e.state==='atk',threat=attack&&e.time>=([12,8,5][lvl])&&!e.connected;
 if(mode===2){
  o.aiGuard=dummy===1;o.aiDir=dummy===2&&d>260?o.face:0;
  if(dummy===2&&d<280&&--o.think<=0){moveKey(o,'punch');o.think=49}
  return
 }
 if(lvl===0&&phaseTime<45)return;
 // Read repeated approach patterns, then try to punish on the next opportunity.
 const ready=o.state==='idle'||o.state==='guard'||o.state==='down'&&o.time>=36;
 if(ready&&d<312&&lvl&&e.state==='broken'&&e.stun>13){
  o.aiGuard=false;o.aiDir=0;o.think=7;moveKey(o,o.qi>=100?'super':e.stun>=18?'kick':'punch');return
 }
 if(ready&&lvl&&d<333&&attack&&e.move==='jab'&&e.time===4&&o.parryCD===0&&e.repeat>=2){
  if(z<(lvl===2?.69:.22)){o.aiGuard=true;o.aiDir=0;o.think=6;o.buf=[];return}
 }
 if(ready&&o.state==='down'&&lvl&&d<300&&z<(lvl===2?.88:.42)){
  o.buf=[];o.aiGuard=false;o.think=7;moveKey(o,o.qi>=100?'super':'punch');return
 }
 if(--o.think>0)return;
 o.think=floor(rand(4,9))+[10,5,0][lvl];
 o.aiDir=0;o.aiGuard=false;
 if(o.state==='atk'&&o.connected&&o.combo&&o.comboTime>0&&z<[.27,.67,.88][lvl]){
  moveKey(o,o.combo===2&&Math.random()<.55?'kick':'punch');return
 }
 if(['fly','down','hurt','broken'].includes(o.state))return;
 if(o.plan>tick){o.aiDir=d<340?-o.face:0;o.aiGuard=d<275;return}
 if((threat||e.h>45)&&d<345&&z<[.22,.55,.83][lvl]){
  o.aiGuard=true;if(level===2&&Math.random()<.26)moveKey(o,'dash');return
 }
 if(o.qi===100&&d<520&&z<[.13,.34,.56][lvl]){moveKey(o,'super');return}
 if(d>300&&d<361&&lvl===2&&attack&&e.time>=8&&z<.6){moveKey(o,'kick');return}
 if(d>300){
  o.aiDir=o.face;
  if(d>480&&z<.11+level*.03)moveKey(o,'dash');
  else if(d<470&&z>.91)moveKey(o,'jump');return
 }
 if(o.h>0){moveKey(o,'kick');return}
 if(z<[.23,.18,.12][lvl]){o.aiGuard=true;return}
 if(z>.9){o.aiDir=-o.face;o.plan=tick+12;return}
 if(o.state==='idle'||o.state==='guard'||o.state==='block'){
  if(Math.random()<[.54,.8,.96][lvl]){
   moveKey(o,d>265||Math.random()<.37||e.state==='guard'?'kick':'punch');
   o.think=10;
   if(Math.random()<[.6,.34,.16][lvl])o.plan=tick+rand(25,54)
  }else o.aiDir=o.face
 }
}
function orders(o){
 if(o.i&&mode!==1)return [o.aiDir,o.aiGuard];
 const has=k=>held[o.i].has(k)||pads[o.i].has(k);
 return [Number(has('right'))-Number(has('left')),has('guard')]
}
function attackStart(o,k){
 let air=o.h>0;
 if(air&&o.usedAir)return false;
 if(k==='super'&&(air||o.qi<100))return false;
 let name=k;
 if(k==='punch')name=air?'airJ':o.comboTime>0&&o.combo?o.combo===1?'cross':'rise':'jab';
 if(k==='kick'&&air)name='airK';
 let a=attacks[name];if(!a)return false;
 if(!air&&!['cross','rise'].includes(name)){
  o.repeat=o.lastType===name&&tick-o.lastAt<135?o.repeat+1:1;
  o.lastType=name;o.lastAt=tick
 }
 o.drive=!air&&o.vel*o.face>6.5&&name!=='super'?lim((abs(o.vel)-6)/5.4):0;
 o.plant=null;o.move=name;o.combo=0;o.comboTime=0;o.connected=false;o.struckAt=null;o.cap=null;o.targetY=0;
 if(air)o.usedAir=true;
 if(name==='super'){o.qi=mode===2?100:0;o.inv=17;sound('power',o.x)}
 if(name==='kick'||name==='rise')dust(o.x,GROUND,o.face,6);
 change(o,'atk',0,air?3:o.drive>0?5:4);return true
}
function controls(o,e){
 let [d,block]=orders(o),air=o.h>0;
 if(o.state==='atk'){
  let a=attacks[o.move];
  if(o.time>=a.len)change(o,'idle');
  else if(o.connected&&!air&&o.time>=a.wait){
   if(o.move!=='super'&&take(o,'super')&&attackStart(o,'super'))return;
   if(o.combo>0){
    if(take(o,'kick')&&attackStart(o,'kick'))return;
    if(take(o,'punch')&&attackStart(o,'punch'))return
   }
   return
  }else return
 }
 if(o.state==='dash'){
  if(o.time>=15)change(o,'idle');
  else if(o.time>=9&&o.buf.some(a=>['kick','punch','super'].includes(a.k)))change(o,'idle');
  else return
 }
 if(o.state==='down'&&o.time>=36){change(o,'idle');o.inv=11}
 if(['hurt','broken','block'].includes(o.state)&&o.stun<=0)change(o,'idle');
 if(!['idle','guard'].includes(o.state))return;
 if(!air||o.vh<0)o.face=e.x>=o.x?1:-1;
 if(!air&&take(o,'dash')&&o.dashCD<=0){
  change(o,'dash');o.dir=d||o.face;o.inv=9;o.dashCD=38;sound('dash',o.x);dust(o.x,GROUND,o.dir,11);return
 }
 for(let a of o.buf){
  if(['punch','kick','super'].includes(a.k)&&attackStart(o,a.k)){take(o,a.k);return}
 }
 if(!air&&take(o,'jump')){
  o.vh=16.5;o.h=1;o.vel=d*7.6+o.runDir*o.run*1.95;clearRun(o);o.usedAir=false;dust(o.x,GROUND,o.face,8);sound('dash',o.x);change(o,'idle');return
 }
 if(!air&&(block||o.buf.some(a=>a.k==='guard'))){
  take(o,'guard');
  if(o.state!=='guard'){
   change(o,'guard',0,2);
   if(o.parryCD<=0){o.parry=6;o.parryCD=27}
  }
  o.vel=0
 }else{
  if(o.state==='guard'&&o.time<4)return;
  change(o,'idle');
  if(air){o.vel=mix(o.vel,d*7.4,.048);return}
  if(o.runDir){
   if(o.pushOff&&d===0)d=o.runDir;
   if(d!==o.runDir){o.runDir=o.pushOff=0}
   else if(o.pushOff){
    if(o.pushOff===8){dust(o.x-d*68,GROUND,d,8);sound('sprint',o.x)}
    o.pushOff--
   }
  }
  let spd=d===o.face?(o.runDir?11.6:5.95):(o.runDir?8.45:4.4);
  let prev=o.vel;
  o.vel=mix(prev,d*spd,o.runDir?.39:d?.46:.47);
  if(abs(o.vel)<.08)o.vel=0;
  if(abs(prev)>7.4&&d*prev<=0){
   o.brake=8;dust(o.x+Math.sign(prev)*66,GROUND,Math.sign(prev),7);sound('step',o.x,1.35)
  }
 }
}
function updateFighter(o,e){
 for(let k of ['inv','stun','blink','dashCD','parry','parryCD','comboTime','guardTime','hitTime','blinkQi','regen'])if(o[k]>0)o[k]--;
 if(!o.hitTime){o.hits=0;o.hitDmg=0}
 if(!o.guardTime)o.guard=max(0,o.guard-.85);
 o.ghostHP=max(o.hp,o.ghostHP-(o.blink>0?0:.65));o.land=max(0,o.land-1);
 o.time++;
 if(stage==='fight'){
  if(o.i&&mode!==1)ai(o,e);
  controls(o,e);
  o.buf=o.buf.filter(a=>--a.life>0);
 }else{o.vel*=.75}
 if(o.brake)o.brake--;
 let step=0;
 if(o.state==='dash'){step=o.dir*17*(1-sCurve((o.time-6)/9));o.vel=0}
 if(o.state==='atk'){
  let a=attacks[o.move],u=o.time,sp=o.move==='super',t=sp?9:0;
  if(u===a.a-4)sound('whiff',o.x,a.dmg>=10?1.34:.86);
  if(sp&&u===7){freeze=21;superFx={i:o.i,dur:21};camera.pump=.06}
  if(!o.h){
   o.vel=0;
   let dist=(e.x-o.x)*o.face;
   step=o.face*min(max(0,dist-181),(a.step+o.drive*32)*(sCurve((u-t)/(a.a-t))-sCurve((u-1-t)/(a.a-t))));
   if(u===a.a-2&&a.step>36)dust(o.x-o.face*80,GROUND,o.face,6)
  }
  if(u>=a.a-1&&u<=a.end&&!o.connected){
   let guarded=e.state==='guard'||e.state==='block',dist=(e.x-o.x)*o.face;
   o.cap=max(a.limb===12?126:108,dist-(guarded?82:o.move==='jab'||o.move==='rise'?53:39));
   let y=o.move==='jab'?263:o.move==='rise'?281:o.move==='kick'?213:231;
   o.targetY=o.move==='airK'?104:o.move==='airJ'?169:y+lim(e.h-o.h,-35,25);
  }
 }
 if(o.h>0){o.h+=o.vh;o.vh-=.67;
  if(o.h<=0){
   o.h=0;o.vh=0;o.land=5;o.usedAir=false;
   if(o.state==='fly'){change(o,'down',0,3);shock=max(shock,8);o.kb*=.55;dust(o.x,GROUND,o.face,21);sound('land',o.x,1.5)}
   else{if(o.state==='atk')change(o,'idle',0,6);sound('land',o.x,.75);dust(o.x,GROUND,o.face,7)}
  }
 }
 if(!o.h&&o.state!=='idle')o.vel=0;
 o.x+=o.vel+step+o.kb;o.kb*=o.state==='fly'?.97:.87;
 o.x=lim(o.x,158,1442);
 if(o.state==='dash'||o.state==='atk'&&o.move==='super'&&o.time>8&&o.time<17){
  if(o.time%2===0)ghosts.push({x:o.x,h:o.h,face:o.face,i:o.i,p:o.pose,t:9})
 }
 if(mode===2&&stage==='fight'&&!o.regen&&o.hp<100&&o.state!=='down'&&o.h===0){o.hp=min(100,o.hp+3);o.ghostHP=max(o.ghostHP,o.hp)}
}
function movePose(o,e){
 const travel=o.x-o.prevX;
 let ground=o.state==='idle'&&!o.h,moving=ground&&abs(o.vel)>.2&&abs(travel)>.15;
 let speed=moving?min(abs(o.vel),abs(travel)):0;
 o.walk=mix(o.walk,lim(speed/3.25),speed>.1?.32:.23);
 o.run=mix(o.run,moving&&o.runDir?lim(speed/8):0,moving?.29:.25);
 o.wind=mix(o.wind,lim((travel-o.kb*.55)*o.face,-28,28),.24);
 if(moving){
  const sign=Math.sign(travel)*o.face;
  if(o.pace!==sign){o.pace=sign;o.stride=0;o.fromPose=o.pose;o.blendFrames=5;o.time=0}
  const dist=mix(182,sign>0?274:226,o.run);
  let before=floor(o.stride*2);o.stride+=speed/dist;
  if(floor(o.stride*2)!==before){
   sound('step',o.x,.61+o.run*.8);
   if(o.run>.55)dust(o.x+o.pace*o.face*44,GROUND,o.face*o.pace,4)
  }
 }
 o.pose=makePose(o);
 if(!o.h&&o.state!=='down'&&o.state!=='win'){
  let near=sCurve((290-abs(o.x-e.x))/112);
  if(o.fromPose&&o.time<o.blendFrames)near*=sCurve((o.time+1)/o.blendFrames);
  if(o.state==='idle'){o.pose[7]-=(o.i?52:42)*near;o.pose[8]+=near*(o.i?19:4)}
  o.pose[12]-=near*31*(1-o.run)*(1-sCurve((o.pose[13]-18)/27));
  if(o.state==='atk'){
   let u=o.time,a=attacks[o.move],kick=o.move==='kick';
   // Step in, plant the supporting foot in world coordinates and pivot on the ball.
   if(kick){
    let lift=sin(PI*lim(u/9));
    o.pose[10]+=lift*23;o.pose[11]+=lift*19;
    if(u===9)o.plant=o.x+o.face*o.pose[9];
    if(o.plant!=null&&u<=28){
     o.pose[9]=mix((o.plant-o.x)*o.face,o.pose[9],sCurve((u-20)/8));
     o.pose[11]+=5*sin(PI*lim((u-9)/17))
    }
   }else if(o.move!=='super'){
    let lift=sin(PI*lim(u/a.a));
    o.pose[13]+=lift*(o.drive?17:9);
    o.pose[14]-=lift*9;
   }
  }
  for(let j of [9,12]){
   let theta=rad*o.pose[j+2];
   o.pose[j+1]=max(o.pose[j+1],17*cos(theta)+max(38*sin(theta),-14*sin(theta)));
  }
 }
}
function separate(){
 let [a,b]=f;if(a.x>b.x)[a,b]=[b,a];
 let space=180*(1-sCurve((max(a.h,b.h)-65)/105));
 if(a.state==='fly'||b.state==='fly'||a.state==='down'||b.state==='down')space=max(169,space);
 let diff=space-(b.x-a.x);if(diff<=0)return;
 let w=a.h>b.h+15?.89:b.h>a.h+15?.11:.5;
 if(a.runDir===1&&b.runDir!==-1&&a.vel>6)w=.96;
 if(b.runDir===-1&&a.runDir!==1&&b.vel< -6)w=.04;
 let l=lim(a.x-diff*w,158,1442-space);
 a.x=l;b.x=l+space
}
function check(o,e){
 if(o.state!=='atk'||o.connected||e.inv>0||e.state==='down'||e.state==='fly')return;
 let a=attacks[o.move],u=o.time;
 if(u<a.a||u>a.end)return;
 let p=o.pose,j=a.limb,foot=j===12,r=foot?29:22,px=o.x+(p[j]+(foot?15:4))*o.face,py=o.h+p[j+1],d=(e.x-o.x)*o.face;
 if(d<=0)return;
 const b=bones(e.pose),world=(pt,r)=>[e.x+pt[0]*e.face,e.h-pt[1],r],targets=[world(b.head,34),world(b.neck,44),world([b.x+sin(b.r*rad)*63,b.y-cos(b.r*rad)*63],48),world([b.x,b.y],44),world(b.legs[1].kn,32)];
 if(e.state==='guard'||e.state==='block')targets.unshift(world(b.arms[1].hand,39),world(b.arms[1].elbow,40));
 if(targets.some(([x,y,rr])=>hypot(x-px,y-py)<r+rr))return {o,e,a,x:px+o.face*11,y:GROUND-py,type:o.move}
}
function callout(o,str,col){labels=labels.filter(t=>t.i!==o.i);labels.push({i:o.i,str,col,t:49})}
function qi(o,n){let prev=o.qi;o.qi=min(100,o.qi+n);if(prev<100&&o.qi===100){o.blinkQi=30;sound('go',o.x)}}
function hit({o,e,a,x,y,type}){
 let sp=type==='super',big=a.dmg>=10,parry=e.state==='guard'&&e.parry>0,blocking=(e.state==='guard'||e.state==='block')&&e.face===-o.face;
 let b=(sp?1.68:type==='kick'?1.38:big?1.23:type==='jab'?.88:1.06)*(1+.12*o.drive);
 o.connected=true;lastCombat=tick;
 if(blocking&&parry){
  change(o,'broken',32);o.kb=-o.face*6;o.buf=[];o.inv=0;e.parry=0;e.inv=10;qi(e,32);
  callout(e,'精准格挡','#8cffff');sound('parry',x);burst(x,y,1.22,e.i,2);freeze=8;shock=6;impact(o,e,x,y,type,2,b);rumble(.65);return
 }
 if(type==='jab'||type==='cross'){o.combo=type==='jab'?1:2;o.comboTime=24}
 if(blocking){
  e.guard+=sp?80:big?45:21;e.guardTime=55;e.kb=o.face*(big?7:3.5);
  if(e.guard<100){
   e.hp=max(1,e.hp-(sp?5:big?2:0));qi(e,9);qi(o,5);
   change(e,'block',big?15:9,2);freeze=big?5:3;shock=big?4:2;e.regen=105;
   sound('block',x);burst(x,y,.7,e.i,1);impact(o,e,x,y,type,1,b);rumble(.45);return
  }
  e.guard=0;callout(o,'破防',paper);sound('parry',x)
 }
 const counter=e.state==='atk'&&e.time<attacks[e.move].a;
 if(counter)callout(o,'截击','#ffd16a');
 let combo=e.state==='hurt'&&o.hitTime>0;
 o.hits=combo?o.hits+1:1;o.hitTime=69;
 let damage=round(a.dmg*(counter?1.25:1)*(1-min(.3,(o.hits-1)*.08)));
 o.hitDmg=(combo?o.hitDmg:0)+damage;e.regen=108;
 e.hp=max(mode===2?1:0,e.hp-damage);e.blink=12;
 if(!sp)qi(o,damage*1.42+3);qi(e,damage+2);
 e.combo=e.comboTime=0;e.vel=0;e.buf=[];e.low=type==='cross'||type==='airK'||type==='kick';e.kb=o.face*a.push;
 if(e.x<170||e.x>1430)o.kb=-o.face*(big?6:3);
 if(e.hp<=0||a.launch||e.h>0){
  e.vh=e.hp<=0?max(12,a.launch||0):a.launch||6;e.h=max(2,e.h);change(e,'fly',0,2);
  e.kb=o.face*(e.hp<=0?13:a.push*.82)
 }else change(e,'hurt',a.stun+(counter?4:0),2);
 freeze=a.stop+(counter||o.drive>.55?1:0);shock=big?sp?19:13:type==='cross'?8:5;
 camera.pump=sp?.117:big?.071:type==='cross'?.041:.024;
 impact(o,e,x,y,type,0,b);
 flash=big?sp?.31:.15:.065;flashColor=sp?bright[o.i]:'#fff1ce';
 burst(x,y,b,o.i,0);sound('hit',x,b,type);rumble(b);
 if(sp)slow=14
}
function finishRound(){
 finish=f.some(o=>o.hp<=0)?'击倒':'时间到';
 who=f[0].hp===f[1].hp?-1:f[0].hp>f[1].hp?0:1;
 if(who>=0)wins[who]++;
 stage='ko';phaseTime=0;freeze=max(freeze,10);shock=max(shock,14);sound('ko');clearKeys()
}
function tickFight(){
 if(freeze>0){freeze--;if(!freeze)superFx=null;return}
 if(slow>0&&stage==='fight'&&--slow%2)return;
 phaseTime++;
 if(stage==='intro'){
  if(phaseTime===52)sound('go');
  if(phaseTime>=76){stage='fight';phaseTime=0}
 }
 if(stage==='ko'){
  if(phaseTime===38)sound('gong');
  if(phaseTime<42&&phaseTime%3)return;
  if(phaseTime===85&&who>=0)change(f[who],'win',0,10);
  if(phaseTime>=145){
   if(wins.some(w=>w===2)){stage='result';index=0;phaseTime=0;sound('go');return}
   roundNo++;resetRound();return
  }
 }
 for(let o of f){o.prevX=o.x;updateFighter(o,f[1-o.i])}
 separate();
 for(let o of f)movePose(o,f[1-o.i]);
 if(stage==='fight'){
  const hits=f.map((o,i)=>check(o,f[1-i])).filter(Boolean);
  for(let h of hits)hit(h);
  if(mode!==2){
   timer=max(0,timer-1/60);
   if(f.some(o=>o.hp<=0)||timer<.0001)finishRound()
  }
 }
 for(let o of f){
  if(o.state==='fly'||o.state==='down'&&(o.time<36||o.hp<=0)||o.state==='win')continue;
  if(stage==='ko'&&phaseTime>40)change(o,'idle',0,6)
 }
}
