const map=[
 {KeyA:'left',KeyD:'right',KeyW:'jump',KeyS:'guard',KeyJ:'punch',KeyK:'kick',KeyL:'dash',KeyU:'super'},
 {ArrowLeft:'left',ArrowRight:'right',ArrowUp:'jump',ArrowDown:'guard',Numpad1:'punch',Numpad2:'kick',Numpad3:'dash',Numpad4:'super',Digit1:'punch',Digit2:'kick',Digit3:'dash',Digit4:'super',Comma:'punch',Period:'kick',Slash:'dash',ShiftRight:'super'}
];
const touchMap=new Map();
function changeLevel(d){level=(level+d+3)%3;index=0;save();sound('select')}
function changeDummy(){dummy=(dummy+1)%3;f[1].think=10;f[1].buf=[];sound('select')}
function toggleSound(){cfg.sound=!cfg.sound;save();volumes();sound('select')}
function fullscreen(){try{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>{})}catch{}}
function mainPick(i){sound('go');hover='';if(i<3)start(i);else{backPage=stage;stage='guide'}}
function returnPage(){sound('select');hover='';stage=backPage}
function home(){clearKeys();stage='menu';paused=false;index=mode;hover='';fade=8;volumes()}
function pauseGame(){
 if(!['fight','intro','ko'].includes(stage))return;
 clearKeys();paused=!paused;optIndex=0;hover='';volumes();sound('select')
}
function option(i){
 optIndex=i;
 if(i===0){pauseGame();return}
 if(i===1){backPage=stage;stage='guide'}
 if(i>=2&&i<6){let k=['sound','music','shake','help'][i-2];cfg[k]=!cfg[k];volumes();save()}
 if(i===6)start(mode);if(i===7)home();sound('go')
}
function nav(code){
 let enter=['Enter','Space','NumpadEnter','KeyJ'].includes(code),n=['ArrowUp','KeyW'].includes(code)?-1:['ArrowDown','KeyS'].includes(code)?1:0,
 h=['ArrowLeft','KeyA'].includes(code)?-1:['ArrowRight','KeyD'].includes(code)?1:0,esc=code==='Escape'||code==='KeyP';
 if(code==='KeyF'){fullscreen();return}
 if(code==='KeyM'){toggleSound();return}
 if(stage==='guide'){if(esc||enter||code==='Backspace')returnPage();return}
 if(stage==='menu'){
  if(n){index=(index+n+4)%4;sound('select')}
  if(h)changeLevel(h);
  if(enter)mainPick(index);return
 }
 if(stage==='result'){
  if(n||h){index=1-index;sound('select')}
  if(enter)index?home():start(mode);if(esc)home();return
 }
 if(esc){pauseGame();return}
 if(paused){
  if(n){optIndex=(optIndex+n+8)%8;sound('select')}
  if(enter||h&&optIndex>=2&&optIndex<=5)option(optIndex);return
 }
 if(mode===2&&code==='KeyT')changeDummy();
 if(mode===2&&code==='KeyR')resetRound(true);
}
function press(i,k,set){
 if(!k||set.has(k))return;
 set.add(k);
 if(k==='left'||k==='right'){
  let o=f[i],d=k==='left'?-1:1;
  if(!o||paused||stage!=='fight'&&!(stage==='intro'&&phaseTime>62))return;
  if(o.runDir!==d){o.runDir=0;o.pushOff=0}
  if(o.tapDir===d&&now-o.tapAt<=16&&o.state==='idle'&&!o.h){
   o.runDir=d;o.pushOff=8;o.tapDir=0;
  }else{o.tapDir=d;o.tapAt=now}
 }else moveKey(f[i],k)
}
addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||e.code.startsWith('F')&&e.code.length>1)return;
 let code=e.code;
 if(['Space','Enter','Escape','Tab','Slash','Backspace'].includes(code)||code.startsWith('Arrow'))e.preventDefault();
 if(keys.has(code)||e.repeat)return;
 keys.add(code);audioStart();touch=false;hover='';
 if(!paused&&(stage==='fight'||stage==='intro')){
  for(let i=0;i<(mode===1?2:1);i++)press(i,map[i][code],held[i])
 }
 nav(code)
});
addEventListener('keyup',e=>{
 let code=e.code;keys.delete(code);
 map.forEach((m,i)=>{if(m[code]&&![...keys].some(key=>m[key]===m[code]))held[i].delete(m[code])})
});
function loseFocus(){if(!paused&&['fight','intro'].includes(stage))pauseGame();clearKeys()}
addEventListener('blur',loseFocus);
document.addEventListener('visibilitychange',()=>{if(document.hidden)loseFocus()});
const point=e=>{let b=canvas.getBoundingClientRect();return [(e.clientX-b.left)/b.width*W,(e.clientY-b.top)/b.height*H]};
function findButton(x,y){return buttons.find(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h)}
const touchKeys=[['left','←',79,729],['right','→',267,729],['jump','↑',175,642],['guard','防',175,807],['punch','拳',1288,735],['kick','腿',1404,687],['dash','闪',1380,802],['super','绝',1501,752]];
function touchControls(){
 for(let [k,s,x,y] of touchKeys){
  let down=held[0].has(k);oval(x,y,50,50,down?'#d63826be':'#070b17a0');
  c.beginPath();c.arc(x,y,49,0,TAU);c.lineWidth=3;c.strokeStyle=k==='super'&&f[0].qi>=100?'#ffaa55':'#ffe8d790';c.stroke();
  txt(s,x,y,35)
 }
}
function touchInput(e,x,y){
 if(mode===1||paused||!['fight','intro'].includes(stage))return;
 let k=touchKeys.find(([,s,a,b])=>hypot(x-a,y-b)<55)?.[0];
 if(k!==touchMap.get(e.pointerId)){
  upPointer(e);
  if(k){touchMap.set(e.pointerId,k);press(0,k,held[0])}
 }
}
canvas.addEventListener('pointermove',e=>{
 let [x,y]=point(e);
 if(e.pointerType==='touch'){if(e.buttons)touchInput(e,x,y);return}
 let b=findButton(x,y);
 if(b?.id!==hover&&b?.focus){b.focus();sound('select')}
 hover=b?.id||'';canvas.style.cursor=b?'pointer':'default'
});
canvas.addEventListener('pointerdown',e=>{
 if(e.button!==0)return;
 e.preventDefault();canvas.focus();audioStart();
 let [x,y]=point(e),b=findButton(x,y);
 touch=e.pointerType==='touch';
 if(b){b.fn();hover='';return}
 if(touch){canvas.setPointerCapture(e.pointerId);touchInput(e,x,y)}
});
function upPointer(e){let k=touchMap.get(e.pointerId);touchMap.delete(e.pointerId);if(k&&![...touchMap.values()].includes(k))held[0].delete(k)}
addEventListener('pointerup',upPointer);addEventListener('pointercancel',upPointer);
let padOld=[new Set(),new Set()];
function gamepads(){
 let group;try{group=navigator.getGamepads?.()}catch{}if(!group)return;
 for(let i=0;i<2;i++){
  let p=group[i];if(!p){pads[i].clear();padOld[i].clear();continue}
  let on=j=>p.buttons[j]?.pressed,a=p.axes[0]||0,b=p.axes[1]||0;
  let arr=[on(14)||a<-(padOld[i].has('left')?.32:.55),on(15)||a>(padOld[i].has('right')?.32:.55),on(12)||b<-.53,on(13)||b>.53,on(2),on(3),on(1),on(0),on(9)];
  let list=['left','right','jump','guard','punch','kick','dash','super','start'];
  let cur=new Set(list.filter((k,j)=>arr[j]));
  for(let k of cur)if(!padOld[i].has(k)){
   audioStart();let playing=!paused&&(stage==='fight'||stage==='intro');
   if(playing&&k!=='start'){if(!i||mode===1)press(i,k,pads[i])}
   else nav(({left:'ArrowLeft',right:'ArrowRight',jump:'ArrowUp',guard:'ArrowDown',dash:'Escape',start:playing||paused?'Escape':'Enter'})[k]||'Enter')
  }
  for(let k of pads[i])if(!cur.has(k))pads[i].delete(k);
  padOld[i]=cur
 }
}
function step(){
 now++;if(fade>0)fade--;
 if(!paused&&['intro','fight','ko'].includes(stage)){
  for(let o of f)o.previous={x:o.x,h:o.h,face:o.face,pose:o.pose,wind:o.wind};
  if(!freeze)tick++;
  tickEffects();tickFight();cameraStep()
 }
}
let previous=0,carry=0;
function run(time){
 let dt=lim(time-previous,0,100);previous=time;carry+=dt;
 gamepads();musicTick();
 while(carry>=1000/60){step();carry-=1000/60}
 renderFraction=lim(carry*60/1000);render();requestAnimationFrame(run)
}
function resize(){
 let w=lim(round(canvas.clientWidth*devicePixelRatio),960,2240);canvas.width=w;canvas.height=round(w*9/16)
}
addEventListener('resize',resize);
Promise.all(Object.entries(assets).map(async([k,v])=>{const image=new Image();img[k]=image;image.src=v;await image.decode()})).then(()=>{
 document.getElementById('load').remove();resize();requestAnimationFrame(run)
}).catch(()=>document.getElementById('load').textContent='加载失败，请重新打开文件');
