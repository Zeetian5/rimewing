// RIMEWING renderer — painterly dusk valley, dark edge panels, giant
// consequence numbers. Chase view, aircraft FULL in frame, gold ring centre.
import { physics, DEPTH, SORTIES, FRONTS, WINDS, AIRFRAMES } from './world.js';
const W=1280,H=800;
const PANEL='rgba(8,14,24,0.94)', GOLD='#f5a623', AMBER='#ffb03a', TEAL='#2ec4b6',
  RED='#ff4b3e', GREEN='#35d465', MUTE='#a8b8c4', WHITE='#fff', CREAM='#ffe6b0', ICE='#bfe8ff';
let seed=7;
function rnd(){seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff;}
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}
function poly(c,pts,fill){c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fillStyle=fill;c.fill();}
function grad(c,x0,y0,x1,y1,stops){const g=c.createLinearGradient(x0,y0,x1,y1);stops.forEach(s=>g.addColorStop(s[0],s[1]));return g;}
function txt(c,s,x,y,size=14,color=WHITE,weight=700,align='left'){c.fillStyle=color;c.font=`${weight} ${size}px Arial, sans-serif`;c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y);}
function bar(c,x,y,w,frac,color,h=8){rr(c,x,y,w,h,h/2);c.fillStyle='rgba(255,255,255,0.15)';c.fill();
  rr(c,x,y,Math.max(h,w*Math.min(1,Math.max(0,frac))),h,h/2);c.fillStyle=color;c.fill();}
const mmss=s=>Math.floor(s/60)+':'+String(Math.floor(Math.max(0,s)%60)).padStart(2,'0');
const num=n=>Math.round(n).toLocaleString('en-US');

export function createRenderer(canvas){
  const c=canvas.getContext('2d');
  function draw(s){ seed=4242; if(s.screen==='board')return board(s); if(s.screen==='hangar')return hangar(s); if(s.screen==='debrief')return debrief(s); sky(s); mountains(); terrain(s); ringRunway(s); shadow(s); aircraft(s); grain(); hud(s); }
  function panel(x,y,w,h){rr(c,x,y,w,h,7);c.fillStyle=PANEL;c.fill();c.strokeStyle='rgba(245,166,35,0.55)';c.lineWidth=1.3;c.stroke();}

  function sky(s){
    c.fillStyle=grad(c,0,0,0,380,[[0,'#2b2a5e'],[0.34,'#7a4468'],[0.62,'#c96a4e'],[0.85,'#eda35c'],[1,'#f7cd8a']]);
    c.fillRect(0,0,W,390);
    const sg=c.createRadialGradient(655,330,6,655,330,340);
    sg.addColorStop(0,'rgba(255,244,200,0.95)');sg.addColorStop(0.25,'rgba(255,180,90,0.5)');sg.addColorStop(1,'rgba(255,180,90,0)');
    c.fillStyle=sg;c.fillRect(300,40,720,350);
    c.beginPath();c.arc(655,332,30,0,7);c.fillStyle='#fff3c8';c.fill();
    // layered cloud bands, muted mauve/cream like the leaders
    for(let i=0;i<11;i++){const cy=86+i*22+rnd()*10,cx=((rnd()*1500+s.t*(4+i))%1550)-130,sc=1.1+rnd()*1.7;
      c.save();c.translate(cx,cy);c.scale(sc,sc*0.42);
      c.fillStyle=i%3?'rgba(238,205,190,0.82)':'rgba(150,105,135,0.75)';
      [[0,0,72],[58,8,52],[-62,10,48],[18,-14,44]].forEach(p=>{c.beginPath();c.ellipse(p[0],p[1],p[2],p[2]*0.5,0,0,7);c.fill();});
      c.fillStyle='rgba(120,70,95,0.35)';c.beginPath();c.ellipse(4,20,78,16,0,0,7);c.fill();c.restore();}
    // icing cloud deck the plane is threading
    c.fillStyle='rgba(210,220,235,0.20)';
    for(let i=0;i<16;i++){const x=rnd()*W,y=210+rnd()*90;c.beginPath();c.ellipse(x,y,90+rnd()*90,13+rnd()*10,0,0,7);c.fill();}
  }
  function ridge(base,amp,col,haze){
    const pts=[[-40,base]];let x=-40;
    while(x<W+60){x+=70+rnd()*130;pts.push([x,base-amp*(0.35+rnd()*0.85)]);x+=50+rnd()*90;pts.push([x,base-amp*rnd()*0.3]);}
    pts.push([W+40,base+90],[-40,base+90]);poly(c,pts,col);
    if(haze){c.fillStyle=haze;c.fillRect(0,base-amp, W,amp+90);}
    // facet shading + snow flecks on the ridge line
    c.strokeStyle='rgba(255,225,200,0.5)';c.lineWidth=2;c.beginPath();
    pts.slice(0,-2).forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.stroke();
    for(let i=0;i<130;i++){const fx=rnd()*W,fy=base-amp*rnd()*0.75;
      c.fillStyle=`rgba(255,240,220,${0.10+rnd()*0.3})`;c.fillRect(fx,fy,2.4,2.4);}
  }
  function mountains(){
    ridge(356,148,'#55497a','rgba(220,150,140,0.16)');
    ridge(372,104,'#66536e','rgba(230,160,130,0.12)');
    ridge(388,62,'#74604e',null);
  }
  function terrain(s){
    c.fillStyle=grad(c,0,352,0,H,[[0,'#8f9a4c'],[0.4,'#5f7f3a'],[1,'#33512a']]);c.fillRect(0,352,W,H-352);
    // perspective field patchwork, muted harvest tones
    const cols=['#9a9a58','#68854a','#b08e52','#4f7440','#8b9458','#718a52'];
    for(let row=0;row<6;row++){const y0=356+Math.pow(row/6,1.8)*330,y1=356+Math.pow((row+1)/6,1.8)*330;
      for(let i=-6;i<7;i++){const spread0=60+row*36,spread1=60+(row+1)*52;
        const x0=640+i*spread0,x1=640+(i+1)*spread0,x2=640+(i+1)*spread1,x3=640+i*spread1;
        poly(c,[[x0,y0],[x1,y0],[x2,y1],[x3,y1]],cols[Math.abs(i*3+row)%6]);}}
    // crop rows + texture speckle
    c.strokeStyle='rgba(60,80,35,0.35)';c.lineWidth=1.4;
    for(let i=0;i<46;i++){const x=640+(i-23)*54;c.beginPath();c.moveTo(640+(i-23)*9,358);c.lineTo(x,H);c.stroke();}
    for(let i=0;i<2600;i++){const x=rnd()*W,y=356+Math.pow(rnd(),1.5)*430;
      c.fillStyle=rnd()>0.5?'rgba(255,240,180,0.13)':'rgba(25,50,25,0.20)';c.fillRect(x,y,2.6,2.6);}
    // lake sweeping left, sunset reflection
    c.beginPath();c.moveTo(528,356);c.bezierCurveTo(440,430,512,516,398,612);c.bezierCurveTo(318,680,272,742,236,800);
    c.lineTo(412,800);c.bezierCurveTo(462,722,548,642,596,534);c.bezierCurveTo(630,456,600,400,574,356);c.closePath();
    c.fillStyle=grad(c,0,356,0,H,[[0,'#e8a869'],[0.3,'#4d9aa8'],[1,'#1d6e8c']]);c.fill();
    c.strokeStyle='rgba(255,238,200,0.75)';c.lineWidth=4;c.stroke();
    c.lineCap='round';
    for(let i=0;i<26;i++){const f=((i/26)+(s.t*0.025)%0.04)%1,y=366+f*420,x=552-f*218+Math.sin(f*11)*30,len=7+f*34;
      c.strokeStyle=`rgba(255,244,205,${0.35+f*0.5})`;c.lineWidth=2+f*2;
      c.beginPath();c.moveTo(x-len/2,y);c.lineTo(x+len/2,y);c.stroke();}
    // hedgerows + pine forest, dense
    for(let r=0;r<30;r++){const y=362+Math.pow(r/30,1.7)*400,sc=0.3+(y-350)/190;
      for(let i=0;i<36;i++){const x=rnd()*W;if(Math.abs(x-640)<64+(y-350)*0.24)continue;
        const lc=552-(y-366)*0.6; if(y>400&&Math.abs(x-lc)<54+(y-366)*0.2)continue;
        pine(x,y+rnd()*9,sc*(0.65+rnd()*0.8));}}
    village(); 
    // warm haze over the valley floor
    c.fillStyle=grad(c,0,330,0,560,[[0,'rgba(255,190,120,0.20)'],[1,'rgba(255,190,120,0)']]);
    c.fillRect(0,330,W,230);
  }
  function pine(x,y,sc){c.fillStyle='#4a3220';c.fillRect(x-1.5*sc,y-5*sc,3*sc,6*sc);
    poly(c,[[x-8.5*sc,y-3*sc],[x,y-24*sc],[x+8.5*sc,y-3*sc]],'#22482e');
    poly(c,[[x-6.5*sc,y-12*sc],[x,y-30*sc],[x+6.5*sc,y-12*sc]],'#2e5c38');
    c.fillStyle='rgba(255,220,190,0.5)';c.fillRect(x-1*sc,y-27*sc,2*sc,3*sc);}
  function village(){
    const walls=['#f2e4cc','#e8d3b4','#f7ecd8','#e2cba6'],roofs=['#9c4438','#7c4a34','#3f6e6a','#a8503c'];
    for(let i=0;i<30;i++){const f=rnd(),y=368+f*190,sc=0.4+f*1.15;
      const x=640+(i%2?1:-1)*(180+rnd()*290)*(0.5+f*0.8);
      if(x<258||x>1022)continue;
      c.fillStyle='rgba(30,40,30,0.35)';c.beginPath();c.ellipse(x+4*sc,y+2*sc,15*sc,4*sc,0,0,7);c.fill();
      c.fillStyle=walls[i%4];c.fillRect(x-12*sc,y-12*sc,24*sc,14*sc);
      poly(c,[[x-15*sc,y-12*sc],[x,y-23*sc],[x+15*sc,y-12*sc]],roofs[i%4]);
      c.fillStyle='#ffd98a';c.fillRect(x-3*sc,y-8*sc,6*sc,6*sc);}
    c.fillStyle='#f2e4cc';c.fillRect(892,428,24,54);
    poly(c,[[888,430],[904,394],[920,430]],'#3f6e6a');
    c.fillStyle=GOLD;c.beginPath();c.arc(904,444,6.5,0,7);c.fill();
    // smoke columns
    c.fillStyle='rgba(240,230,225,0.4)';
    for(let i=0;i<7;i++){const x=330+i*96+rnd()*30;c.beginPath();c.ellipse(x,452-i*7,7+i*2,16+i*3,0.2,0,7);c.fill();}
  }
  function ringRunway(s){
    poly(c,[[620,360],[660,360],[772,692],[508,692]],'#2e3a42');
    poly(c,[[628,360],[652,360],[744,692],[536,692]],'#3c4a52');
    c.fillStyle='rgba(255,255,255,0.9)';
    for(let i=0;i<9;i++){const f=i/9,y=370+Math.pow(f,1.6)*306,w=3+f*12,h=5+f*27;c.fillRect(640-w/2,y,w,h);}
    for(let i=-2;i<=2;i++)if(i)c.fillRect(640+i*12-3,364,6,18);
    for(let i=0;i<8;i++){const f=i/7,y=364+Math.pow(f,1.7)*316,dx=24+f*116;
      [-1,1].forEach(sd=>{c.beginPath();c.arc(640+sd*dx,y,2.4+f*3.6,0,7);
        c.fillStyle=(Math.floor(s.t*3)+i)%2?'#ffd166':'#fff3c4';c.fill();});}
    const cx=640,cy=330,R=102+Math.sin(s.t*2.4)*3;
    c.save();c.shadowColor='rgba(255,170,0,0.9)';c.shadowBlur=34;
    c.beginPath();c.arc(cx,cy,R,0,7);c.strokeStyle=GOLD;c.lineWidth=15;c.stroke();c.restore();
    c.beginPath();c.arc(cx,cy,R,0,7);c.strokeStyle='#ffe08a';c.lineWidth=5;c.stroke();
    c.beginPath();c.arc(cx,cy,R-14,0,7);c.strokeStyle='rgba(255,255,255,0.5)';c.lineWidth=2.4;c.stroke();
    for(let i=0;i<24;i++){const a=i/24*Math.PI*2+s.t*1.8;
      c.beginPath();c.arc(cx+Math.cos(a)*R,cy+Math.sin(a)*R,4.4,0,7);
      c.fillStyle=i%3?'#fff3c4':ICE;c.fill();c.strokeStyle='rgba(90,60,0,0.6)';c.lineWidth=1;c.stroke();}
    rr(c,cx-128,cy-R-42,256,28,14);c.fillStyle=PANEL;c.fill();c.strokeStyle=GOLD;c.lineWidth=1.8;c.stroke();
    txt(c,`GATE ${s.gatesDone}/${s.gatesTotal} · ${Math.max(0,Math.round(s.gateDist))} M · ${s.ice<7?'CLEAN BONUS':'ICED'}`,cx,cy-R-27,13.5,WHITE,900,'center');
    rr(c,cx-72,cy-31,144,62,10);c.fillStyle=PANEL;c.fill();c.strokeStyle='rgba(245,166,35,0.7)';c.lineWidth=1.6;c.stroke();
    txt(c,'+420',cx,cy-13,27,WHITE,900,'center');
    txt(c,'ICE < 7 MM · CENTRE',cx,cy+6,10.5,CREAM,800,'center');
    rr(c,cx-62,cy+15,124,17,7);c.fillStyle=s.ice<7?'rgba(16,92,58,0.95)':'rgba(140,50,30,0.95)';c.fill();
    txt(c,s.ice<7?'CENTRE · DRIFT 5 M':'ICE '+s.ice.toFixed(1)+' MM — BOOTS [B]',cx,cy+24,10.5,WHITE,900,'center');
  }
  function shadow(s){const cx=648+s.x*52;c.save();c.translate(cx+30,646);c.rotate(-s.bank*0.004);
    c.fillStyle='rgba(12,36,24,0.34)';c.beginPath();c.ellipse(0,0,215,22,0,0,7);c.fill();
    c.beginPath();c.ellipse(0,-4,42,30,0,0,7);c.fill();c.restore();}
  function grain(){
    for(let i=0;i<900;i++){c.fillStyle=rnd()>0.5?'rgba(255,240,220,0.05)':'rgba(10,10,30,0.06)';
      c.fillRect(rnd()*W,rnd()*700,2,2);}
    const v=c.createRadialGradient(640,390,320,640,390,780);
    v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(8,6,24,0.42)');
    c.fillStyle=v;c.fillRect(0,0,W,H);
  }

  function aircraft(s){
    const cx=648+s.x*52,cy=536+s.y*18+Math.sin(s.t*2.2)*4;
    c.save();c.translate(cx,cy);c.rotate(s.bank*Math.PI/180*0.5);const ps=0.74*(s.planeScale||1);c.scale(ps,ps);
    // prop disc ahead of nose
    c.save();c.translate(0,-104);
    c.beginPath();c.ellipse(0,0,80,86,0,0,7);c.fillStyle='rgba(24,36,52,0.14)';c.fill();
    c.strokeStyle='rgba(24,36,52,0.38)';c.lineWidth=3;c.stroke();c.rotate(s.t*28);
    for(let i=0;i<3;i++){c.save();c.rotate(i*Math.PI*2/3);
      poly(c,[[-6,-13],[6,-13],[4,-82],[-4,-82]],'rgba(16,30,44,0.8)');
      poly(c,[[-4.4,-82],[4.4,-82],[4,-67],[-4,-67]],AMBER);c.restore();}
    c.restore();
    const iceF=Math.min(1,s.ice/12);
    [-1,1].forEach(sd=>{
      // wing underside (thickness) then top surface, cream with red tips
      poly(c,[[sd*32,30],[sd*252,-10],[sd*252,2],[sd*32,44]],'#7c6a58');
      poly(c,[[sd*28,-12],[sd*246,-40],[sd*256,-22],[sd*34,30]],
        grad(c,0,-40,0,44,[[0,'#fdf6e8'],[0.55,'#f0e2c8'],[1,'#cbb astonishing']].map(x=>[x[0],x[1].startsWith('#cbb')?'#cbb894':x[1]])));
      poly(c,[[sd*198,-35],[sd*246,-40],[sd*256,-22],[sd*208,-8]],'#b23a30');
      // de-ice boot strip on leading edge + ice crust when iced
      c.strokeStyle='#2c3438';c.lineWidth=7;c.lineCap='round';
      c.beginPath();c.moveTo(sd*34,-11);c.lineTo(sd*244,-39);c.stroke();
      if(iceF>0.08){c.strokeStyle=`rgba(210,238,255,${0.35+iceF*0.6})`;c.lineWidth=3+iceF*5;
        c.beginPath();c.moveTo(sd*40,-13);c.lineTo(sd*240,-41);c.stroke();
        for(let i=0;i<26;i++){const f=rnd();c.fillStyle=`rgba(225,245,255,${0.5*iceF+0.2})`;
          c.fillRect(sd*(44+f*196),-14-f*26+rnd()*7,3.4,2.6);}}
      if(s.boots>0){c.strokeStyle=`rgba(255,220,150,${s.boots})`;c.lineWidth=3;
        c.beginPath();c.moveTo(sd*40,-18);c.lineTo(sd*240,-46);c.stroke();
        for(let i=0;i<12;i++){const f=rnd();c.fillStyle='rgba(230,248,255,0.9)';
          c.beginPath();c.arc(sd*(60+f*180),-30-f*20-rnd()*22,2.6,0,7);c.fill();}}
      c.strokeStyle='rgba(96,80,60,0.55)';c.lineWidth=1.6;
      c.beginPath();c.moveTo(sd*58,14);c.lineTo(sd*242,-26);c.stroke();
      [0.35,0.55,0.75].forEach(f=>{c.beginPath();c.moveTo(sd*(36+f*196),-8-f*28);c.lineTo(sd*(40+f*200),24-f*40);c.stroke();});
      poly(c,[[sd*246,-40],[sd*260,-58],[sd*256,-20]],'#b23a30');
      c.beginPath();c.arc(sd*254,-36,5,0,7);c.fillStyle=sd<0?'#ff3b30':GREEN;c.fill();
      txt(c,'RW-3',sd*162,-14,16,'#7c4a34',900,'center');
      // gear leg + spat
      c.strokeStyle='#33302c';c.lineWidth=7;c.lineCap='round';
      c.beginPath();c.moveTo(sd*88,32);c.lineTo(sd*100,76);c.stroke();
      c.save();c.translate(sd*102,86);
      c.beginPath();c.ellipse(0,0,14,23,0,0,7);c.fillStyle='#b23a30';c.fill();
      c.beginPath();c.ellipse(-3,-6,5.5,11,0,0,7);c.fillStyle='rgba(255,255,255,0.45)';c.fill();
      c.beginPath();c.ellipse(0,19,10.5,7.5,0,0,7);c.fillStyle='#181c20';c.fill();c.restore();
    });
    // tailplane
    [-1,1].forEach(sd=>{
      poly(c,[[sd*13,64],[sd*100,46],[sd*104,58],[sd*15,78]],'#f0e2c8');
      poly(c,[[sd*78,49],[sd*100,46],[sd*104,58],[sd*82,62]],'#b23a30');});
    // fuselage, cylindrical shading, cream/red cheatline
    const fg=grad(c,-50,0,50,0,[[0,'#a89478'],[0.22,'#f4e8d0'],[0.48,'#fdf8ec'],[0.72,'#e2d2b2'],[1,'#8a7a5e']]);
    c.beginPath();c.moveTo(0,-122);
    c.bezierCurveTo(38,-116,52,-68,48,-8);c.bezierCurveTo(45,40,32,80,15,98);
    c.lineTo(-15,98);c.bezierCurveTo(-32,80,-45,40,-48,-8);c.bezierCurveTo(-52,-68,-38,-116,0,-122);
    c.closePath();c.fillStyle=fg;c.fill();c.strokeStyle='rgba(90,70,50,0.6)';c.lineWidth=2;c.stroke();
    c.save();c.clip();
    c.fillStyle='#b23a30';c.fillRect(-52,20,104,14);
    c.fillStyle=AMBER;c.fillRect(-52,34,104,4.5);
    c.fillStyle='rgba(255,255,255,0.5)';c.fillRect(-28,-122,16,226);
    c.fillStyle='rgba(70,50,35,0.28)';c.fillRect(32,-122,20,226);
    c.strokeStyle='rgba(96,80,60,0.5)';c.lineWidth=1.6;
    [-74,-36,54].forEach(y=>{c.beginPath();c.ellipse(0,y,48-Math.abs(y)*0.14,9,0,0.15,Math.PI-0.15);c.stroke();});
    // ice streaks on spine when iced
    if(iceF>0.1)for(let i=0;i<22;i++){c.fillStyle=`rgba(220,242,255,${0.25+iceF*0.5})`;
      c.fillRect(-20+rnd()*40,-110+rnd()*190,3,7);}
    c.restore();
    // exhausts
    [-1,1].forEach(sd=>{c.fillStyle='#3d3226';rr(c,sd*42-5,-54,11,26,5);c.fill();
      c.fillStyle='rgba(255,255,255,0.32)';
      c.beginPath();c.ellipse(sd*56,-20+Math.sin(s.t*9+sd)*3,7,12,0,0,7);c.fill();});
    // canopy glass
    const cg=grad(c,-30,-108,30,-32,[[0,'#cfeaf7'],[0.45,'#3d94c4'],[1,'#14486e']]);
    c.beginPath();c.ellipse(0,-68,30,42,0,0,7);c.fillStyle=cg;c.fill();
    c.strokeStyle='#6e4a34';c.lineWidth=3;c.stroke();
    c.beginPath();c.ellipse(-11,-86,10,20,-0.4,0,7);c.fillStyle='rgba(255,255,255,0.75)';c.fill();
    c.strokeStyle='rgba(60,40,28,0.85)';c.lineWidth=2.4;c.beginPath();c.moveTo(0,-110);c.lineTo(0,-28);c.stroke();
    c.beginPath();c.ellipse(0,-116,12,16,0,0,7);c.fillStyle='#b23a30';c.fill();
    c.beginPath();c.ellipse(-4,-122,4.5,7,0,0,7);c.fillStyle='rgba(255,255,255,0.7)';c.fill();
    // fin with registration
    poly(c,[[3,98],[7,14],[26,4],[22,98]],'#8c2f28');
    poly(c,[[-7,98],[-2,8],[12,0],[9,98]],'#b23a30');
    c.strokeStyle=AMBER;c.lineWidth=2.4;c.beginPath();c.moveTo(-2,8);c.lineTo(12,0);c.stroke();
    txt(c,'3',4,46,25,WHITE,900,'center');txt(c,'RW',4,74,12,CREAM,900,'center');
    c.strokeStyle='#33302c';c.lineWidth=2.4;c.beginPath();c.moveTo(0,-26);c.lineTo(0,-46);c.stroke();
    c.beginPath();c.arc(0,-49,4,0,7);c.fillStyle=Math.floor(s.t*2)%2?'#ff3b30':'#ffb3ad';c.fill();
    c.restore();
  }

  function hud(s){const p=physics(s);topBar(s,p);leftCol(s,p);centerCol(s,p);rightCol(s,p);bottomRow(s,p);}
  function topBar(s,p){
    c.fillStyle='#05090f';c.fillRect(0,0,W,66);
    txt(c,'RIMEWING',16,20,25,WHITE,900);
    txt(c,'every minute in cloud ices her wings',17,46,12,AMBER,800);
    txt(c,SORTIES[s.sortie-1].toUpperCase()+' · STAGE '+s.stage+'/3',430,20,12,WHITE,800,'center');
    txt(c,FRONTS[s.front]+' · OAT '+s.oat+'°C',430,45,11.5,ICE,800,'center');
    txt(c,'FRONT OVER FIELD IN',640,13,10,MUTE,800,'center');
    txt(c,mmss(s.clock),640,42,38,RED,900,'center');
    txt(c,'SCORE '+num(s.score),800,20,15,WHITE,900,'center');
    txt(c,'GATES '+s.gatesDone+'/'+s.gatesTotal+' · CHAIN ×'+s.combo,800,45,11.5,GREEN,800,'center');
    txt(c,'ICE '+s.ice.toFixed(1)+' MM · STALL '+p.stall+' KT',1264,20,14,ICE,900,'right');
    txt(c,num(DEPTH.flights)+' FLIGHTS · '+DEPTH.gates+' GATES · '+DEPTH.medals+' MEDALS',1264,45,11.5,CREAM,800,'right');
  }
  function leftCol(s,p){
    // checklist — one panel, no repeated clock/points footer
    panel(16,80,238,158);
    txt(c,'GOALS · SORTIE '+s.sortie+'/24',28,97,11,AMBER,900);
    txt(c,SORTIES[s.sortie-1].toUpperCase(),28,117,16,WHITE,900);
    const goals=[[true,'Thread gates '+s.gatesDone+'/12','+1,200'],[true,'Shed ice before Gate 6','+650 ✓'],
      [s.ice<7,'Stay under 7 mm ice','+400'],[true,'Beat the front home','+900'],
      [false,'Hold chain ×8','+800'],[false,'Land RWY 27, ice < 8 mm','+1,500']];
    goals.forEach((g,i)=>{const y=140+i*16;
      rr(c,28,y-6,13,13,3);c.fillStyle=g[0]?'#1e9e57':'transparent';c.fill();c.strokeStyle=MUTE;c.lineWidth=1.2;c.stroke();
      if(g[0])txt(c,'✓',34.5,y,10.5,WHITE,900,'center');
      txt(c,g[1],49,y,11.5,g[0]?MUTE:WHITE,g[0]?600:800);
      txt(c,g[2],242,y,10.5,GREEN,800,'right');});
    // decision
    panel(16,250,238,172);
    txt(c,'DECISION',28,268,14,RED,900);
    rr(c,200,258,42,20,9);c.fillStyle=s.decision?RED:'#1e6e46';c.fill();
    txt(c,s.decision?Math.max(0,Math.ceil(s.callTimer))+'s':'DONE',221,269,12,WHITE,900,'center');
    txt(c,s.decision?'THE FRONT':'ROUTE SET',28,291,19,WHITE,900);
    rr(c,28,306,214,50,8);c.fillStyle=s.decision?'#7c3a10':'rgba(30,110,70,0.55)';c.fill();c.strokeStyle=GOLD;c.lineWidth=1.8;c.stroke();
    txt(c,'1  RACE IT HOME',38,322,14.5,WHITE,900);
    txt(c,'307 s ahead of the front · +2,500',38,342,11,CREAM,700);
    rr(c,28,364,214,50,8);c.fillStyle='rgba(16,66,88,0.95)';c.fill();c.strokeStyle=TEAL;c.lineWidth=1.6;c.stroke();
    txt(c,'2  DIVERT LOW',38,380,14.5,WHITE,900);
    txt(c,'warm air sheds ice · +800',38,400,11,'#bfe3ea',700);
    // radio — compact single panel
    panel(16,434,238,76);
    c.beginPath();c.arc(44,458,16,0,7);c.fillStyle='#7c4a34';c.fill();c.strokeStyle=GOLD;c.lineWidth=2;c.stroke();
    txt(c,'JH',44,459,11,WHITE,900,'center');
    txt(c,'JUNE HARROW · TOWER',68,452,12,WHITE,900);
    txt(c,'CH 12 · 2.4 NM',68,470,10.5,MUTE,700);
    c.beginPath();c.arc(240,452,5,0,7);c.fillStyle=GREEN;c.fill();
    txt(c,s.ice>7?'"Ice is winning. Boots or descend."':
          s.boots>0?'"Clean wing. She climbs again."':
          '"Front is closing. Commit or divert."',28,493,11.5,WHITE,700);
    // speed — giant, stall clear of any tape
    panel(16,522,238,104);
    txt(c,'SPEED',28,540,11,MUTE,900);
    txt(c,'STALL '+p.stall+' KT',242,540,11.5,RED,900,'right');
    txt(c,String(Math.round(s.speed)),26,574,46,WHITE,900);
    txt(c,'KT',106,582,14,CREAM,900);
    txt(c,'THR '+Math.round(s.throttle*100)+'% · '+(s.inCloud?'ICING':'CLEAR'),242,582,11.5,s.inCloud?ICE:GREEN,800,'right');
    bar(c,28,602,214,s.speed/170,GREEN,8);
  }
  function tape(x,val,lo,hi,unit,label,stallMark){
    panel(x,246,50,202);
    txt(c,label,x+25,258,9.5,MUTE,900,'center');
    for(let i=0;i<=5;i++){const v=lo+(hi-lo)*i/5,y=424-i*31;
      c.strokeStyle='#4a7186';c.lineWidth=2;c.beginPath();c.moveTo(x+5,y);c.lineTo(x+13,y);c.stroke();
      txt(c,String(Math.round(v)),x+32,y,10,MUTE,700,'center');}
    if(stallMark){const f=(stallMark-lo)/(hi-lo),y=424-f*155;
      c.fillStyle='rgba(255,75,62,0.85)';c.fillRect(x+3,y,44,424-y);
      txt(c,'STALL',x+25,436,9,WHITE,900,'center');}
    const f=Math.min(1,Math.max(0,(val-lo)/(hi-lo))),y=424-f*155;
    rr(c,x-3,y-17,56,34,6);c.fillStyle='#0a1420';c.fill();c.strokeStyle=GOLD;c.lineWidth=1.8;c.stroke();
    txt(c,String(Math.round(val)),x+25,y-4,17,WHITE,900,'center');
    txt(c,unit,x+25,y+10,9,GOLD,900,'center');
  }
  function centerCol(s,p){
    // heading — one clean pill, no cramped side numbers
    panel(566,80,148,38);
    txt(c,'HDG '+String(Math.round(s.heading)).padStart(3,'0')+'°',640,99,17,WHITE,900,'center');
    if(s.messageT>0&&s.message){panel(470,128,340,34);
      txt(c,s.message,640,145,14,GREEN,900,'center');}
  }
  function rightCol(s,p){
    // ice / weight / airframe — one panel
    panel(1026,80,238,252);
    txt(c,'ICE · WEIGHT',1038,97,13,WHITE,900);
    txt(c,'RW-3 KESTREL',1252,97,11,TEAL,900,'right');
    const sx=1100,sy=112;
    poly(c,[[sx-52,sy+34],[sx+58,sy+26],[sx+74,sy+32],[sx+58,sy+40],[sx-40,sy+42]],'#f0e2c8');
    poly(c,[[sx-52,sy+34],[sx-64,sy+12],[sx-52,sy+10],[sx-42,sy+32]],'#b23a30');
    poly(c,[[sx+6,sy+28],[sx+22,sy+2],[sx+34,sy+2],[sx+30,sy+28]],'#3d94c4');
    c.strokeStyle=ICE;c.lineWidth=2+Math.min(5,s.ice*0.5);c.lineCap='round';
    c.beginPath();c.moveTo(sx+16,sy+8);c.lineTo(sx+58,sy+27);c.stroke();
    txt(c,'ICE '+s.ice.toFixed(1)+' MM',sx+84,sy+18,12,ICE,900);
    txt(c,'+'+Math.round(p.iceKg)+' KG',sx+84,sy+36,11,MUTE,800);
    txt(c,'MASS',1038,176,11,MUTE,900);txt(c,'STALL',1145,176,11,MUTE,900,'center');txt(c,'CLIMB',1252,176,11,MUTE,900,'right');
    txt(c,num(p.mass),1038,200,30,WHITE,900);
    txt(c,String(p.stall),1145,200,30,p.stall>56?RED:WHITE,900,'center');
    txt(c,(p.climb>0?'+':'')+p.climb,1252,200,25,p.climb>0?GREEN:RED,900,'right');
    txt(c,'KG ALL-UP',1038,220,10,MUTE,700);txt(c,'KT · +'+Math.round(s.ice*1.15)+' ICE',1145,220,10,RED,700,'center');txt(c,'FPM',1252,220,10,MUTE,700,'right');
    txt(c,'FUEL '+num(s.fuel)+' KG',1038,242,12,WHITE,900);
    txt(c,p.range+' KM · DRAG +'+p.drag+'%',1252,242,11,CREAM,800,'right');
    bar(c,1038,254,214,s.fuel/160,s.fuel<60?RED:TEAL,8);
    const gx=1038,gw=214,gy=274;
    rr(c,gx,gy,gw,11,6);c.fillStyle='rgba(255,255,255,0.15)';c.fill();
    rr(c,gx,gy,gw*Math.min(1,s.ice/14),11,6);c.fillStyle=s.ice<7?ICE:RED;c.fill();
    const bx=gx+gw*0.5;c.strokeStyle=GREEN;c.lineWidth=2.4;c.beginPath();c.moveTo(bx,gy-3);c.lineTo(bx,gy+14);c.stroke();
    txt(c,'0',gx,gy+24,10,GREEN,800);txt(c,'7 BONUS LIMIT',bx,gy+24,10,GREEN,800,'center');txt(c,'14',gx+gw,gy+24,10,RED,800,'right');
    txt(c,'AIRFRAME '+s.airframe+'% · L WING '+s.wingL+'% PULLS LEFT',1038,318,10.5,'#ff8a3d',900);
    // minimap
    panel(1026,344,238,142);
    c.save();rr(c,1032,350,226,104,7);c.clip();
    c.fillStyle='#a8c69a';c.fillRect(1032,350,226,104);
    c.strokeStyle='#4d9aa8';c.lineWidth=16;c.lineCap='round';
    c.beginPath();c.moveTo(1040,454);c.bezierCurveTo(1104,426,1134,402,1204,356);c.stroke();
    c.fillStyle='rgba(90,110,80,0.55)';
    for(let i=0;i<40;i++){c.beginPath();c.arc(1038+rnd()*214,356+rnd()*92,3+rnd()*7,0,7);c.fill();}
    c.strokeStyle=GOLD;c.lineWidth=3;c.setLineDash([7,6]);
    c.beginPath();c.moveTo(1058,446);c.quadraticCurveTo(1134,412,1218,380);c.stroke();c.setLineDash([]);
    [[1086,430,'8'],[1132,410,'9'],[1178,392,'10']].forEach(q=>{
      c.beginPath();c.arc(q[0],q[1],10,0,7);c.fillStyle='#060d18';c.fill();c.strokeStyle=GOLD;c.lineWidth=2;c.stroke();
      txt(c,q[2],q[0],q[1],11,WHITE,900,'center');});
    poly(c,[[1048,438],[1062,444],[1046,450]],WHITE);
    txt(c,'★ RWY 27',1192,442,11,'#7c3a10',900);
    c.restore();
    txt(c,'FIELD CHART · 2 KM',1038,470,10.5,MUTE,800);
    txt(c,'N ▲',1252,470,10.5,WHITE,900,'right');
    // altitude + runway + boots — one panel
    panel(1026,498,238,128);
    txt(c,'ALTITUDE',1038,516,11,MUTE,900);
    txt(c,'RWY 27 · 1.1 NM · XW 6L',1252,516,11,CREAM,800,'right');
    txt(c,num(s.alt),1036,550,44,WHITE,900);
    txt(c,'FT',1134,558,14,CREAM,900);
    txt(c,'V/S '+(s.vs>0?'+':'')+s.vs,1252,558,11.5,CREAM,800,'right');
    txt(c,'BOOTS [B] · AIR '+Math.round(s.bootAir)+'%',1038,586,11.5,AMBER,900);
    txt(c,s.bootAir>=18?'READY −30 KG':'RECHARGING',1252,586,11,s.bootAir>=18?GREEN:RED,800,'right');
    bar(c,1038,600,214,s.bootAir/100,s.bootAir<18?RED:GREEN,8);
  }
  const ORANGE2='#ff8a3d';
  function gauge(cx,cy,label,frac,val,r){
    c.beginPath();c.arc(cx,cy,r,0,7);c.fillStyle='#e8e0cc';c.fill();c.strokeStyle='#8a6a3a';c.lineWidth=2.4;c.stroke();
    for(let i=0;i<=10;i++){const a=Math.PI*0.75+i/10*Math.PI*1.5;
      c.strokeStyle=i>8?RED:'#4a4234';c.lineWidth=1.7;c.beginPath();
      c.moveTo(cx+Math.cos(a)*(r-6),cy+Math.sin(a)*(r-6));c.lineTo(cx+Math.cos(a)*(r-2),cy+Math.sin(a)*(r-2));c.stroke();}
    const a=Math.PI*0.75+Math.min(1,Math.max(0,frac))*Math.PI*1.5;
    c.strokeStyle='#1c222c';c.lineWidth=2.6;c.lineCap='round';c.beginPath();c.moveTo(cx,cy);c.lineTo(cx+Math.cos(a)*(r-8),cy+Math.sin(a)*(r-8));c.stroke();
    c.beginPath();c.arc(cx,cy,3.4,0,7);c.fillStyle='#1c222c';c.fill();
    txt(c,val,cx,cy+r*0.52,9,'#4a4234',900,'center');
    txt(c,label,cx,cy+r+11,8,MUTE,800,'center');
  }
  function bottomRow(s,p){
    c.fillStyle='#070b12';c.fillRect(0,698,W,102);
    c.strokeStyle='rgba(245,166,35,0.6)';c.lineWidth=1.4;c.beginPath();c.moveTo(0,698);c.lineTo(W,698);c.stroke();
    txt(c,'RW-3 KESTREL',16,720,17,WHITE,900);
    txt(c,'WIND '+WINDS[s.wind],16,742,11,MUTE,800);
    txt(c,'DAY 1 · CHASE',16,762,11,MUTE,800);
    const gauges=[['AIRSPEED',s.speed/170,Math.round(s.speed)],['ATTITUDE',0.5,''],
      ['ALTIMETER',s.alt/3000,num(s.alt)],['HEADING',s.heading/360,Math.round(s.heading)+'°'],
      ['RPM',0.78,'2372'],['FUEL',s.fuel/160,num(s.fuel)],['BOOT AIR',s.bootAir/100,Math.round(s.bootAir)+'%']];
    gauges.forEach((g,i)=>gauge(238+i*104,738,g[0],g[1],g[2],27));
    panel(1052,710,212,66);
    txt(c,'THROTTLE',1108,722,10,MUTE,900,'center');txt(c,'FLAPS',1204,722,10,MUTE,900,'center');
    c.strokeStyle='#4a7186';c.lineWidth=4;c.beginPath();c.moveTo(1108,734);c.lineTo(1108,762);c.stroke();
    const ty=762-s.throttle*28;
    rr(c,1094,ty-6,28,13,6);c.fillStyle=RED;c.fill();
    txt(c,Math.round(s.throttle*100)+'%',1148,748,12,WHITE,900,'center');
    c.strokeStyle='#4a7186';c.beginPath();c.moveTo(1204,734);c.lineTo(1204,762);c.stroke();
    rr(c,1190,734+s.flaps*8,28,12,6);c.fillStyle=TEAL;c.fill();
    txt(c,['UP','10°','20°'][s.flaps]||'UP',1242,748,12,WHITE,900,'center');
    txt(c,'[W/S] PITCH · [A/D] ROLL · [B] BOOTS · [SHIFT/CTRL] THROTTLE · [G] FLAPS · [1/2] DECIDE · MOUSE STEER · [P] PAUSE',640,790,11.5,MUTE,800,'center');
  }

  const INK='#18222e',PAPER='#f3e9d2',PAPER2='#e9dcc0',LINE='rgba(90,70,40,0.28)',DLINE='rgba(255,255,255,0.12)';
  function card(x,y,w,h,fill=PAPER){rr(c,x,y,w,h,10);c.fillStyle=fill;c.fill();c.strokeStyle=fill===PAPER?'rgba(90,70,40,0.5)':'rgba(245,166,35,0.45)';c.lineWidth=1.4;c.stroke();}
  function headBar(title,sub,right){c.fillStyle='#0a1220';c.fillRect(0,0,W,76);
    txt(c,title,28,30,32,WHITE,900);txt(c,sub,29,59,13,AMBER,800);
    txt(c,right,1252,30,24,GOLD,900,'right');txt(c,'2,880 FLIGHTS · 72 GATES · 64 MEDALS',1252,59,12,MUTE,800,'right');}
  function sep(x,y,w,dark){c.strokeStyle=dark?DLINE:LINE;c.lineWidth=1;c.beginPath();c.moveTo(x,y);c.lineTo(x+w,y);c.stroke();}
  function labelPill(s,x,y,align='center'){c.font='900 11px Arial';const w=c.measureText(s).width+18;
    const px=align==='center'?x-w/2:align==='right'?x-w:x;rr(c,px,y-11,w,22,11);
    c.fillStyle='rgba(243,233,210,0.92)';c.fill();c.strokeStyle='rgba(90,70,40,0.45)';c.stroke();
    txt(c,s,px+w/2,y,11,INK,900,'center');}
  function board(s){
    c.fillStyle=grad(c,0,0,0,H,[[0,'#31435e'],[0.55,'#6e5462'],[1,'#2c3a2e']]);c.fillRect(0,0,W,H);
    headBar('THE SORTIE BOARD','24 sorties · 6 fronts · pick the ice you can carry','36 / 64 MEDALS');
    // --- map card (24..524) ---
    card(24,92,500,470);
    txt(c,'VALLEY CHART',44,118,16,INK,900);
    txt(c,'FRONTS MOVING EAST →',504,118,11,'#7c4a34',900,'right');
    c.save();rr(c,44,134,460,352,10);c.clip();
    c.fillStyle='#b7c99e';c.fillRect(44,134,460,352);
    // field blocks, aligned grid rotated slightly via polygons
    const fc=['#a9bf8d','#c2cf9f','#9db583','#cbb98d','#a3b98a'];
    for(let r=0;r<6;r++)for(let i=0;i<6;i++){c.fillStyle=fc[(r+i)%5];
      c.fillRect(44+i*78+(r%2)*18-18,134+r*60,74,56);}
    // river
    c.strokeStyle='#5ea8c4';c.lineWidth=17;c.lineCap='round';c.beginPath();
    c.moveTo(64,486);c.bezierCurveTo(170,424,238,366,352,306);c.bezierCurveTo(426,268,468,222,502,148);c.stroke();
    c.strokeStyle='rgba(255,255,255,0.55)';c.lineWidth=3;c.beginPath();
    c.moveTo(64,486);c.bezierCurveTo(170,424,238,366,352,306);c.bezierCurveTo(426,268,468,222,502,148);c.stroke();
    // icing band
    c.fillStyle='rgba(190,225,250,0.5)';c.beginPath();c.ellipse(336,246,196,66,-0.48,0,7);c.fill();
    c.strokeStyle='#2e7aa8';c.lineWidth=2.5;c.setLineDash([9,7]);c.beginPath();c.ellipse(336,246,196,66,-0.48,0,7);c.stroke();c.setLineDash([]);
    // route
    const nodes=[[104,440,'7'],[198,384,'8'],[288,332,'9'],[390,282,'10'],[466,196,'★']];
    c.strokeStyle='#b23a30';c.lineWidth=4;c.setLineDash([9,7]);c.beginPath();
    nodes.forEach((n,i)=>i?c.lineTo(n[0],n[1]):c.moveTo(n[0],n[1]));c.stroke();c.setLineDash([]);
    nodes.forEach((n,i)=>{c.beginPath();c.arc(n[0],n[1],16,0,7);c.fillStyle=i===1?RED:'#0a1220';c.fill();
      c.strokeStyle=GOLD;c.lineWidth=3;c.stroke();txt(c,n[2],n[0],n[1],13,WHITE,900,'center');});
    labelPill('RIME BAND · OAT −4°C',300,182);
    labelPill('ALDERMERE',122,468);
    labelPill('STONEBRIDGE',196,322);
    labelPill('RWY 27',466,228);
    c.restore();
    txt(c,'Red route: gates 7–10 through the band. Below 430 ft the ice melts.',44,510,13,INK,700);
    sep(44,528,460);
    txt(c,'FRONT OVER FIELD',44,546,11,'#7c4a34',900);
    txt(c,'6:15',504,546,22,RED,900,'right');
    // --- sortie list (540..970) ---
    card(540,92,430,470,'#101a28');
    txt(c,'SORTIES — STAGE 3 OF 3',564,118,15,WHITE,900);
    txt(c,'PAR',884,118,11,MUTE,900,'right');txt(c,'ICE',946,118,11,MUTE,900,'right');
    sep(564,134,382,true);
    const rows=[[5,'Vessel Lake','CLEAR SLOT','5:40','2 mm',1],[6,'Pinegate','OCCLUDED','6:10','4 mm',1],
      [7,'Hollow Beck','RIME BAND','6:15','6.4 mm',2],[8,'Stonebridge','RIME BAND','6:40','8 mm',0],
      [9,'Miren Valley','FREEZING RAIN','7:05','10 mm',0],[10,'Ostrel Ridge','COLD FRONT','7:20','5 mm',0],
      [11,'Fenwick Hollow','RIME BAND','7:45','9 mm',0],[12,'Nethermere','WARM SECTOR','8:00','1 mm',0]];
    rows.forEach((r,i)=>{const y=162+i*46;
      if(r[5]===2){rr(c,556,y-21,398,42,8);c.fillStyle='#7c3a10';c.fill();c.strokeStyle=GOLD;c.lineWidth=2;c.stroke();}
      else if(i<7)sep(564,y+22,382,true);
      txt(c,String(r[0]),578,y,16,r[5]===2?WHITE:MUTE,900,'center');
      txt(c,r[5]===1?'✓':r[5]===2?'▶':'·',606,y,15,r[5]===1?GREEN:GOLD,900,'center');
      txt(c,r[1],630,y-8,15,WHITE,900);
      txt(c,r[2],630,y+11,10.5,r[2].includes('RIME')||r[2].includes('FREEZING')?ICE:MUTE,800);
      txt(c,r[3],884,y,13,CREAM,800,'right');txt(c,r[4],946,y,13,ICE,800,'right');});
    txt(c,'↑↓ CHOOSE SORTIE · ENTER BRIEF',564,542,12,MUTE,800);
    // --- fronts (986..1256) ---
    card(986,92,270,470);
    txt(c,'SIX FRONTS',1008,118,15,INK,900);
    FRONTS.forEach((f,i)=>{const y=150+i*44;
      rr(c,1008,y-18,226,36,8);c.fillStyle=i===s.front?'#14486e':'rgba(20,40,60,0.10)';c.fill();
      txt(c,f,1022,y,12.5,i===s.front?WHITE:INK,900);
      txt(c,['melt +','ice +','ice ++','ice +++','ice +++','clean'][i],1220,y,11,i===s.front?ICE:'#7c4a34',800,'right');});
    sep(1008,416,226);
    txt(c,'WINDS',1008,436,13,INK,900);
    WINDS.forEach((w,i)=>{const y=460+i*21;
      txt(c,i===s.wind?'▶':'',1008,y,11,RED,900);
      txt(c,w,1028,y,12,i===s.wind?RED:INK,i===s.wind?900:700);});
    txt(c,'BOOTS RECHARGE 2.4%/S',1008,546,11,'#7c4a34',900);
    // --- bottom strip ---
    card(24,578,1232,198,'#0d1624');
    txt(c,'SORTIE 7 · HOLLOW BECK',48,612,24,WHITE,900);
    txt(c,'Thread 12 gates through the rime band. Ice under 7 mm keeps the bonus; boots shed ~30 kg a cycle.',48,642,14,CREAM,700);
    const stats=[['24','SORTIES'],['6','FRONTS'],['5','AIRFRAMES'],['4','WINDS'],['2,880','FLIGHTS'],['64','MEDALS']];
    stats.forEach((st,i)=>{const x=48+i*148;txt(c,st[0],x,700,34,GOLD,900);txt(c,st[1],x,730,11,MUTE,900);});
    txt(c,'[M] BOARD · [H] HANGAR · [ENTER] FLY',48,758,12,MUTE,800);
    rr(c,1010,606,218,142,12);c.fillStyle='#1e9e57';c.fill();
    txt(c,'FLY',1119,660,44,WHITE,900,'center');txt(c,'ENTER',1119,706,14,WHITE,800,'center');
  }
  function hangar(s){const p=physics(s);
    c.fillStyle=grad(c,0,0,0,H,[[0,'#1a2436'],[0.55,'#4a3a3a'],[1,'#241a16']]);c.fillRect(0,0,W,H);
    // centre bay 326..954, clean door panels
    for(let i=0;i<6;i++){c.fillStyle=i%2?'#8a5a42':'#96644a';c.fillRect(326+i*105,92,101,424);}
    c.strokeStyle='rgba(40,24,18,0.55)';c.lineWidth=2;
    for(let i=0;i<=6;i++){c.beginPath();c.moveTo(326+i*105,92);c.lineTo(326+i*105,516);c.stroke();}
    c.beginPath();c.moveTo(326,300);c.lineTo(954,300);c.stroke();
    txt(c,'RW-3 · DE-ICE BAY 2',640,120,19,'rgba(255,240,220,0.95)',900,'center');
    for(let i=0;i<6;i++){rr(c,348+i*105,142,58,40,6);c.fillStyle='rgba(190,225,245,0.8)';c.fill();
      c.strokeStyle='rgba(40,24,18,0.7)';c.lineWidth=1.6;c.stroke();}
    const lg=c.createRadialGradient(640,320,40,640,320,520);lg.addColorStop(0,'rgba(255,220,170,0.42)');lg.addColorStop(1,'rgba(255,220,170,0)');
    c.fillStyle=lg;c.fillRect(326,92,628,424);
    // floor with aligned guide lines
    c.fillStyle='#3a2e28';c.fillRect(0,516,W,284);
    c.strokeStyle='rgba(255,210,150,0.28)';c.lineWidth=2;
    [400,520,640,760,880].forEach(x=>{c.beginPath();c.moveTo(x,516);c.lineTo(640+(x-640)*1.9,800);c.stroke();});
    c.beginPath();c.moveTo(326,516);c.lineTo(954,516);c.stroke();
    headBar('HANGAR — TURNAROUND','What you don’t de-ice, you fly tomorrow','PURSE 420 CR');
    // aircraft centre, larger, fully inside bay
    const save={x:s.x,y:s.y,bank:s.bank};s.x=0;s.y=-6.2;s.bank=0;s.planeScale=1.3;aircraft(s);s.planeScale=1;
    Object.assign(s,save);
    rr(c,452,540,376,30,15);c.fillStyle=PANEL;c.fill();c.strokeStyle=GOLD;c.lineWidth=1.6;c.stroke();
    txt(c,'MASS '+num(p.mass)+' KG · STALL '+p.stall+' KT AS SHE STANDS',640,556,14,ICE,900,'center');
    // fleet list left
    panel(24,92,286,424);
    txt(c,'THE FLEET — 5 AIRFRAMES',44,118,15,WHITE,900);
    sep(44,134,246,true);
    AIRFRAMES.forEach((a,i)=>{const y=168+i*62;
      if(i===2){rr(c,38,y-26,258,54,9);c.fillStyle='#7c3a10';c.fill();c.strokeStyle=GOLD;c.lineWidth=2;c.stroke();}
      else if(i<4)sep(44,y+30,246,true);
      txt(c,a,54,y-9,15,WHITE,900);
      txt(c,['light · stall 41','fast · boots weak','balanced · boots strong','heavy · ice sheds slow','twin · thirsty'][i],54,y+12,11,MUTE,700);
      txt(c,i===2?'READY':i<2?'SOUND':'AFTER '+i+' SORTIES',282,y-9,10.5,i===2?GREEN:MUTE,900,'right');});
    txt(c,'↑↓ CHOOSE AIRFRAME',44,494,12,MUTE,800);
    // refits right
    panel(970,92,286,424);
    txt(c,'REFITS — 9 OF 32 FITTED',990,118,15,WHITE,900);
    sep(990,134,246,true);
    const refs=[['Heated pitot','stall warn −3 kt',45,1],['Boot accumulator +','air 100→140%',60,1],
      ['Wing walk coating','ice −15%',50,0],['Long-range tank','fuel +40 kg',55,0],
      ['Reinforced gear','rough field ok',40,0],['Ice light bar','see the crust',35,1]];
    refs.forEach((r,i)=>{const y=164+i*52;
      if(i<5)sep(990,y+24,246,true);
      txt(c,(r[3]?'✓ ':'')+r[0],990,y-8,13.5,r[3]?GREEN:WHITE,900);
      txt(c,r[1],990,y+12,11,MUTE,700);
      txt(c,r[3]?'FITTED':r[2]+' CR',1240,y,11.5,r[3]?GREEN:GOLD,900,'right');});
    txt(c,'L WING 71% · PULLS LEFT',990,494,12,'#ff8a3d',900);
    // bottom cards, equal grid
    const cards=[['1 · DE-ICE + FUEL','Ice 6.4 mm → 0 · fuel 118 → 160 kg','40 CR · 6 MIN','#1e6e46'],
      ['2 · REPAIR L WING','71% → 100% · lift back, no pull','75 CR · 9 MIN','#7c3a10'],
      ['3 · FIT REFIT','Wing walk coating · ice −15%','50 CR · 5 MIN','#14486e']];
    cards.forEach((cd,i)=>{const x=24+i*316;card(x,606,300,138,'#101a28');
      txt(c,cd[0],x+20,636,17,WHITE,900);txt(c,cd[1],x+20,664,12.5,CREAM,700);
      rr(c,x+20,688,152,30,8);c.fillStyle=cd[3];c.fill();txt(c,cd[2],x+96,704,12,WHITE,900,'center');});
    rr(c,972,606,284,138,12);c.fillStyle='#1e9e57';c.fill();
    txt(c,'LAUNCH SORTIE 7',1114,646,24,WHITE,900,'center');
    txt(c,'HOLLOW BECK · RIME BAND',1114,676,13,WHITE,800,'center');
    txt(c,'ENTER',1114,708,14,WHITE,900,'center');
  }
  function debrief(s){const p=physics(s);
    c.fillStyle=grad(c,0,0,0,H,[[0,'#5a4a6e'],[0.45,'#c96a4e'],[1,'#3a4a34']]);c.fillRect(0,0,W,H);
    headBar('SHE CAME HOME ICED','Sortie 7 · Hollow Beck · rime band · par 6:15','SCORE 34,980');
    // left grade card
    card(24,92,300,470);
    txt(c,'A',52,178,132,'#1e9e57',900);
    txt(c,'LIKE A SKATE',176,140,20,INK,900);
    txt(c,'Grade A',176,168,14,'#7c4a34',800);
    txt(c,'92 of 100',176,190,14,'#7c4a34',800);
    sep(44,232,260);
    const rows=[['TOUCHDOWN','142 FPM','18/20'],['CENTRELINE','2.1 M','20/20'],['ICE AT LANDING','1.8 MM','17/20'],
      ['GATES CLEAN','11 / 12','19/20'],['BOOTS USED','3 CYCLES','18/20']];
    rows.forEach((r,i)=>{const y=262+i*58;
      if(i<4)sep(44,y+36,260);
      txt(c,r[0],44,y,11,'#7c4a34',900);
      txt(c,r[1],44,y+22,20,INK,900);
      txt(c,r[2],304,y+12,13,'#1e9e57',900,'right');});
    // recorder card
    card(340,92,600,330);
    txt(c,'FLIGHT RECORDER',362,118,16,INK,900);
    txt(c,'WHAT THE ICE DID',362,140,11,'#7c4a34',900);
    txt(c,'MASS 1,316 → 1,089 KG',918,118,13,'#b23a30',900,'right');
    const gx=386,gy=176,gw=496,gh=176;
    c.strokeStyle='rgba(90,70,40,0.35)';c.lineWidth=1.2;
    for(let i=0;i<=4;i++){c.beginPath();c.moveTo(gx,gy+i*gh/4);c.lineTo(gx+gw,gy+i*gh/4);c.stroke();}
    c.strokeStyle='rgba(90,70,40,0.6)';c.beginPath();c.moveTo(gx,gy);c.lineTo(gx,gy+gh);c.lineTo(gx+gw,gy+gh);c.stroke();
    const line=(pts,col,w=3)=>{c.strokeStyle=col;c.lineWidth=w;c.lineJoin='round';c.beginPath();
      pts.forEach((q,i)=>i?c.lineTo(gx+q[0]*gw,gy+gh-q[1]*gh):c.moveTo(gx+q[0]*gw,gy+gh-q[1]*gh));c.stroke();};
    c.fillStyle='rgba(120,190,230,0.32)';c.beginPath();c.moveTo(gx,gy+gh);
    [[0,0.25],[0.2,0.55],[0.42,0.82],[0.55,0.45],[0.72,0.7],[0.88,0.35],[1,0.12]].forEach(q=>c.lineTo(gx+q[0]*gw,gy+gh-q[1]*gh));
    c.lineTo(gx+gw,gy+gh);c.closePath();c.fill();
    line([[0,0.3],[0.2,0.62],[0.42,0.9],[0.55,0.5],[0.72,0.76],[0.88,0.4],[1,0.18]],'#14486e',3.4);
    line([[0,0.55],[0.25,0.5],[0.5,0.58],[0.75,0.52],[1,0.3]],'#b23a30',2.6);
    line([[0,0.42],[0.3,0.66],[0.6,0.6],[1,0.36]],'#e08a1e',2.6);
    [['BOOTS',0.55],['BOOTS',0.84],['TOUCHDOWN',0.97]].forEach(m=>{
      const x=gx+m[1]*gw;c.strokeStyle='#7c4a34';c.setLineDash([5,5]);c.beginPath();c.moveTo(x,gy+14);c.lineTo(x,gy+gh);c.stroke();c.setLineDash([]);
      txt(c,m[0],m[0]==='TOUCHDOWN'?x-8:x,m[0]==='TOUCHDOWN'?gy-2:gy+10,10.5,'#7c4a34',900,m[0]==='TOUCHDOWN'?'right':'center');});
    // legend row, aligned swatches
    [['ALTITUDE','#14486e'],['ICE MM','#e08a1e'],['STALL KT','#b23a30']].forEach((l,i)=>{
      const x=gx+i*128;c.fillStyle=l[1];c.fillRect(x,gy+gh+16,22,5);
      txt(c,l[0],x+30,gy+gh+19,11,l[1],900);});
    txt(c,'0:00',gx,gy+gh+42,11,INK,700);
    txt(c,'6:15',gx+gw,gy+gh+42,11,INK,700,'right');
    // goals card
    card(340,438,600,124,'#101a28');
    txt(c,'GOALS & FEATS',362,464,14,GOLD,900);
    txt(c,'✓ 11 gates clean    ✓ chain ×8 held    ✓ landed under 8 mm ice',362,492,14,WHITE,800);
    txt(c,'★ NEW MEDAL — BOOTS BEFORE THE STALL (37 / 64)',362,518,14,GREEN,900);
    txt(c,'June Harrow: “Felt that landing in my teeth. Good.”',362,544,13,CREAM,700);
    // numbers card
    card(956,92,300,470);
    txt(c,'THE NUMBERS',978,118,15,INK,900);
    sep(978,134,256);
    const nums=[['ICE SHED','57 KG'],['PEAK ICE','8.9 MM'],['PEAK STALL','63 KT'],['FUEL LEFT','54 KG'],
      ['RANGE AT END','18 KM'],['CHAIN BEST','×8'],['MEDALS','37 / 64'],['PURSE','+866 CR']];
    nums.forEach((n,i)=>{const y=162+i*46;
      if(i<7)sep(978,y+22,256);
      txt(c,n[0],978,y,11,'#7c4a34',900);
      txt(c,n[1],1234,y,19,INK,900,'right');});
    txt(c,'NEXT: STONEBRIDGE · ICE 8 MM',978,540,12.5,RED,900);
    // bottom strip
    card(24,578,1232,198,'#0d1624');
    txt(c,'LESSON: BOOT AT 6 MM, NOT 9 — THE STALL CLIMBS FASTER THAN SHE DOES',48,614,19,WHITE,900);
    txt(c,'Every minute in cloud ices her wings. Warm air below 430 ft is the other de-ice switch.',48,644,14,CREAM,700);
    const st=[['34,980','SCORE'],['A','GRADE'],['11/12','GATES'],['1.8 MM','ICE HOME'],['+866','CREDITS']];
    st.forEach((q,i)=>{const x=48+i*176;txt(c,q[0],x,704,32,GOLD,900);txt(c,q[1],x,734,11,MUTE,900);});
    rr(c,972,606,284,142,12);c.fillStyle='#1e9e57';c.fill();
    txt(c,'TURNAROUND',1114,656,26,WHITE,900,'center');
    txt(c,'ENTER · HANGAR',1114,694,14,WHITE,800,'center');
  }

  return { draw };
}
