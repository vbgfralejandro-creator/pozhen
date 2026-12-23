const leaves=Array.from({length:40},(_,i)=>({x:rand(0,1800),y:rand(0,1030),z:rand(.3,1.2),a:rand(0,6),v:rand(.35,1.26)}));
function wind(menu){
 for(let l of leaves){
  let t=now*l.v*l.z;
  let x=(l.x+t*2.1)%1830-100+48*cos(l.a+t*.024),y=(l.y+t*.99)%1040-90+25*sin(l.a+t*.03);
  if(menu&&x<661&&y>135)continue;
  begin(x,y,l.a+t*.031,l.z,l.z*cos(l.a+t*.075));
  c.globalAlpha=menu?.75:.84;
  path('M-12 3L-9 -3 -16 -5 -6 -6 -7 -10 1 -5 4 -14 7 -8 15 -12 11 -3 15 -1 7 1 10 9 0 5 -2 8 -6 2 -16 7Z',l.a>3?'#c2190b':'#ff4a17','#6c1512',.7);
  line('#ff9155',.9,-10,4,0,0,11,-9);end()
 }
}
function particle(k,x,y,dx,dy,life,col,r,a=0){fx.push({k,x,y,dx,dy,life,max:life,col,r,a})}
function dust(x,y,dir,n){
 for(let j=0;j<n;j++){
  let v=rand(1.3,6);
  particle('dust',x+rand(-45,45),y-4,-dir*v*rand(-.35,1),rand(-2.6,-.3),rand(9,21),'#ffdbb0',rand(6,21));
  particle('speck',x+rand(-38,38),y-4,rand(-6,6),rand(-5,-1),rand(8,19),'#ffe7bc',rand(.4,1.4))
 }
}
function burst(x,y,b,i,guard){
 let col=guard?'#91faff':i?'#8eeeff':'#ff8e2e';
 particle('ring',x,y,0,0,guard?12:10,col,84*b,guard);
 for(let j=0;j<12*b;j++){
  let a=rand(0,TAU),v=rand(4,17)*b;
  particle('shard',x,y,v*cos(a),v*sin(a),rand(6,14),j%3===1?col:j%3===2&&!guard?'#3b1421':'#fffbce',rand(2,8)*b,a)
 }
 for(let j=0;j<26*b;j++){
  let a=rand(0,TAU),v=rand(4,22)*b;
  particle('speck',x,y,v*cos(a),v*sin(a)*.87,rand(9,27),choose([col,'#fff9e2',col,'#ffce58']),rand(.7,2.7)*b,a)
 }
}
function tickEffects(){
 contactStep();
 for(let a of fx){
  a.life--;a.x+=a.dx;a.y+=a.dy;
  if(a.k==='speck'||a.k==='spray')a.dy+=.39;
  a.dx*=.925;a.dy*=.94
 }
 fx=fx.filter(a=>a.life>0);labels=labels.filter(a=>--a.t>0);ghosts=ghosts.filter(a=>--a.t>0);
 shock*=.805;flash*=.64;camera.pump*=freeze?.92:.77;
}
function drawEffects(){
 for(let a of fx){
  let l=a.life/a.max;
  begin(a.x,a.y,a.a);c.globalAlpha=lim(l*1.7);
  if(a.k==='dust'){
   oval(0,0,a.r*(2-l),a.r*(1-l)*.85,'#ffdbb22e')
  }else if(a.k==='ring'){
   let r=a.r*(1.3-l);
   c.rotate(-a.a);c.scale(a.a?.58:1,1);
   c.beginPath();c.arc(0,0,r,0,TAU);c.strokeStyle=a.col;c.lineWidth=6*l;c.stroke();
   if(l>.35){
    let g=c.createRadialGradient(0,0,0,0,0,a.r*1.45);g.addColorStop(0,'#fffde9');g.addColorStop(.3,a.col+'c8');g.addColorStop(1,a.col+'00');
    c.globalCompositeOperation='lighter';fillRect(-2*a.r,-2*a.r,4*a.r,4*a.r,g)
   }
   if(a.a===2){for(let j=0;j<4;j++){poly('#fff',-5,0,0,-140*l,6,0);c.rotate(PI*.5)}}
  }else if(a.k==='shard'){
   let v=hypot(a.dx,a.dy)*l;
   poly(a.col,-3*v,0,0,a.r*l,5*v,0,v,-a.r*l);
  }else{
   c.rotate(atan2(a.dy,a.dx)-a.a);let v=hypot(a.dx,a.dy);
   poly(a.col,-v*1.9,0,0,-a.r,a.r*1.6,0,0,a.r)
  }
  end()
 }
}
function swoosh(o){
 if(o.state!=='atk')return;
 let a=attacks[o.move],s=o.time-a.a;if(s< -2||s>6)return;
 let j=a.limb,p=o.pose,x=p[j],y=-p[j+1],i=o.i,sp=o.move==='super',foot=j===12;
 begin(o.x,GROUND-o.h,0,o.face,1);c.translate(x,y);
 c.globalAlpha=lim((7-s)/7)*lim((3+s)/3)*.92;
 if(foot||o.move==='rise'){
  if(!foot)c.rotate(-.57);
  c.scale(.94,foot?.86:.6);
  path('M20 19 Q-31 143 -255 125 Q-51 125 12 -27Z',sideCol[i]+'b3');
  path('M17 -14 Q-44 136 -299 121 Q-60 148 17 14Z','#fff4c6e0');
  path('M29 7 Q-9 111 -182 134 Q-14 101 29 7Z',bright[i])
 }else{
  let len=sp?470:160;
  if(o.move==='airJ')c.rotate(.51);
  for(let n=0;n<(sp?11:5);n++){
   let y=(n%2?-1:1)*n*(sp?7:6),x=-n*4;
   poly(n%2?bright[i]:'#fff8cd',x,0,x+6,y,-len*(1.12+.33*cos(n*7.65)),y*1.33,x-48,y*.61)
  }
  if(sp){path('M21 0 Q-102 -116 -331 -60 Q-93 -92 21 0 M6 7 Q-51 67 -379 28 Q-79 96 6 7',sideCol[i])}
 }
 end()
}
function cameraStep(){
 let dx=abs(f[0].x-f[1].x);
 let z=lim(1510/(dx+278),.96,1.37);
 if(stage==='intro')z=1.22;
 camera.z=mix(camera.z,z,.057);
 let side=715/camera.z;
 camera.x=mix(camera.x,lim((f[0].x+f[1].x)/2,side,1600-side),.098);
 camera.y=mix(camera.y,max(0,max(f[0].h,f[1].h)-75)*.47,.11);
}
function arena(){
 let pump=cfg.shake?camera.pump:0,z=camera.z+pump,sh=cfg.shake?shock:0;
 let j=contact,t=(j?.age||0)+renderFraction,dx=0,dy=0;
 if(j){
  let pulse=cos(t*1.48)*sh;
  dx=-j.dx*pulse-(j.x-camera.x)*pump;
  dy=-j.dy*pulse+sin(t*1.67)*sh*.39+(GROUND-j.y)*pump*.55
 }else{dx=sh*.25*sin(now*1.23);dy=sh*cos(now*1.42)}
 const actors=f.map(displayFighter);
 let backZ=1.035+max(0,z-1)*.17+abs(800-camera.x)*.00032;
 begin(800+dx*.48+(800-camera.x)*.27,739+dy*.55+camera.y*.36,0,backZ);
 c.drawImage(img.arena,-800,-739,1600,900);end();
 const v=c.createLinearGradient(0,0,0,900);v.addColorStop(0,'#100c16df');v.addColorStop(.19,'#13091710');v.addColorStop(.53,'#23091403');v.addColorStop(.9,'#09071630');v.addColorStop(1,'#080911dc');fillRect(0,0,W,H,v);
 begin(800+dx,742+dy+camera.y,0,z);c.translate(-camera.x,-GROUND);
 for(let o of actors){
  let k=1-o.h/450;
  oval(o.x,GROUND+3,149*k,14*k,'#180e2691');oval(o.x,GROUND+2,102*k,8*k,'#0e081bb3');
  if(o.h<112){
   begin(o.x,GROUND+5+o.h*.32,0,o.face,-.55);
   c.globalAlpha=.22*lim(1-o.h/115);fighterArt(o.i,o.pose,tick,o.wind);end()
  }
 }
 for(let a of ghosts){
  begin(a.x,GROUND-a.h,0,a.face,1);c.globalAlpha=a.t*.044;fighterArt(a.i,a.p,tick,0);end()
 }
 for(let o of actors)swoosh(o);
 const order=actors[1].state==='atk'?actors:actors.slice().reverse();
 for(let o of order)drawBody(o);
 drawEffects();impactLines();end();wind(false);
 if(flash>.015){c.save();c.globalAlpha=flash;fillRect(0,0,W,H,flashColor);end()}
}
