// RIMEWING — every minute in cloud ices her wings: the stall rises, she sinks.
// Ice accretes on the leading edges in cloud; pneumatic boots crack it off but
// each cycle costs speed and boot air. Warm air below melts it slowly.
// Stay high and fast through the gates, or descend and shed the weight.
export const SORTIES = ['Aldermere Run','Ternwater','Ashcombe','Larkspur','Vessel Lake','Pinegate','Hollow Beck','Stonebridge','Miren Valley','Ostrel Ridge','Fenwick Hollow','Nethermere','Coppice Climb','Rookery Shelf','Sallowmere','High Pasture','Vinter Tarn','Last Light','Galloway Pass','Bracken Pass','Kestrel Shelf','Aldermere','Fenwick','Final Valley'];
export const FRONTS = ['WARM SECTOR','COLD FRONT','OCCLUDED','FREEZING RAIN','RIME BAND','CLEAR SLOT'];
export const AIRFRAMES = ['RW-1 PLOVER','RW-2 MERLIN','RW-3 KESTREL','RW-4 HARRIER','RW-5 OSPREY'];
export const WINDS = ['CALM 4 KT','VALLEY 11 KT','RIDGE 18 KT','SHEAR 24 KT'];
export const REFITS = Array.from({length:32},(_,i)=>'REFIT '+(i+1));
export const MEDALS = Array.from({length:64},(_,i)=>'MEDAL '+(i+1));
export const DEPTH = { sorties:SORTIES.length, fronts:FRONTS.length, airframes:AIRFRAMES.length,
  winds:WINDS.length, gates:72, refits:REFITS.length, medals:MEDALS.length,
  flights:SORTIES.length*FRONTS.length*AIRFRAMES.length*WINDS.length }; // 24x6x5x4=2880

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function physics(s){
  const iceKg = s.ice*9;                                  // kg of rime on the airframe
  const mass = 864 + s.fuel + s.load + iceKg;              // kg all-up
  const stall = Math.round(44 + (mass-1050)/42 + s.ice*1.15); // kt, ice ruins the airfoil
  const drag = Math.round(s.ice*6.5);                      // % extra drag
  const climb = Math.round(560 - s.ice*38 - (mass-1200)*0.5); // fpm at cruise power
  const range = Math.max(4, Math.round(s.fuel/(2.1+s.ice*0.16))); // km on remaining fuel
  return { iceKg, mass, stall, drag, climb, range };
}
export function createWorld(rand=Math.random){
  const state={ t:0, mode:'fly', screen:'fly', sel:7, airframeSel:2, sortie:7, stage:3, stages:3, front:4, wind:2, load:260,
    score:21260, combo:8, heading:268, speed:70, alt:618, vs:120, bank:-9, pitch:-2,
    ice:6.4, fuel:118, bootAir:82, throttle:0.68, gear:true, flaps:1, oat:-4,
    airframe:93, wingL:71, wingR:88, engine:93, tail:86, gearPct:100,
    gatesDone:8, gatesTotal:12, gateDist:240, clock:375, frontClock:375,
    decision:true, callTimer:12, message:'', messageT:0, boots:0, inCloud:true,
    x:0,y:0, landed:false, crashed:false };
  const keys={};
  function fireBoots(){
    if(state.bootAir<18){ state.message='BOOT AIR LOW — '+Math.round(state.bootAir)+'% · RECHARGING'; state.messageT=1.6; return 0; }
    const shed=Math.min(state.ice, 2.6+rand()*1.2);
    state.ice=Math.max(0,state.ice-shed); state.bootAir-=18; state.boots=1;
    state.speed=Math.max(46,state.speed-4);
    const p=physics(state);
    state.message='BOOTS FIRED — SHED '+Math.round(shed*9)+' KG · STALL '+p.stall+' KT';
    state.messageT=2.4; return shed;
  }
  function step(dt){
    state.t+=dt; if(state.mode!=='fly') return;
    if(keys.b){ fireBoots(); keys.b=false; }
    state.inCloud = state.alt>520 && state.front>=3;
    if(state.inCloud) state.ice=Math.min(14,state.ice+dt*0.055*(1+state.front*0.12));
    else if(state.alt<430) state.ice=Math.max(0,state.ice-dt*0.09); // warm air melts
    state.bootAir=Math.min(100,state.bootAir+dt*2.4);
    if(state.boots>0) state.boots=Math.max(0,state.boots-dt*1.4);
    const p=physics(state);
    const roll=(keys.a?-1:0)+(keys.d?1:0), pitchIn=(keys.w?-1:0)+(keys.s?1:0);
    const pull = state.wingL<85 ? -3.0 : 0;               // iced/damaged left wing pulls LEFT
    state.bank += ((roll*30+pull)-state.bank)*Math.min(1,dt*3);
    state.pitch += (pitchIn*10 - state.pitch)*Math.min(1,dt*3);
    state.x=clamp(state.x+Math.sin(state.bank*Math.PI/180)*dt*0.8,-1,1);
    state.y=clamp(state.y-state.pitch*dt*0.02,-1,1);
    state.heading=(state.heading+state.bank*dt*0.5+360)%360;
    state.speed=clamp(state.speed+(state.throttle*165-p.drag*1.1-state.speed)*dt*0.25-state.pitch*dt*1.6,42,168);
    state.vs=Math.round(p.climb*(state.throttle-0.42)*1.5 - state.pitch*68);
    state.alt=clamp(state.alt+state.vs*dt/60,0,3200);
    state.gateDist-=state.speed*dt*0.62;
    state.fuel=Math.max(0,state.fuel-dt*(0.5+state.ice*0.03));
    state.clock=Math.max(0,state.clock-dt); state.frontClock=state.clock;
    if(state.callTimer>0) state.callTimer-=dt;
    if(state.speed<p.stall+3){ state.message='STALL WARNING — '+p.stall+' KT · FIRE BOOTS [B] OR DIVE'; state.messageT=1.2; }
    if(state.gateDist<=0){
      state.gatesDone=Math.min(state.gatesTotal,state.gatesDone+1);
      const clean = state.ice<7;
      state.combo=Math.min(8,state.combo+(clean?1:0));
      const pts=240*state.combo+(clean?420:0);
      state.score+=pts;
      state.message='GATE '+state.gatesDone+' '+(clean?'CLEAN +'+pts.toLocaleString('en-US'):'ICED — NO BONUS +'+pts.toLocaleString('en-US'));
      state.messageT=2.6; state.gateDist=360+rand()*240;
      if(state.gatesDone>=state.gatesTotal){ state.mode='final'; state.message='FINAL — SHED ICE · RWY 27'; }
    }
    if(state.messageT>0) state.messageT-=dt;
    if(state.alt<=0){ const q=physics(state);
      state.landed = state.speed<q.stall+24 && state.ice<8; state.crashed=!state.landed; state.mode='done'; }
  }
  function decide(n){
    if(!state.decision) return; state.decision=false;
    if(n===1){ state.score+=2500; state.alt=Math.min(2400,state.alt+260);
      state.message='RACING THE FRONT HOME — +2,500 IF YOU BEAT IT · ICE STILL BUILDING'; }
    else { state.score+=800; state.alt=Math.max(300,state.alt-240); state.ice=Math.max(0,state.ice-1.8);
      state.message='DIVERTED LOW — WARM AIR SHEDS ICE · +800 · GRASS 450 M'; }
    state.messageT=2.8;
  }
  function navigate(k){
    if(k==='m') state.screen='board';
    else if(k==='h') state.screen='hangar';
    else if(k==='d') state.screen='debrief';
    else if(k==='enter') state.screen='fly';
    else if(k==='arrowdown'){ state.sel=Math.min(24,state.sel+1); state.sortie=state.sel; }
    else if(k==='arrowup'){ state.sel=Math.max(1,state.sel-1); state.sortie=state.sel; }
  }
  return { state, keys, step, decide, fireBoots, navigate };
}
export function simBot(runs=1000){
  let gates=0,gatesTotal=0,safe=0,score=0,steps=0,iced=0;
  for(let s=0;s<runs;s++){
    let seed=987654+s*7919; const rand=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff;};
    const w=createWorld(rand);
    w.state.gatesDone=0; w.state.gateDist=300; w.state.alt=900; w.state.ice=3;
    w.state.load=[120,210,260,340,430][s%5]; w.state.front=3+(s%3);
    let guard=0,finalSteps=0;
    while(w.state.mode==='fly'&&guard++<60*240){
      const p=physics(w.state);
      if(w.state.ice>5.5 && w.state.bootAir>=18) w.fireBoots();
      if(w.state.ice>=7) iced++; steps++;
      w.state.throttle = w.state.speed<p.stall+16?0.95:w.state.speed>122?0.55:0.78;
      w.keys.a=w.state.x>0.25; w.keys.d=w.state.x<-0.25;
      w.keys.w=w.state.alt<620; w.keys.s=w.state.alt>1500;
      if(w.state.decision&&w.state.callTimer<9) w.decide(w.state.ice<6?1:2);
      w.step(1/60);
      if(w.state.mode==='final'){ if(++finalSteps>1)break; w.state.mode='fly';
        w.state.alt=280; w.state.speed=74; w.state.pitch=4; w.state.gateDist=99999; w.fireBoots(); }
      if(w.state.alt<=40&&w.state.gatesDone>=w.state.gatesTotal) break;
    }
    gates+=w.state.gatesDone; gatesTotal+=w.state.gatesTotal;
    if(!w.state.crashed) safe++; score+=w.state.score;
  }
  return { gateRate:+(gates/gatesTotal).toFixed(3), safeRate:+(safe/runs).toFixed(3),
    icedFrac:+(iced/steps).toFixed(3), avgScore:Math.round(score/runs) };
}
