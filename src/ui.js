const sans='"Microsoft YaHei","PingFang SC",sans-serif',brush='"STXingkai","华文行楷","STKaiti",KaiTi,serif',num='"Impact","Arial Narrow",sans-serif';
const levels=['入门','标准','高手'],modes=['单人对决','本地双人','练习模式','招式一览'],dummies=['站立','防守','出拳'];
function txt(str,x,y,size,color=paper,align='center',font=sans,weight=700){
 c.font=weight+' '+size+'px '+font;c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';c.fillText(str,x,y)
}
function calli(str,x,y,size,color=paper,align='center',width=1.2){
 c.font='400 '+size+'px '+brush;c.fillStyle=c.strokeStyle=color;c.lineWidth=width;c.textAlign=align;c.textBaseline='middle';c.strokeText(str,x,y);c.fillText(str,x,y)
}
function grad(x,y,X,Y,...cols){let g=c.createLinearGradient(x,y,X,Y);cols.forEach((col,j)=>g.addColorStop(j/(cols.length-1),col));return g}
function box(x,y,w,h,col,border,r=5){
 c.beginPath();c.roundRect(x,y,w,h,r);if(col){c.fillStyle=col;c.fill()}if(border){c.strokeStyle=border;c.lineWidth=1.5;c.stroke()}
}
function swash(x,y,w,h,col){
 begin(x,y,0,w/500,h/74);
 path('M-10 4 L65 2 46 0 307 3 476 0 452 4 504 5 453 10 512 12 492 15 502 18 483 19 495 23 474 28 485 34 476 40 511 43 483 46 490 51 477 54 508 58 464 60 486 63 428 65 493 70 321 70 356 73 60 69 -22 74 29 67 -14 68 2 59 -17 57 1 48 -8 46 6 42 -16 36 -4 33 -16 28 2 27 -11 21 3 19 -7 16 6 10 -20 6Z',col);
 path('M24 -2 L297 -2 202 0Z M302 74 L459 76 475 74Z M-38 55 L-11 52 -26 55Z M469 24 L518 20 513 24Z',col);end()
}
function addBtn(id,x,y,w,h,fn,focus){
 buttons.push({id,x,y,w,h,fn,focus});return hover===id
}
const icons={
 swords:'M-16 -18 L-6 -15 14 9 9 14 -15 -7Z M6 16 L17 6 M13 13 L19 19 M15 -17 L6 -14 2 -9 7 -4 14 -9Z M-8 2 L-14 9 -9 14 -3 7 M-6 16 L-17 6 M-13 13 L-19 19',
 users:'M-2 -8 A6 6 0 1 1 -14 -8 A6 6 0 1 1 -2 -8 M-19 13 V10 Q-18 1 -8 1 Q1 1 2 10 V13Z M6 -14 A6 6 0 1 1 6 -2 M7 2 Q19 1 19 13 H8',
 target:'M-14 0 A14 14 0 1 0 14 0 A14 14 0 1 0 -14 0 M-6 0 A6 6 0 1 0 6 0 A6 6 0 1 0 -6 0 M0 -20 V-11 M0 20 V11 M-20 0 H-11 M20 0 H11',
 guide:'M0 -10 Q-8 -16 -18 -13 L-18 12 Q-9 9 0 15 Q9 9 18 12 L18 -13 Q8 -16 0 -10 V15',
 sound:'M-18 -6 H-10 L1 -15 V15 L-10 6 H-18Z M8 -8 Q16 0 8 8 M13 -14 Q27 0 13 14',
 mute:'M-18 -6 H-10 L1 -15 V15 L-10 6 H-18Z M9 -6 L20 6 M9 6 L20 -6',
 full:'M-16 -6 V-16 H-6 M6 -16 H16 V-6 M16 6 V16 H6 M-6 16 H-16 V6',
 small:'M-6 -16 V-6 H-16 M16 -6 H6 V-16 M6 16 V6 H16 M-16 6 H-6 V16',
 prev:'M5 -11 L-6 0 5 11',next:'M-5 -11 L6 0 -5 11',pause:'M-6 -13 V13 M6 -13 V13',back:'M-3 -12 L-16 0 -3 12 M-16 0 H15',up:'M-11 6 L0 -5 11 6',down:'M-11 -6 L0 5 11 -6'
};
function icon(name,x,y,s=1,col=paper){
 begin(x,y,0,s);c.lineJoin='round';c.lineCap='round';path(icons[name],null,col,name==='pause'?6:3);end()
}
function actionIcon(name,x,y,fn,id=name){
 let hot=addBtn(id,x-30,y-30,60,60,fn);
 box(x-25,y-25,50,50,hot?'#a12213dd':'#0c0a10b3',hot?'#ffe9c9':'#fff1d876',6);
 icon(name,x,y,.74)
}
function tinyKey(s,x,y,size=19){
 let w=max(32,s.length*size*.61+15);box(x,y-15,w,30,'#241f21ce','#ffedcc8c',5);txt(s,x+w/2,y,size,'#fff1d8','center','Arial,'+sans,600);return x+w+9
}
function hints(arr,y=846,x=115){
 for(let [k,desc] of arr){
  for(let key of k.split(' '))x=tinyKey(key,x,y);
  txt(desc,x+3,y,19,'#e3d7c7','left',sans,500);x+=desc.length*19+36
 }
}
function menuBg(){
 const z=1.02+.009*cos(now*.006);
 begin(800,450,0,z);c.drawImage(img.cover,-800,-450,W,H);end();
 fillRect(0,0,W,H,grad(0,715,0,910,'#0b080800','#0b0808a3'));
 wind(true);
 for(let j=0;j<38;j++){
  let u=now*(.45+j%4*.22),x=(j*883+u)%1680-40,y=950-(j*431+u*1.2)%1020+25*cos(j+u*.01);
  if(x>605)oval(x,y,1.4+j%3,.8+j%2,'#ffbb60ca')
 }
}
function logo(){
 begin(297,233,-.107,1.04,.98);
 c.transform(1,0,-.14,1,0,0);
 path('M-221 93 L-100 68 208 52 93 68 249 61 91 85 -146 112 -68 98 -241 121 -180 102Z','#bd2115');
 path('M-199 120 L199 70 -149 120Z M-164 94 L-52 76 -108 80Z','#ff4725');
 c.shadowBlur=9;c.shadowColor='#130900';c.shadowOffsetY=6;
 calli('破',-88,-9,239,'#fff2ce','center',4.7);calli('阵',98,-2,247,'#fff2ce','center',4.7);
 end();
 begin(545,158,.054);
 box(-22,-39,44,78,'#ad2014','#ff6840',4);box(-18,-35,36,70,null,'#ffc389',3);
 calli('霜',0,-17,30,'#ffe5b2');calli('火',0,14,30,'#ffe5b2');end();
 line('#e28c53',1.6,150,365,221,365);line('#e28c53',1.6,436,365,505,365);
 for(let x of [220,436])poly('#ffb55e',x,360,x+5,365,x,370,x-5,365);
 txt('P O   Z H E N',329,365,25,'#ffc180','center','Arial',900)
}
function pickArrows(x,y,name,inc,val){
 for(let a of [-1,1]){
  let X=x+a*59;
  let hot=addBtn(name+a,X-22,y-28,44,56,()=>inc(a));icon(a===-1?'prev':'next',X,y,.57,hot?'#ffb637':paper)
 }
 txt(val,x,y,22)
}
function drawMenu(){
 menuBg();logo();
 for(let j=0;j<modes.length;j++){
  let sel=index===j,y=466+j*82,x=134+(sel?13:0);
  if(sel){swash(114,y-34,486,70,grad(110,0,620,0,'#ae180d','#ed3718','#c81b0bd4'));poly(paper,91,y-9,102,y,91,y+9,95,y)}
  else fillRect(124,y+38,404,1,grad(124,0,528,0,'#fff0d766','#fff0d700'));
  icon(['swords','users','target','guide'][j],x+19,y,.83,sel?'#fff9dd':'#dbb985');
  txt(modes[j].split('').join(' '),x+66,y,sel?32:29,sel?'#fff9ed':'#ebdfd2','left');
  addBtn('menu'+j,88,y-37,j?502:318,74,()=>mainPick(j),()=>index=j);
  if(j===0)pickArrows(497,y,'level',changeLevel,levels[level])
 }
 if(!touch)hints([['↑ ↓','选择'],['← →','难度'],['Enter','确认']]);
 actionIcon(cfg.sound?'sound':'mute',1463,60,toggleSound,'sound');
 actionIcon(document.fullscreenElement?'small':'full',1530,60,fullscreen,'full')
}
function portrait(i,x,y,w,h){
 let I=img.faces,half=I.width/2;
 c.drawImage(I,i*half,0,half,I.height,x,y,w,h)
}
function status(o){
 let i=o.i,hp=o.hp*.01,qi=o.qi*.01,high=sideCol[i];
 begin(i?1600:0,0,0,i?-1:1,1);
 swash(28,31,710,87,'#100e17cb');
 poly(ink,119,58,726,58,708,100,119,100);
 poly('#e8c99d',111,61,719,61,705,97,111,97);
 poly('#241421',111,63,716,63,703,95,111,95);
 c.save();c.beginPath();c.moveTo(121,66);c.lineTo(711,66);c.lineTo(701,92);c.lineTo(121,92);c.clip();
 let left=121,len=591;
 fillRect(left,66,len*o.ghostHP/100,26,'#ef3736');
 let hpCol=hp<.24?['#ff7753','#c42618']:['#ffe398','#ffa331'];
 fillRect(left,66,len*hp,26,grad(0,66,0,92,...hpCol));
 fillRect(left,66,len*hp,4,'#fff4ca');fillRect(left+len*hp-4,66,4,26,'white');
 for(let x=1;x<10;x++)line('#3a110c77',1.6,left+x*len/10,66,left+x*len/10-8,92);
 if(o.blink>6)fillRect(left,66,len*hp,26,'#fff5');end();
 poly(ink,96,102,552,102,542,120,96,120);
 poly('#4d4147',126,105,546,105,539,116,126,116);
 let bar=qi===1&&sin(now*.15)>.18?paper:high;
 poly(bar,126,105,126+420*qi,105,126+413*qi,116,126,116);
 for(let j=0;j<2;j++){
  let x=669-j*38;
  poly(wins[i]>j?gold:'#eee6cf93',x,104,x+12,116,x,128,x-12,116);
  poly(wins[i]>j?'#fff9a4':'#1d1721',x,107,x+9,116,x,125,x-9,116)
 }
 c.save();c.beginPath();c.moveTo(31,29);c.lineTo(151,29);c.lineTo(128,139);c.lineTo(15,139);c.closePath();
 c.strokeStyle=ink;c.lineWidth=9;c.stroke();c.strokeStyle=high;c.lineWidth=4;c.stroke();c.clip();
 if(i)c.transform(-1,0,0,1,168,0);
 portrait(i,13,15,145,143);
 end();end();
 const X=n=>i?1600-n:n;
 calli(names[i],X(190),40,52,paper);
 txt(i?(mode===0?'CPU':mode===2?'木桩':'2P'):'1P',X(259),43,22,bright[i],'center',sans,900);
 txt(o.hp,X(671),43,25,paper,'center',num,400);
 if(o.guard>0){
  let a=X(306),b=X(469);
  line('#1e1b26',10,a,45,b,45);line(o.guard>=70?'#ff4e28':paper,6,a,45,mix(a,b,1-o.guard*.01),45);
  txt('防',X(493),45,17,paper)
 }
 if(o.qi>=100||o.blinkQi>0){
  let y=141,s=o.qi>=100?(i?(mode===1?'4  绝技':'绝技就绪'):'U  绝技'):'气力不足';
  swash(X(211)-64,y-15,128,30,'#120d18bf');
  txt(s,X(211),y,18,o.qi>=100?bright[i]:'#ff8657')
 }
 if(o.hits>=2&&o.hitTime>0||mode===2&&o.hits){
  begin(X(148),249,0,1+max(0,o.hitTime-56)*.014);
  c.globalAlpha=lim(o.hitTime/14);
  swash(-103,-34,210,77,'#130d18d9');
  txt(o.hits,-40,-1,72,bright[i],'center',num,400);calli('连击',36,0,38);
  if(mode===2)txt('伤害  '+o.hitDmg,0,62,24,paper);end()
 }
}
function drawHUD(){
 f.forEach(status);
 poly(ink,707,19,893,19,858,108,800,129,742,108);
 line('#f6cc85',2,712,24,888,24,854,104,800,123,746,104,712,24);
 let clock=mode===2?'∞':String(ceil(timer)).padStart(2,'0');
 txt(clock,800,68,mode===2?74:72,timer<=10?'#ff533c':paper,'center',mode===2?'Arial':num,mode===2?700:400);
 swash(747,112,106,27,'#19141e');
 txt(mode===2?'练  习':'第 '+roundNo+' 回合',800,126,18,'#ffd79c');
 for(let l of labels){
  c.save();c.globalAlpha=lim(l.t/10);let x=l.i?1450:150,y=187-(49-l.t)*.17;
  swash(x-98,y-20,196,43,'#0c080ed6');calli(l.str,x,y,34,l.col);end()
 }
 if(!paused&&stage!=='result'){
  if(!touch&&cfg.help){
   if(mode===1){
    begin(12,0,0, .897,1);hints([['A D','双击跑'],['W','跳'],['S','防'],['J','拳'],['K','腿'],['L','闪'],['U','绝技']],853,30);
    hints([['← →','双击跑'],['↑','跳'],['↓','防'],['1','拳'],['2','腿'],['3','闪'],['4','绝技']],853,828);end()
   }else hints([['A D','移动 / 双击跑'],['W','跳跃'],['S','格挡'],['J','轻拳'],['K','重腿'],['L','闪步'],['U','绝技']],854,49)
  }
  if(mode===2){
   for(let j=0;j<2;j++){
    let x=(touch?700:1104)+j*193,y=853,hot=addBtn('training'+j,x-93,y-27,186,54,j?()=>resetRound(true):changeDummy);
    box(x-89,y-22,178,44,hot?'#a33121cc':'#110e16cc','#edd6ac88');
    txt(j?'R　重置':'T　木桩 · '+dummies[dummy],x,y,20)
   }
  }
  if(mode===0&&!touch)txt('P  暂停',1450,854,19,'#ead7c4','right');
  actionIcon('pause',1542,852,pauseGame);
  if(touch&&mode!==1)touchControls()
 }
}
function bigWord(str,sub,scale=1,y=369,col=paper){
 begin(800,y,-.044,scale);swash(-290,-68,580,145,'#130d15df');
 line('#ef4822',4,-208,80,214,72);
 calli(str,0,4,str.length>2?110:146,col,'center',3);
 if(sub){swash(-130,100,260,46,'#a81912');txt(sub,0,124,23,paper)}end()
}
function announcements(){
 if(stage==='intro'){
  let t=phaseTime;c.save();c.globalAlpha=lim((76-t)/11);
  if(t<52)bigWord('第'+(['','一','二','三','四','五'][roundNo]||roundNo)+'回合','三 局 两 胜',.77+.26*ease(t/17));
  else bigWord('开战','',1.5-.5*ease((t-52)/8));end()
 }else if(stage==='ko'&&phaseTime>11){
  let str=who<0?'平 局':names[who]+'　胜';
  bigWord(finish,str,1.39-.39*ease((phaseTime-11)/9),273,'#ffdf8f')
 }
 if(superFx){
  let i=superFx.i,l=freeze/21;
  c.save();c.globalAlpha=lim(l*5);fillRect(0,0,W,H,'#0d091693');
  begin(i?1600:0,0,0,i?-1:1,1);
  c.beginPath();c.moveTo(0,173);c.lineTo(1070,128);c.lineTo(983,320);c.lineTo(0,394);c.closePath();c.clip();
  fillRect(0,100,1100,315,i?'#076676':'#ab2119');
  if(i)c.transform(-1,0,0,1,702,0);
  portrait(i,-120+l*40,-70,866,850);end();
  calli(skillNames[i],i?750:850,237,122,paper,'center',3);end()
 }
}
function guide(){
 fillRect(0,0,W,H,'#08070cd9');swash(137,72,1317,757,'#13121aef');
 calli('招式一览',800,139,77);line('#a36e43',1,260,208,1340,208);
 actionIcon('back',233,139,returnPage,'back');
 const rows=[
 ['左右移动','A  /  D','←  /  →','同方向快按两次加速，第二次按住持续跑'],
 ['跳跃','W','↑','配合方向跃起，空中可以接拳或腿'],
 ['格挡','S','↓','按住防守，命中前一瞬按下可弹开对手'],
 ['轻拳','J','1   或   ,','连续按三次，打出刺拳、直拳和上勾拳'],
 ['重腿','K','2   或   .','距离远，可接在第二拳后，命中能击飞'],
 ['闪步','L','3   或   /','短暂无敌，按住后方向可向后闪避'],
 ['绝技','U','4   或   右 Shift','气力条满时突进重击，可接在轻拳后']];
 for(let [x,s] of [[282,'招式'],[509,'1P   烬'],[738,'2P   朔'],[1044,'出招要领']])txt(s,x,246,24,'#f4c386');
 rows.forEach(([s,a,b,d],j)=>{
  let y=304+57*j;
  if(j%2===0)fillRect(200,y-25,1200,50,'#ffffff09');
  txt(s,282,y,23);txt(a,509,y,23,bright[0]);txt(b,738,y,22,bright[1]);txt(d,891,y,21,'#ebdfcf','left',sans,500)
 });
 line('#a36e43',1,260,695,1340,695);
 txt('连续格挡会消耗防御值，耗尽后会破防。攻击、受击和格挡都能积攒气力。',800,735,22,'#ffcc92');
 txt('Esc  返回　　·　　P  暂停　　·　　F  全屏　　·　　M  静音　　·　　手柄  方向键移动防守，X 轻拳，Y 重腿，B 闪步，A 绝技',800,786,18,'#bcb3ad')
}
function options(){
 fillRect(0,0,W,H,'#0b0710bb');
 swash(464,39,672,826,'#131119f7');
 calli('暂停',800,127,80);
 const items=['继续对决','招式一览','游戏声音','背景音乐','镜头震动','按键提示','重新开始','返回主菜单'];
 const flags=['sound','music','shake','help'];
 for(let j=0;j<items.length;j++){
  let y=233+j*72,sel=optIndex===j;
  if(sel)swash(610,y-31,380,62,'#bc2818');
  let k=flags[j-2];
  txt(items[j],k?682:800,y,27,sel?'#fff5e0':'#e3d6c3',k?'left':'center');
  if(k)txt(cfg[k]?'开':'关',909,y,24,cfg[k]?paper:'#baaa9c');
  addBtn('opt'+j,604,y-32,398,67,()=>option(j),()=>optIndex=j)
 }
 actionIcon(document.fullscreenElement?'small':'full',1055,117,fullscreen,'full');
}
function result(){
 let v=who;
 fillRect(0,0,W,H,'#0a080dc9');swash(260,131,1080,638,'#15121af3');
 begin(339,194);c.beginPath();c.moveTo(25,0);c.lineTo(481,0);c.lineTo(424,505);c.lineTo(-28,505);c.closePath();
 c.strokeStyle=sideCol[v];c.lineWidth=7;c.stroke();c.clip();
 portrait(v,-29,-1,513,509);end();
 txt(mode===0?(v?'挑战失败':'挑战成功'):(v?'2P 获胜':'1P 获胜'),1025,244,32,bright[v]);
 calli(names[v]+' 胜',1025,361,119,paper,'center',2);
 txt(wins[0]+'  :  '+wins[1],1025,472,65,paper,'center',num,400);
 ['再战一场','返回主菜单'].forEach((str,j)=>{
  let y=584+j*76;if(index===j)swash(858,y-32,334,64,'#be2c19');
  txt(str,1025,y,28);addBtn('res'+j,852,y-32,350,64,()=>j?home():start(mode),()=>index=j)
 })
}
function render(){
 c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);c.lineJoin=c.lineCap='round';buttons=[];
 if(stage==='menu')drawMenu();
 else if(stage==='guide'){
  if(paused)arena();else menuBg();guide()
 }else{
  arena();drawHUD();announcements();
  if(paused)options();else if(stage==='result')result()
 }
 if(fade>0){c.save();c.globalAlpha=lim(fade/17);fillRect(0,0,W,H,ink);end()}
}
