/* Home opening: the open A becomes a projector beam, then a live film frame carries the first three scenes. */
(function(){
'use strict';
var doc=document,$=function(s){return doc.querySelector(s)};
var gate=$('.px-gate'),cv=$('.px-frame');
if(!gate||!cv)return;
doc.body.classList.add('px-home');
var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- gate ----------
   The open A as a lit object in a dark room. A spark ignites at the apex with an anamorphic flare,
   light runs down both legs and lands on a black floor; the lines hold a layered bloom (hot core,
   inner glow, wide halo) and a soft reflection. The A turns a few degrees with the cursor, stars
   drift at three depths. Enter: one bright surge, then a slow fade like a light bar powering off,
   and the A opens into the projector beam. */
var beam=gate.querySelector('canvas'),bx=beam.getContext('2d'),slot=$('.px-a'),gateDone=false,gateStart=0,DUR=3200,t0=performance.now(),STARS=[],idleRaf=0;
var gmx=0,gmy=0,gtx=0,gty=0,WALL=false;
gate.addEventListener('pointermove',function(e){gtx=e.clientX/innerWidth-.5;gty=e.clientY/innerHeight-.5},{passive:true});
function sizeBeam(){var d=Math.min(window.devicePixelRatio||1,2),w=Math.round(innerWidth*d),hh=Math.round(innerHeight*d);if(beam.width!==w||beam.height!==hh){beam.width=w;beam.height=hh;STARS=[]}return d}
function ease(x){return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2}
function cl(x){return x<0?0:x>1?1:x}
function eo(x){x=cl(x);return 1-Math.pow(1-x,3)}
function stars(W,H,d){
  if(!STARS.length){var n=Math.round(W*H/(4200*d*d));for(var i=0;i<n;i++){var z=Math.random();STARS.push([Math.random()*W,Math.random()*H,(z<.85?.4+Math.random()*.45:.85+Math.random()*.7)*d,.12+Math.random()*.5,Math.random()*6.28,z])}}
  return STARS;
}
/* a line with a bloom built from stacked strokes: physically it reads as light, not as a drop shadow */
function bloom(pts,I,lw,d,core){
  if(window.__akEnter){bx.save();bx.lineJoin='miter';bx.miterLimit=30;bx.lineCap='butt';bx.strokeStyle=core;bx.lineWidth=lw;bx.beginPath();bx.moveTo(pts[0][0],pts[0][1]);for(var z=1;z<pts.length;z++)bx.lineTo(pts[z][0],pts[z][1]);bx.stroke();bx.restore();return}
  bx.save();bx.globalCompositeOperation='lighter';bx.lineJoin='miter';bx.miterLimit=30;bx.lineCap='butt';
  var P=[];for(var n=0;n<14;n++){var w=1.6*Math.pow(1.3,n);P.push([w,.3/Math.pow(w,.95)])}
  for(var i=0;i<P.length;i++){
    bx.strokeStyle='rgba(205,220,255,'+Math.min(1,P[i][1]*I)+')';bx.lineWidth=lw*P[i][0];
    bx.beginPath();bx.moveTo(pts[0][0],pts[0][1]);for(var j=1;j<pts.length;j++)bx.lineTo(pts[j][0],pts[j][1]);bx.stroke();
  }
  bx.restore();
  bx.save();bx.lineJoin='miter';bx.miterLimit=30;bx.lineCap='butt';bx.strokeStyle=core;bx.lineWidth=lw;
  bx.beginPath();bx.moveTo(pts[0][0],pts[0][1]);for(var k=1;k<pts.length;k++)bx.lineTo(pts[k][0],pts[k][1]);bx.stroke();
  bx.globalCompositeOperation='lighter';bx.strokeStyle='rgba(255,255,255,'+Math.min(1,.55*I)+')';bx.lineWidth=Math.max(.6*d,lw*.4);bx.stroke();
  bx.restore();
}
function spark(x,y,r,a,stretch){
  if(a<.01||window.__akEnter)return;
  bx.save();bx.globalCompositeOperation='lighter';bx.translate(x,y);
  var g=bx.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,'rgba(255,255,255,'+a+')');g.addColorStop(.18,'rgba(225,235,255,'+(a*.45)+')');g.addColorStop(1,'rgba(200,215,255,0)');
  bx.fillStyle=g;bx.beginPath();bx.arc(0,0,r,0,6.2832);bx.fill();
  if(stretch){bx.scale(stretch,.045);var g2=bx.createRadialGradient(0,0,0,0,0,r);g2.addColorStop(0,'rgba(235,242,255,'+(a*.7)+')');g2.addColorStop(1,'rgba(160,190,255,0)');bx.fillStyle=g2;bx.beginPath();bx.arc(0,0,r,0,6.2832);bx.fill()}
  bx.restore();
}
function drawGate(k){
  var d=sizeBeam(),W=beam.width,H=beam.height,r=slot.getBoundingClientRect(),tt=(performance.now()-t0)/1000;
  gmx+=(gtx-gmx)*.05;gmy+=(gty-gmy)*.05;
  if(!r.height||!gate.isConnected)return;
  var cx=(r.left+r.width/2)*d,ay0=r.top*d,fh=r.height*d,fw=r.width*d/2,lw=Math.max(1.3*d,fh*(WALL?.0145:.0062));
  bx.globalCompositeOperation='source-over';bx.fillStyle='#020203';bx.fillRect(0,0,W,H);
  /* stars at three depths */
  var sa=eo(tt/1.4)*(k>=0?Math.max(0,1-k*1.6):1),S=stars(W,H,d);
  if(sa>.01){bx.fillStyle='#fff';for(var i=0;i<S.length;i++){var s=S[i],px=s[0]-gmx*30*d*s[5],py=s[1]-gmy*20*d*s[5];bx.globalAlpha=sa*s[3]*(.7+.3*Math.sin(tt*.7+s[4]));bx.fillRect(px,py,s[2],s[2])}bx.globalAlpha=1}
  /* 3D: the A turns with the cursor (on Enter it settles to face the camera) */
  var rel=k>=0?Math.max(0,1-k*6):1,yaw=gmx*.32*rel,pitch=gmy*.12*rel,F=fh*3.4;
  function P(x,y,z){var X=x*Math.cos(yaw)+z*Math.sin(yaw),Z=-x*Math.sin(yaw)+z*Math.cos(yaw),Y=y*Math.cos(pitch)-Z*Math.sin(pitch);Z=y*Math.sin(pitch)+Z*Math.cos(pitch);var q=F/(F+Z);return[cx+X*q,ay0+fh/2+Y*q]}
  var A=P(0,-fh/2,0),L0=P(-fw,fh/2,0),R0=P(fw,fh/2,0);
  /* timeline */
  var ign=eo((tt-.35)/.5),draw=ease(cl((tt-.75)/1.55)),land=cl((tt-2.3)/.9),u=0,alpha=1,surge=0,fade=1;
  if(k>=0){draw=1;ign=1;land=1;
    if(k<.24){var q=k/.24;surge=0;fade=1-q*.3}
    else{u=ease((k-.24)/.76);alpha=1-u;fade=.3}}
  var breath=k>=0?0:.5+.5*Math.sin(tt*1.05);
  var I=(draw<1?1.25:1+.18*breath+.6*Math.max(0,1-land*1.2))*fade+2.6*surge;
  if(u>0){
    var h0=Math.atan2(fw,fh),leg=Math.sqrt(fw*fw+fh*fh),h=h0+(Math.PI-h0)*u,R=leg+(Math.sqrt(W*W+H*H)*1.25-leg)*Math.min(1,u*1.6),ax=A[0],ay=A[1];
    var cut=bx.createRadialGradient(ax,ay,0,ax,ay,R);cut.addColorStop(0,'rgba(0,0,0,1)');cut.addColorStop(.82,'rgba(0,0,0,1)');cut.addColorStop(1,'rgba(0,0,0,0)');
    bx.globalCompositeOperation='destination-out';bx.fillStyle=cut;bx.beginPath();bx.moveTo(ax,ay);bx.arc(ax,ay,R,Math.PI/2-h,Math.PI/2+h);bx.closePath();bx.fill();
    var wash=bx.createRadialGradient(ax,ay,0,ax,ay,R);wash.addColorStop(0,'rgba(255,255,255,0)');wash.addColorStop(1,'rgba(200,206,216,0)');
    bx.globalCompositeOperation='source-over';bx.fillStyle=wash;bx.beginPath();bx.moveTo(ax,ay);bx.arc(ax,ay,R,Math.PI/2-h,Math.PI/2+h);bx.closePath();bx.fill();
    if(alpha>.02)bloom([[ax-Math.sin(h)*R,ay+Math.cos(h)*R],[ax,ay],[ax+Math.sin(h)*R,ay+Math.cos(h)*R]],I*alpha,lw,d,'rgba(255,255,255,'+alpha+')');
    return;
  }
  /* floor light pool and reflection */
  if(land>0){
    if(window.__akEnter){}else{}var fy=(L0[1]+R0[1])/2,pool=bx.createRadialGradient(cx,fy,0,cx,fy,fw*1.5);
    pool.addColorStop(0,'rgba(170,190,230,'+(.07*land*I)+')');pool.addColorStop(1,'rgba(170,190,230,0)');
    if(!window.__akEnter){bx.save();bx.translate(cx,fy);bx.scale(1,.16);bx.translate(-cx,-fy);bx.fillStyle=pool;bx.fillRect(cx-fw*1.6,fy-fw*1.6,fw*3.2,fw*3.2);bx.restore();}
    var Lr=P(-fw*.55,fh/2+fh*.45,0),Rr=P(fw*.55,fh/2+fh*.45,0);
    [[L0,Lr],[R0,Rr]].forEach(function(seg){
      var g=bx.createLinearGradient(seg[0][0],seg[0][1],seg[1][0],seg[1][1]);g.addColorStop(0,'rgba(190,200,220,'+(.38*land*fade)+')');g.addColorStop(1,'rgba(190,200,220,0)');
      bx.save();bx.globalCompositeOperation='lighter';bx.strokeStyle=g;
      [[9,.08],[3.5,.22],[1,1]].forEach(function(w){bx.globalAlpha=w[1];bx.lineWidth=lw*w[0];bx.beginPath();bx.moveTo(seg[0][0],seg[0][1]);bx.lineTo(seg[1][0],seg[1][1]);bx.stroke()});
      bx.restore();
    });
  }
  /* the legs */
  if(draw>0){
    var Lx=A[0]+(L0[0]-A[0])*draw,Ly=A[1]+(L0[1]-A[1])*draw,Rx=A[0]+(R0[0]-A[0])*draw,Ry=A[1]+(R0[1]-A[1])*draw;
    var core=bx.createLinearGradient(0,A[1],0,L0[1]);core.addColorStop(0,'#ffffff');core.addColorStop(.55,'#d9dde3');core.addColorStop(1,'#8d939c');
    bloom([[Lx,Ly],A,[Rx,Ry]],I,lw,d,core);
    if(draw<1){spark(Lx,Ly,38*d,.95,0);spark(Rx,Ry,38*d,.95,0)}
  }
  /* apex: ignition flare, then a quiet star that breathes */
  var apexA=(1-draw*.75)*ign*(tt<1.4?1:.25+.1*breath)+surge*1.2;
  spark(A[0],A[1],(60+70*surge)*d,Math.min(1,apexA),k>=0||tt<2?(14+10*surge):7);
  /* landing: two small flares where the light meets the floor */
  if(land>0&&land<1){var la=Math.sin(land*Math.PI)*.8;spark(L0[0],L0[1],44*d,la,9);spark(R0[0],R0[1],44*d,la,9)}
  /* a slow pass of light every few seconds */
  if(k<0&&land>=1){var c=((tt-3.3)%6.5)/1.8;if(c>0&&c<1){var e2=ease(c),pa=.5*Math.sin(c*Math.PI);
    spark(A[0]+(L0[0]-A[0])*e2,A[1]+(L0[1]-A[1])*e2,30*d,pa,0);spark(A[0]+(R0[0]-A[0])*e2,A[1]+(R0[1]-A[1])*e2,30*d,pa,0)}}
}
function idle(){if(gateDone||gate.classList.contains('run'))return;drawGate(-1);idleRaf=requestAnimationFrame(idle)}
function endGate(){if(gateDone)return;gateDone=true;gate.hidden=true}
function runGate(now){
  if(gateDone)return;
  var k=(now-gateStart)/DUR;
  if(k>=1){endGate();return}
  drawGate(k);requestAnimationFrame(runGate);
}
function enter(){
  if(gate.classList.contains('run'))return;
  if(window.AkkadSFX)AkkadSFX.shutter();
  cancelAnimationFrame(idleRaf);
  /* lay the drawn A exactly over the A in the wallpaper, then let it open into the beam */
  var w=gate.querySelector('.px-wall');
  if(w&&slot){var b=w.getBoundingClientRect();
    slot.style.cssText='display:block!important;position:fixed;left:'+(b.left+b.width*.168)+'px;top:'+(b.top+b.height*.161)+'px;width:'+(b.width*.664)+'px;height:'+(b.height*.522)+'px;visibility:hidden;transform:none';
    WALL=true}
  gtx=gty=gmx=gmy=0;
  window.__akEnter=true;gate.classList.add('lit');void gate.offsetWidth;
  gate.classList.add('run','go');
  if(reduce){endGate();return}
  t0=performance.now()-10000;gateStart=performance.now();requestAnimationFrame(runGate);
  setTimeout(endGate,DUR+900);
}
var wimg=gate.querySelector('.px-wall img');if(wimg)wimg.addEventListener('animationend',function(){gate.classList.add('lit')});
var block=function(e){if(e.cancelable)e.preventDefault()};
gate.addEventListener('wheel',block,{passive:false});
gate.addEventListener('touchmove',block,{passive:false});
$('.px-enter').addEventListener('click',enter);
if(window.scrollY>40){endGate()}

/* ---------- the film frame (WebGL) ---------- */
var gl=null;
try{gl=cv.getContext('webgl',{antialias:false,alpha:false,powerPreference:'high-performance'})}catch(e){}
var VS='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
var FS=[
'precision highp float;',
'uniform vec2 uR;uniform float uT;uniform vec2 uM;uniform float uV;uniform float uH;uniform float uOut;',
'float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
'float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);',
' return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}',
'float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*noise(p);p=p*2.03+vec2(17.1,9.2);a*=.5;}return s;}',
'vec3 house(float h){vec3 s=vec3(.86,.89,.94),g=vec3(.68,.50,.17),w=vec3(.10,.64,.39);',
' return h<1.?mix(s,g,smoothstep(0.,1.,h)):mix(g,w,smoothstep(0.,1.,h-1.));}',
'void main(){',
' vec2 uv=gl_FragCoord.xy/uR;vec2 p=(gl_FragCoord.xy-.5*uR)/uR.y;',
' p.y+=(hash(vec2(floor(uT*24.),1.))-.5)*.0014;',
' vec2 m=(uM-.5)*vec2(uR.x/uR.y,1.);vec2 d=p-m;p-=d*.09*exp(-dot(d,d)*6.);',
' p.y*=1.+uV*.06;',
' vec2 ps=p;',
' float t=uT*.05;',
' vec2 q=vec2(fbm(p*1.3+vec2(t,-t*.6)),fbm(p*1.3+vec2(-t*.8,t)+4.));',
' float smoke=fbm(p*1.6+q*1.7+vec2(0.,t*.5));',
' vec2 L=vec2(.36*sin(uT*.07)+m.x*.28,.14+.07*cos(uT*.05)+m.y*.22);',
' vec2 dl=p-L;float dist=length(dl);',
' float glow=.09/(dist*dist+.06);',
' float fall=.55/(1.+dl.x*dl.x*2.5);',
' float streak=exp(-abs(dl.y)*38.)*fall;',
' vec3 tint=mix(house(uH),vec3(.86,.89,.94),uOut);',
' vec3 col=vec3(.012,.013,.016);',
' col+=tint*smoke*smoke*glow*1.15;',
' col+=tint*pow(smoke,3.)*.1;',
' col+=mix(tint,vec3(1.),.5)*streak*(.5+.5*smoke);',
' col+=vec3(1.)*.004/(dist*dist+.004);',
' float sv=abs(uV)*.03+.004;',
' col.r+=exp(-abs(dl.y-sv)*38.)*fall*.16;col.b+=exp(-abs(dl.y+sv)*38.)*fall*.16;',
' float wa=clamp(uH-1.,0.,1.)*(1.-uOut);',
' vec3 warm=mix(vec3(.027,.15,.11),vec3(.05,.42,.26),smoothstep(.3,.9,smoke));',
' col=mix(col,warm*(.7+.5*smoke)+vec3(.92,1.,.96)*streak*.75+vec3(1.)*.004/(dist*dist+.004),wa*.92);',
' float lk=fbm(vec2(uv.y*1.5+uT*.11,uT*.07));',
' float leak=(1.-smoothstep(0.,.5,uv.x+(lk-.5)*.5))*smoothstep(.45,.75,lk);',
' col+=vec3(.9,.34,.1)*leak*.2*(1.-wa);',
' float wf=(1.-clamp(abs(uH-1.),0.,1.))*(1.-uOut);',
' col*=mix(1.,.1,wf);',
' col+=mix(vec3(1.),vec3(.98,.92,.82),wf)*streak*(.5+.5*smoke)*.75*wf+vec3(1.)*.004/(dist*dist+.004)*wf;',
' col.r+=exp(-abs(dl.y-sv)*38.)*fall*.16*wf;col.b+=exp(-abs(dl.y+sv)*38.)*fall*.16*wf;',
' col*=1.-smoothstep(.3,1.3,length(p*vec2(.8,1.)))*(1.-wa*.6);',
' col*=mix(1.,.3,uOut);',
' col+=(hash(gl_FragCoord.xy+fract(uT)*100.)-.5)*.055;',
' col=col/(1.+col*.6);col=pow(max(col,0.),vec3(.9));',
' gl_FragColor=vec4(col,1.);}'
].join('\n');
var U={},ok=false;
if(gl){
  var sh=function(type,src){var s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){console.error(gl.getShaderInfoLog(s));return null}return s};
  var v=sh(gl.VERTEX_SHADER,VS),f=sh(gl.FRAGMENT_SHADER,FS);
  if(v&&f){
    var pr=gl.createProgram();gl.attachShader(pr,v);gl.attachShader(pr,f);gl.linkProgram(pr);
    if(gl.getProgramParameter(pr,gl.LINK_STATUS)){
      gl.useProgram(pr);
      var b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
      var loc=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
      ['uR','uT','uM','uV','uH','uOut'].forEach(function(n){U[n]=gl.getUniformLocation(pr,n)});
      ok=true;
    }
  }
}
if(!ok)doc.body.classList.add('px-nogl');

var small=Math.min(innerWidth,innerHeight)<700;
function sizeFrame(){
  var d=Math.min(window.devicePixelRatio||1,small?1.5:2);
  var w=Math.round(cv.clientWidth*d),h=Math.round(cv.clientHeight*d);
  if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;if(ok)gl.viewport(0,0,w,h)}
}
var scn=-1,mx=.5,my=.5,tx=.5,ty=.5,vel=0,lastY=scrollY,hs=0,os=0,lastT=0,n=0;
addEventListener('pointermove',function(e){tx=e.clientX/innerWidth;ty=1-e.clientY/innerHeight},{passive:true});
var sky=$('.px-sky'),scenes=[].slice.call(doc.querySelectorAll('.px-scene')),slate=$('.px-slate'),tc=$('.px-tc');
function where(){
  var y=scrollY,tops=scenes.map(function(s){return s.getBoundingClientRect().top+y}),h=0;
  for(var i=0;i<tops.length-1;i++){
    if(y>=tops[i+1]){h=i+1}else if(y>tops[i]){h=i+(y-tops[i])/(tops[i+1]-tops[i]);break}else break;
  }
  var last=tops[tops.length-1];
  return {h:h,out:Math.max(0,Math.min(1,(y-last)/(innerHeight*.8)))};
}
function pad(x){return(x<10?'0':'')+x}
function tick(now){
  var t=now/1000,dt=Math.min(.1,t-lastT)||.016;lastT=t;n++;
  mx+=(tx-mx)*.05;my+=(ty-my)*.05;
  var y=scrollY,raw=(y-lastY)/(innerHeight*dt*3);lastY=y;
  vel+=(Math.max(-1,Math.min(1,raw))-vel)*.12;
  var w=where();var sc=Math.round(w.h+w.out*.6);if(sc!==scn){if(scn!==-1&&window.AkkadSFX)AkkadSFX.whoosh(.9,sc>scn);scn=sc}var kk=1-Math.exp(-dt*5);hs+=(w.h-hs)*kk;os+=(w.out-os)*kk;
  if(slate)slate.style.opacity=(1-os).toFixed(2);
  if(sky){var wf=(1-Math.min(1,Math.abs(hs-1)))*(1-os);sky.style.opacity=wf<.01?'0':wf.toFixed(3)}
  if(tc&&os<.99){var fr=Math.floor(t*24);tc.textContent=pad(Math.floor(fr/86400)%24)+':'+pad(Math.floor(fr/1440)%60)+':'+pad(Math.floor(fr/24)%60)+':'+pad(fr%24)}
  if(ok&&!doc.hidden&&(os<.98||n%3===0)){
    sizeFrame();
    gl.uniform2f(U.uR,cv.width,cv.height);gl.uniform1f(U.uT,reduce?12:t);
    gl.uniform2f(U.uM,mx,my);gl.uniform1f(U.uV,reduce?0:vel);gl.uniform1f(U.uH,hs);gl.uniform1f(U.uOut,os);
    gl.drawArrays(gl.TRIANGLES,0,3);
  }
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
})();
