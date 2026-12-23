// All audio is synthesized locally. Layers are started on the same audio clock.
let ac,noiseData,mixBus,musicBus,soundBus,beat=0,nextBeat=0;
function audioStart(){
 if(!window.AudioContext)return;
 if(!ac){
  ac=new AudioContext({latencyHint:'interactive'});
  let comp=ac.createDynamicsCompressor();
  comp.threshold.value=-10;comp.ratio.value=5;comp.attack.value=.002;comp.release.value=.18;
  mixBus=ac.createGain();musicBus=ac.createGain();soundBus=ac.createGain();
  musicBus.connect(mixBus);soundBus.connect(mixBus);mixBus.connect(comp);
  const output=ac.createGain();output.gain.value=.79;comp.connect(output);output.connect(ac.destination);
  noiseData=ac.createBuffer(1,ceil(ac.sampleRate*2),ac.sampleRate);
  let a=noiseData.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=rand(-1,1);
  volumes()
 }
 if(ac.state==='suspended')ac.resume().catch(()=>{});
}
function volumes(){if(!ac)return;mixBus.gain.setTargetAtTime(cfg.sound?.75:0,ac.currentTime,.016);musicBus.gain.setTargetAtTime(cfg.music?(paused?.15:.42):0,ac.currentTime,.03)}
function voice(type,hz,to,dur,gain,pan=0,delay=0,attack=.002,ost=false,q=1){
 if(!ac||!cfg.sound)return;
 const t=ac.currentTime+delay,g=ac.createGain(),p=ac.createStereoPanner(),n=type==='lowpass'||type==='bandpass'||type==='highpass',s=n?ac.createBufferSource():ac.createOscillator();
 let o=s;
 if(n){s.buffer=noiseData;o=ac.createBiquadFilter();o.type=type;o.Q.value=q;s.connect(o)}else s.type=type;
 o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(to,t+dur*.76);
 g.gain.setValueAtTime(.00001,t);g.gain.linearRampToValueAtTime(gain,t+attack);g.gain.exponentialRampToValueAtTime(.00001,t+dur);
 p.pan.value=lim(pan,-1,1);o.connect(g);g.connect(p);p.connect(ost?musicBus:soundBus);
 if(n)s.start(t,rand(0,.35));else s.start(t);
 s.stop(t+dur+.015);
}
function sound(k,x=800,b=1,type=''){
 if(!ac||!cfg.sound)return;
 let pan=lim((x-800)/900,-.7,.7),v=rand(.93,1.06),t=(a,z,d,g,w=0,y='sine',att=.002)=>voice(y,a*v,z*v,d,g,pan,w,att),n=(a,z,d,g,w=0,att=.001,q=1)=>voice('bandpass',a*v,z*v,d,g,pan,w,att,false,q);
 switch(k){
 case 'hit':
  {
   const leg=type==='kick'||type==='airK',hard=b>1.15;
   // Short leather snap, body resonance, then a quieter reflection off the courtyard.
   n(leg?2450:4300,920,.072,.76,.0005,.001,.78);
   n(leg?970:1670,265,.174,1.32,.004,.002,.66);
   t(leg?240:326,74,.129,.44,.002,'triangle');
   t(leg?132:178,leg?43:49,.32*b,.93,.009);
   n(470,105,.31*b,1.7,.011,.003,.54);
   t(88,43,.48*b,.52,.027);
   for(let i=0;i<5;i++)n(rand(1000,4900),640,.061,.19,rand(.008,.046)*b);
   if(hard){
    t(114,36,.75,.6,.058);n(1070,109,.55,1.28,.049,.005,.57);
    n(2900,460,.42,.19,.078);
    voice('bandpass',600,165,.68,.48,-pan,.112,.016,false,.58);
    voice('lowpass',410,60,.53,.62,pan*.5,.032,.011);
    if(cfg.music){
     let now=ac.currentTime,g=musicBus.gain;g.cancelScheduledValues(now);
     g.setTargetAtTime(.14,now,.01);g.setTargetAtTime(.42,now+.11,.08)
    }
   }
  }
  break;
 case 'sprint':n(2460,330,.24,.35,0,.019);t(131,62,.21,.29);n(372,104,.29,.57);break;
 case 'whiff':n(480/b,2100/b,.18*b,.43,0,.058*b,.68);n(1380,140,.23*b,.37,.035*b,.023);break;
 case 'dash':n(650,145,.39,.9,.01,.04,.45);n(3000,330,.25,.41,0,.03);break;
 case 'block':n(1300,240,.19,1.05);t(180,85,.22,.56);t(804,697,.16,.17);t(2290,1980,.23,.08,.009);break;
 case 'parry':for(let a of [603,1280,2063,2980,3640])t(a,a*.98,1.04,130/a);n(7300,2300,.2,.72);t(181,49,.42,.65);break;
 case 'power':t(58,39,1,.97);n(210,2400,.64,.95,0,.28,2);t(140,520,.47,.22,0,'triangle',.2);t(1200,1150,.88,.13,.16);break;
 case 'step':n(550,160,.15,.31*b);n(5200,2000,.17,.08*b);t(110,55,.15,.15*b);break;
 case 'land':n(1500,130,.31,.76*b);t(127,43,.31,.46*b);if(b>1){n(436,96,.44,1.12,.026);t(76,34,.48,.5,.05)}n(5400,880,.4,.18*b,.01);break;
 case 'select':t(490,710,.095,.145,0,'triangle');n(2400,1300,.1,.09);break;
 case 'go':t(300,56,.34,.54);n(970,300,.33,.55);t(660,650,.44,.19);t(994,982,.55,.11,.035);break;
 case 'deny':t(162,83,.18,.23,0,'triangle');break;
 case 'gong':for(let a of [146,218,293,439,720,829,1331])t(a,a*.989,2.6,62/a);n(760,242,.7,.58);break;
 case 'ko':t(130,24,1.55,1.1);t(178,46,1.27,.46,0,'triangle');n(2200,100,.87,1.15);n(360,60,1.29,1.1,.09);break;
 }
}
function musicTick(){
 if(!ac||ac.state!=='running'||!cfg.music||!cfg.sound||document.hidden)return;
 let calm=stage==='menu'||stage==='guide'&&!paused||stage==='result';
 if(nextBeat<ac.currentTime)nextBeat=ac.currentTime+.015;
 while(nextBeat<ac.currentTime+.12){
  let dt=nextBeat-ac.currentTime,i=beat%32,root=[73.42,65.41,55,65.41][floor(beat/16)%4];
  const m=(ty,a,z,d,g,pan=0,del=0,att=.002)=>voice(ty,a,z,d,g,pan,dt+del,att,true);
  if(i%8===0){m('triangle',root,root,2.9,.16,-.16,0,.25);m('sine',root*2.003,root*2,2.6,.09,.4,0,.3)}
  if(i%8===0||(!calm&&[3,6,10,12,15,18,22,26,27,30,31].includes(i))){
   let accent=i%8===0,g=accent?.54:.25,p=accent?0:i%2?.32:-.32,z=accent?61:96;
   m('sine',z*2.7,z*.78,accent?.97:.45,g,p);m('triangle',z*3,z*1.3,.36,g*.4,p);m('bandpass',880,210,.34,g*.77,p)
  }
  if(!calm&&i%4===2){m('bandpass',6400,3800,.16,.105,.28);m('triangle',235,214,.11,.08,-.25)}
  let note=[293.66,0,0,440,0,0,392,0,0,293.66,0,0,261.63,0,0,0,220,0,0,0,261.63,0,293.66,0,0,0,0,196,0,0,0,0][i];
  if(note&&(calm||beat%64<32)){
   if(beat%64>=32)note*=1.5;
   for(let h=1;h<=4;h++)m('sine',note*h*1.014,note*h,1.56/h,.16/h,-.35);
   m('sine',note,note,1.04,.056,.4,.29);
  }
  nextBeat+=calm?.247:.152;beat++;
 }
}
function rumble(b){try{for(const pad of navigator.getGamepads?.()||[]){pad?.vibrationActuator?.playEffect('dual-rumble',{duration:78*b,strongMagnitude:lim(.64*b),weakMagnitude:lim(.8*b)})?.catch(()=>{})}}catch{}}
