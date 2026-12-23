const ink='#100e19',gold='#efb25f',paper='#fff1cf',cachePaths=new Map();
function path(d,fill,edge,w=2){
 let p=cachePaths.get(d);if(!p){p=new Path2D(d);cachePaths.set(d,p)}
 if(fill){c.fillStyle=fill;c.fill(p)}if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke(p)}
}
function fillRect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function poly(col,...a){
 c.beginPath();c.moveTo(a[0],a[1]);
 for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.closePath();c.fillStyle=col;c.fill()
}
function line(col,w,...a){
 c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);
 c.lineWidth=w;c.strokeStyle=col;c.stroke()
}
function oval(x,y,w,h,col){c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);c.fillStyle=col;c.fill()}
function begin(x,y,a=0,s=1,t=s){c.save();c.translate(x,y);if(a)c.rotate(a);if(s!==1||t!==1)c.scale(s,t)}
function end(){c.restore()}
function seg(A,B,len=80){let dx=B[0]-A[0],dy=B[1]-A[1];begin(...A,atan2(-dx,dy),1,hypot(dx,dy)/len)}
function clothes(i,far){
 return {i,far,dark:i?'#053e4d':'#750e1b',accent:i?'#08abaf':'#ed291c',light:i?'#7ffff2':'#ff8843',
  base:i?(far?'#9da3ac':'#f2e3cf'):(far?'#151522':'#282731'),fold:i?(far?'#5e677a':'#9491a0'):'#12111b',
  high:i?'#fffdec':'#56525a',pant:i?'#20283d':'#252330',pantL:i?'#45506a':'#514759',
  skin:far?'#ad5c40':'#e0935d',skinS:far?'#61302d':'#87402e',skinL:far?'#ec9859':'#ffca82',
  wrap:i?'#213149':(far?'#a28d82':'#ead4b1'),wrapS:i?'#101928':'#806353',wrapL:i?'#597588':'#fff0c8'}
}
const outfits=[0,1].map(i=>[clothes(i,false),clothes(i,true)]);
function leg(b,m){
 let {hip,kn,foot,rot}=b;
 seg(hip,kn);
 path('M-21 -9 Q-37 7 -29 28 L-32 48 -25 43 -29 61 -19 70 -23 80 -9 94 13 92 25 77 22 69 28 56 25 50 Q37 15 18 -8Z',m.far?ink:m.pant,ink,3);
 path('M19 -4 Q31 19 23 49 L6 67 22 56 12 71 21 67 21 77 1 85 -10 76 8 46 -18 60 3 39 -16 44 16 18Z',m.far?m.pant:m.pantL);
 path('M-24 11 L-21 40 9 21 -14 46 14 32 -18 62 12 54 -14 73 -19 67 -13 63 -24 68 -20 52 -27 47Z',ink);
 path('M20 0 Q34 24 22 49 L24 24Z M23 58 L8 72 17 58Z',m.far?'#7d6d68':'#dea972');
 if(!m.far){
  path('M-24 27 Q-1 36 28 20 L27 32 Q9 44 -25 36Z','#14111b',ink,1.2);
  path('M-19 32 Q-4 36 24 26 L18 30 -2 36Z',m.accent);
  path('M-12 30 L-2 30 -2 38 -12 38Z',null,gold,1.6)
 }
 end();
 seg(kn,foot);
 path('M-20 -5 L-21 13 -15 22 -18 31 -11 62 -13 83 12 81 10 60 19 21 18 6 9 -6Z',m.wrap,ink,3);
 path('M-18 10 L-13 58 5 52 -6 50 4 45 -7 42 5 38 -10 34 -1 32 -6 20 12 14Z',m.wrapS);
 for(let z=21;z<56;z+=7)line(m.wrapS,1.5,-13,z,12,z+(z%2?4:-6));
 path('M17 16 L10 52 7 39Z',m.wrapL);
 path('M-21 -6 L-6 -11 18 -8 20 2 14 17 1 22 -21 14Z',m.far?ink:'#272636',ink,2.4);
 path('M-8 -6 L16 -5 17 2 13 13 4 16 9 3Z',m.pantL);
 path('M-20 6 L2 12 15 9 13 14 2 17 -18 11Z',m.accent);
 path('M-14 51 L10 55 14 80 -13 80Z',ink,ink,2);
 path('M-13 55 L10 59 10 63 -13 60Z',m.accent);
 end();
 begin(...foot,rot*rad);
 path('M-12 -14 L11 -13 14 -4 34 3 Q42 5 41 12 L40 17 -15 17 -16 7Z',ink,ink,2);
 path('M-11 -11 L7 -9 13 0 36 7 15 6 -4 9 -10 6Z',m.pantL);
 path('M7 -8 L13 -4 4 9 -3 9Z',m.accent);
 path('M-15 11 L12 13 40 10 39 15 -14 16Z','#947461');
 path('M16 12 L40 10 38 13Z',paper);
 end()
}
function arm(b,m){
 const {sh,elbow,hand}=b;
 seg(sh,elbow,66);
 path('M-17 -9 Q-26 3 -19 26 L-18 35 -13 60 Q-12 77 6 76 Q13 74 15 55 Q22 41 19 25 Q25 4 13 -9Z',m.i?m.base:m.skin,ink,2.9);
 if(m.i){
  path('M-23 1 Q-33 24 -28 36 L-32 51 1 61 25 45 21 31 27 23 19 1Z',m.base,ink,2.4);
  path('M-24 7 L-6 32 19 15 7 34 -16 42 19 40 -1 53 -28 48 -22 38Z',m.fold);
  path('M-32 46 L-2 53 25 40 24 49 0 62 -31 54Z',m.dark,ink,2);
  path('M-29 49 L-1 56 19 46 -1 59Z',m.light)
 }else{
  path('M-16 6 L17 9 14 23 -3 39 2 28 -8 38 -5 53 5 61 -7 60 -9 68 -16 41Z',m.skinS);
  path('M16 24 Q19 46 6 51 L-3 44 12 46Z M-13 6 L3 15 -9 24Z',m.skinL);
  path('M-17 28 L-8 35 -14 32 M-2 26 L12 21 4 25 1 33Z',ink);
  path('M-17 41 L-4 49 15 47 12 53 -5 55 -16 48Z',m.dark)
 }
 end();
 seg(elbow,hand,75);
 path('M-10 -4 Q-21 9 -15 31 L-10 56 11 60 17 19 10 1Z',m.wrap,ink,3);
 path('M-13 -1 L0 7 -5 13 4 17 -7 20 -2 30 -8 34 1 46 -9 52 -17 22Z',m.wrapS);
 for(let z=8;z<50;z+=7)line(m.wrapS,1.35,-13,z,14,z+(z%3?-6:8));
 path('M14 9 L10 35 6 31 10 13Z M-8 30 L8 36 -2 34Z',m.wrapL);
 path('M-12 44 L12 40 12 51 -10 56Z',m.dark,ink,1.5);
 path('M-9 45 L12 41 12 46 -11 49Z',m.accent);
 end();
 begin(...hand,atan2(hand[1]-elbow[1],hand[0]-elbow[0]));
 path('M-22 -11 L-4 -17 12 -16 19 -10 18 8 13 14 -8 14 -20 10Z','#211e28',ink,2.7);
 path('M-18 -9 L-5 -14 7 -13 2 -7 -10 -3 -5 5 -15 2Z',m.pantL);
 path('M4 -15 L13 -14 18 -9 16 9 8 13 1 9 4 3 1 -3 5 -6Z',m.i?m.wrapL:m.skin,ink,1.7);
 path('M5 -13 L14 -11 15 -8 7 -9Z M4 -5 L15 -3 10 -1Z',m.i?m.light:m.skinL);
 path('M4 -8 L15 -6 4 -5Z M3 0 L15 1 3 3Z M3 7 L14 7 3 9Z',ink);
 path('M-12 10 Q-9 1 -2 0 L6 7 2 14 -7 14Z',m.i?m.wrap:m.skinS,ink,2);
 path('M-17 -9 L-6 -15 7 -15 -4 -13Z',gold);
 end()
}
function torso(m,b){
 begin(b.x,b.y,b.r*rad);
 path('M-28 -6 L-30 -31 -44 -71 -42 -93 -20 -106 5 -106 27 -101 Q44 -96 44 -65 L33 -40 28 -27 33 4Z',m.base,ink,3.5);
 path('M-41 -83 L-20 -100 -13 -73 -25 -77 -6 -55 -24 -65 6 -30 -18 -39 -2 -22 25 -10 -28 -12 -32 -34 -25 -29Z',m.fold);
 path('M29 -95 L41 -75 36 -52 26 -45 36 -69 7 -56 26 -75Z',m.high);
 path('M-9 -104 L17 -59 33 -97 11 -105Z',m.i?m.dark:m.skinS,ink,2);
 path('M-18 -100 L-5 -101 16 -58 8 -43Z',m.high,ink,1.3);
 path('M31 -99 L42 -90 19 -43 -7 -9 -23 -10 13 -59Z',m.i?'#0f555f':m.pantL,ink,2);
 path('M34 -93 L15 -51 -11 -16 7 -47Z',m.i?m.light:gold);
 path('M-30 -22 L29 -26 33 -2 -15 10 -34 4Z',ink,ink,3);
 path('M-34 -20 Q-10 -12 30 -25 L33 -11 -20 -3 -34 -7Z',m.accent,ink,1.7);
 path('M-31 -15 L-5 -14 30 -22 -10 -10Z',m.light);
 path('M-12 -20 L1 -21 2 -5 -11 -4Z',m.dark,gold,1.6);
 path('M-24 -5 L16 -6 44 23 24 47 3 35Z',m.base,ink,2.5);
 path('M-17 -1 L37 23 20 28 27 40Z',m.fold);
 if(b.r>-67){
 path('M-31 -9 L-4 -5 -39 53 -76 57 -57 38Z',m.base,ink,2.5);
 path('M-29 -1 L-52 43 -16 4 -39 47 -70 54Z',m.fold);
 path('M-28 -10 L-8 -8 -54 29 -49 17 -91 32 -64 10Z',m.accent,ink,2);
 path('M-24 -8 L-79 26 -56 12Z',m.light);}
 end()
}
function armor(b,m){
 begin(...b.arms[0].sh,b.r*rad);
 if(!m.i){
  for(let j=0;j<2;j++){
   begin(-j*3,12-j*13,-.32);
   path('M-29 5 Q-28 -25 0 -23 Q22 -21 25 4 L16 16 Q2 6 -29 11Z','#252533',ink,2.5);
   path('M-27 3 Q-20 -21 2 -20 L-13 -11 -15 2 12 -11 5 3Z','#53505c');
   path('M-26 -4 Q-15 -24 2 -21 L-11 -17Z',paper);
   path('M-29 8 Q-11 2 16 12 L24 2 17 15 Q2 7 -28 11Z',gold);
   oval(-19,2,2.1,2,gold);oval(11,5,2,2,gold);end()
  }
 }else{
  path('M-23 -8 Q-6 -26 13 -16 L22 -4 -2 17 -29 10Z',m.base,ink,2);
  path('M-21 -7 L-9 -14 -11 8 14 -8 3 12 -24 9Z',m.fold);
  path('M-15 -2 L-5 -12 5 -2 -5 8Z',m.dark,ink,1.4);path('M-10 -2 L-5 -7 0 -2 -5 3Z',m.light)
 }end()
}
function head(b,m){
 const [x,y]=b.head;
 begin(x,y,b.a*rad);
 path('M-21 -11 L-5 -27 21 -21 26 -10 25 -1 31 9 22 26 7 29 -18 9Z',m.skin,ink,2.4);
 path('M-17 -6 L13 -17 4 -6 16 0 -1 9 -8 19 -18 12Z',m.skinS);
 path('M23 -11 L25 1 19 5 11 3Z',m.skinL);
 path('M-19 7 Q-3 0 17 6 L30 5 27 21 21 28 12 28 -19 17Z',m.i?'#1b2439':'#14121c',ink,2.3);
 path('M-9 7 L26 7 12 11 25 14 15 23 -1 15 18 17Z',m.pantL);
 path('M10 -4 L23 -2 Q19 5 10 -4Z',paper,ink,1.3);
 oval(19,-1,1.8,2,m.accent);
 path('M3 -11 L19 -6 24 -8 21 -2 15 -3Z',ink);
 path('M-19 12 L-28 -5 -25 -23 -9 -30 14 -29 23 -18 -4 -11 1 2 -12 -5 -17 7Z','#231d24',ink,2);
 path('M-15 7 Q-22 -8 -12 -6 L-6 -2 -6 5Z',m.skin,ink,1.7);
 path('M-15 0 L-13 -3 -8 0 -12 3Z',m.skinS);
 if(!m.i){
  path('M-23 -4 L-36 -9 -26 -13 -43 -24 -21 -21 -31 -36 -16 -30 -21 -40 7 -31 1 -42 26 -30 37 -30 30 -23 Q43 -20 41 -8 L31 -16 34 1 23 -14 21 -8 13 -19 4 -11 5 -19 -9 -10 -7 -17Z','#e6ddcf',ink,2.1);
  path('M-34 -22 L-14 -22 -22 -29 10 -24 -6 -21 -26 -14 -13 -17 -22 -9 -31 -10 -23 -14Z M-4 -14 L14 -26 18 -22 31 -19 31 -10 23 -16 25 -11 14 -21Z','#898395');
  path('M-24 -34 L7 -28 19 -23 -8 -30 8 -25Z M6 -39 L25 -29 34 -29 26 -25Z M-10 -22 L4 -22 -21 -15Z',paper)
 }else{
  path('M-25 -13 L-24 -25 22 -23 25 -11 12 -14Z',m.accent,ink,1.5);
  path('M-19 -13 L21 -19 21 -16Z',m.light);
  path('M-22 -8 Q-35 -23 -15 -34 Q9 -47 29 -23 L38 -7 23 -20 Q22 -8 30 -3 L16 -12 7 -22 Q-5 -8 6 8 L-9 -4 -6 11 -19 -14Z','#101320',ink,1.8);
  path('M-27 -21 Q-17 -36 3 -35 L-7 -30 9 -34 24 -26 10 -28 22 -15 7 -25 -12 -14 -6 -25Z','#384052');
  path('M-25 -22 Q-14 -38 2 -36 L-12 -31Z',gold);
  path('M-13 -12 L12 -17 15 -13 -10 -9Z',m.accent)
 }
 end();
}
function tails(b,m,time,speed){
 const [x,y]=b.neck;
 function ribbon(x,y,wid,len,tilt,col,hi,off){
  begin(x,y,tilt);
  let a=[],d=[];
  for(let i=0;i<=13;i++){
   let t=i/13,h=t*(sin(t*6-time*.085+off)*16+sin(t*11-time*.12)*4-speed*1.42),w=wid*(1-t**3)*(.86+.17*cos(t*7+time*.06));
   a.push(-len*t,h-w);d.unshift(-len*t,h+w)
  }
  poly(ink,...a,...d);poly(col,...a,...d.map((v,i)=>i%2?v-2:v));
  poly(hi,...a,...a.slice(0,22).reduce((acc,_,i,arr)=>{if(i%2===0)acc.unshift(arr[i],arr[i+1]+wid*.43);return acc},[]));end()
 }
 if(m.i){
  let [hx,hy]=b.head;
  begin(hx,hy,max(-.3,b.a*rad));
  oval(-23,-24,13,11,ink);
  ribbon(-26,-28,12,108,.15,ink,'#37394c',1);
  ribbon(-26,-26,8,121,-.06,'#191827','#393644',2);
  path('M-35 -22 L-29 -36 -24 -35 -29 -19Z',m.accent,ink,1);
  end()
 }
 ribbon(x-8,y-1,m.i?4:11,m.i?112:171,.05,m.accent,m.light,0);
 ribbon(x-12,y,m.i?3:8,m.i?90:134,-.22,m.dark,m.accent,2.2)
}
function fighterArt(i,p,time,speed){
 const [m,far]=outfits[i],b=bones(p);
 tails(b,m,time,speed);
 leg(b.legs[1],far);
 arm(b.arms[1],far);
 leg(b.legs[0],m);
 torso(m,b);
 begin(...b.neck,b.r*rad);
 path('M-21 6 L-16 -21 17 -24 20 9Z',m.skinS,ink,3);end();
 head(b,m);
 begin(...b.neck,b.r*rad);
 path('M-34 -9 L-11 -17 Q10 -5 35 -6 L34 5 16 21 -26 12Z',m.accent,ink,3);
 path('M-29 -6 L4 4 32 -2 10 10 30 6 15 18 -8 11 0 10Z',m.dark);
 path('M-32 -10 L-14 -14 16 -6 3 -5Z M-15 6 L13 15 9 16Z',m.light);end();
 arm(b.arms[0],m);armor(b,m)
}
function drawBody(o){
 begin(o.x,GROUND-o.h,0,o.face,1);
 fighterArt(o.i,o.pose,tick,o.wind);end()
}
