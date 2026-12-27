/* Gambar fisika untuk portofolio. Semua fungsi murni terhadap waktu t (detik). */
{
const A=3.63,C=5.86,Z=1.465;            // 1T-HfS2, angstrom: kisi a, jarak antarlapis c, tinggi S terhadap Hf
const LASER=532;                        // nm
const MODES={
  A1g:{cm:325,dir:s=>[0,0,s]},          // S atas dan bawah bergerak berlawanan, tegak lurus lapisan
  Eg:{cm:260,dir:s=>[s,0,0]}            // S atas dan bawah bergerak berlawanan, sejajar lapisan
};
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const ease=k=>1-(1-clamp(k))**3;
const stokes=cm=>1e7/(1e7/LASER-cm);    // panjang gelombang hamburan Stokes, nm

/* kristal: 3 lapisan, dipotong persegi */
const atoms=[],bonds=[];
for(let l=0;l<3;l++){
  const z0=(1-l)*C,hf=[],su=[];
  for(let i=-7;i<=7;i++)for(let j=-5;j<=5;j++){
    const x=A*(i+j/2),y=A*Math.sqrt(3)/2*j;
    const put=(dx,dy,z,s,arr)=>{const X=x+dx,Y=y+dy;if(Math.abs(X)<=11.6&&Math.abs(Y)<=4.4){const a={x:X,y:Y,z:z0+z,s};atoms.push(a);arr.push(a);}};
    put(0,0,0,0,hf);put(0,A/Math.sqrt(3),Z,1,su);put(0,-A/Math.sqrt(3),-Z,-1,su);
  }
  for(const h of hf)for(const s of su)if(Math.hypot(h.x-s.x,h.y-s.y,h.z-s.z)<2.7)bonds.push([h,s]);
}
const cache={};
function ball(kind,fog){
  const key=kind+'-'+fog;if(cache[key])return cache[key];
  const c=document.createElement('canvas');c.width=c.height=96;const g=c.getContext('2d');
  const col=kind?['#ffd3dc','#e0506f','#a31d3f','#560b20']:['#ffffff','#ced3da','#878e99','#434853'];
  const r=g.createRadialGradient(36,32,3,48,48,47);
  col.forEach((k,i)=>r.addColorStop([0,.32,.72,1][i],k));
  g.fillStyle=r;g.beginPath();g.arc(48,48,46,0,7);g.fill();
  g.globalCompositeOperation='source-atop';g.fillStyle='rgba(75,10,31,'+fog*.13+')';g.fillRect(0,0,96,96);
  return cache[key]=c;
}
function beam(g,x0,y0,x1,y1,rgb,w,a){
  g.save();g.globalCompositeOperation='lighter';g.lineCap='round';
  for(const [m,o] of [[7,.07],[3.4,.16],[1.5,.5]]){g.strokeStyle='rgba('+rgb+','+o*a+')';g.lineWidth=w*m;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();}
  g.strokeStyle='rgba(235,255,240,'+.9*a+')';g.lineWidth=w*.55;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();g.restore();
}
/* o: t waktu getar, on waktu sejak laser menyala, mode, yaw, cx, cy, s (px per angstrom), from [x,y], to [x,y], arrows */
function crystal(g,o){
  const {t,on,yaw,cx,cy,s}=o,m=MODES[o.mode],p=.24,cy_=Math.cos(yaw),sy_=Math.sin(yaw),cp=Math.cos(p),sp=Math.sin(p);
  const amp=.5*ease((on-.8)/.8)*(o.still?0:1),q=amp*Math.sin(t*(m.cm/325)*7.5);
  const proj=(x,y,z)=>{const X=x*cy_-y*sy_,D=x*sy_+y*cy_,d=D*cp-z*sp,k=60/(60+d);return[cx+X*s*k,cy-(z*cp+D*sp)*s*k,d,k];};
  for(const a of atoms){const v=a.s?m.dir(a.s):[0,0,0];a.p=proj(a.x+v[0]*q,a.y+v[1]*q,a.z+v[2]*q);}
  const items=atoms.map(a=>({d:a.p[2],a}));
  for(const b of bonds)items.push({d:(b[0].p[2]+b[1].p[2])/2+.05,b});
  items.sort((a,b)=>b.d-a.d);
  const fogOf=d=>Math.round(clamp((d+6)/12)*5);
  for(const it of items){
    if(it.b){const [h,u]=it.b,f=fogOf(it.d);g.lineCap='round';
      const at=k=>[h.p[0]+(u.p[0]-h.p[0])*k,h.p[1]+(u.p[1]-h.p[1])*k],[hx,hy]=at(.34),[mx,my]=at(.52),[ux,uy]=at(.7);g.lineWidth=s*.24;g.globalAlpha=1-f*.12;
      g.strokeStyle='#9aa0aa';g.beginPath();g.moveTo(hx,hy);g.lineTo(mx,my);g.stroke();
      g.strokeStyle='#b52a4b';g.beginPath();g.moveTo(mx,my);g.lineTo(ux,uy);g.stroke();g.globalAlpha=1;}
    else{const a=it.a,r=(a.s?.86:.98)*s*a.p[3];g.drawImage(ball(a.s?1:0,fogOf(it.d)),a.p[0]-r,a.p[1]-r,r*2,r*2);}
  }
  /* cahaya */
  const hit=proj(0,-1,C+Z+.5),a1=ease(on/.45),a2=ease((on-.45)/.45);
  if(a1>0){
    beam(g,o.from[0],o.from[1],o.from[0]+(hit[0]-o.from[0])*a1,o.from[1]+(hit[1]-o.from[1])*a1,'40,255,96',Math.max(2.4,s*.2),1);
    if(a2>0){
      beam(g,hit[0],hit[1],hit[0]+(o.to[0]-hit[0])*a2,hit[1]+(o.to[1]-hit[1])*a2,'150,255,60',Math.max(1.6,s*.12),.62);
      g.save();g.globalCompositeOperation='lighter';const R=s*5.2,r=g.createRadialGradient(hit[0],hit[1],0,hit[0],hit[1],R);
      r.addColorStop(0,'rgba(225,255,225,'+.95*a2+')');r.addColorStop(.12,'rgba(70,255,110,'+.55*a2+')');r.addColorStop(.45,'rgba(40,200,80,'+.14*a2+')');r.addColorStop(1,'rgba(40,200,80,0)');
      g.fillStyle=r;g.fillRect(hit[0]-R,hit[1]-R,R*2,R*2);g.restore();
    }
  }
  /* saat gerak dihentikan, arah getar ditunjukkan dengan panah */
  if(o.arrows){g.strokeStyle=g.fillStyle='#d8ffe2';g.lineWidth=Math.max(1.6,s*.13);
    for(const a of atoms)if(a.s&&a.p[2]<-2.6){const v=m.dir(a.s),e=proj(a.x+v[0]*1.7,a.y+v[1]*1.7,a.z+v[2]*1.7),an=Math.atan2(e[1]-a.p[1],e[0]-a.p[0]),h=s*.5;
      g.beginPath();g.moveTo(a.p[0],a.p[1]);g.lineTo(e[0],e[1]);g.stroke();
      g.beginPath();g.moveTo(e[0]+Math.cos(an)*h,e[1]+Math.sin(an)*h);g.lineTo(e[0]+Math.cos(an+2.3)*h,e[1]+Math.sin(an+2.3)*h);g.lineTo(e[0]+Math.cos(an-2.3)*h,e[1]+Math.sin(an-2.3)*h);g.fill();}
  }
  return hit;
}
/* spektrum skematis: dua puncak Lorentz, tinggi mengikuti mode yang dipilih */
function spectrum(cm,wE,wA){const l=(c,g)=>1/(1+((cm-c)/g)**2);return wE*l(260,2.6)+wA*l(325,2.6);}

/* elektron 1 eV menghadapi dinding 2 eV setebal a angstrom: solusi stasioner eksak */
const E=1,V=2,K=.5123*Math.sqrt(E),Q=.5123*Math.sqrt(V-E);
function tau(a){const c=Math.cosh(Q*a),s=.5*(Q/K-K/Q)*Math.sinh(Q*a),n=c*c+s*s;return[c/n,-s/n];}
function transmit(a){const [x,y]=tau(a);return x*x+y*y;}
function psi(x,a){
  const T=tau(a),mul=(p,q)=>[p[0]*q[0]-p[1]*q[1],p[0]*q[1]+p[1]*q[0]],ex=f=>[Math.cos(f),Math.sin(f)];
  if(x>a)return mul(T,ex(K*(x-a)));
  const inn=u=>mul(T,[Math.cosh(Q*(u-a)),K/Q*Math.sinh(Q*(u-a))]);
  if(x>=0)return inn(x);
  const p0=inn(0),r=[p0[0]-1,p0[1]],i=ex(K*x),b=mul(r,ex(-K*x));return[i[0]+b[0],i[1]+b[1]];
}
function tunnel(g,w,h,t,a){
  g.clearRect(0,0,w,h);
  const X0=-34,X1=34+10,px=x=>(x-X0)/(X1-X0)*w,mid=h*.56,am=h*.17,wt=3.1;
  const bx=px(0),bw=px(a)-bx,top=h*.14;
  g.fillStyle='#7d1b3a';g.fillRect(bx,top,bw,h-top);g.fillStyle='#e0506f';g.fillRect(bx,top,bw,3);
  g.strokeStyle='rgba(255,255,255,.22)';g.lineWidth=1;g.beginPath();g.moveTo(0,mid);g.lineTo(w,mid);g.stroke();
  const seg=(x0,x1,col,lw)=>{g.strokeStyle=col;g.lineWidth=lw;g.lineJoin='round';g.beginPath();let f=1;for(let X=px(x0);X<=px(x1)+.5;X+=1.5){const p=psi(X0+X/w*(X1-X0),a),y=mid-am*(p[0]*Math.cos(wt*t)+p[1]*Math.sin(wt*t));f?g.moveTo(X,y):g.lineTo(X,y);f=0;}g.stroke();};
  g.font='15px Archivo,sans-serif';g.fillStyle='#dcbcc6';g.fillText('datang dan terpantul',16,30);g.textAlign='right';g.fillStyle='#3dff7a';g.fillText('menembus',w-16,30);g.textAlign='left';
  seg(X0,0,'#e6e8ec',3);seg(0,a,'#ffb3c3',3);seg(a,X1,'#3dff7a',3.5);
}
window.Fisika={MODES,LASER,stokes,crystal,spectrum,tunnel,transmit,clamp,ease};
}
