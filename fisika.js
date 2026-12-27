/* Gelombang elektron menembus dinding: solusi stasioner eksak persamaan Schrodinger. */
{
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
  g.fillStyle='#4d4d4d';g.fillRect(bx,top,bw,h-top);g.fillStyle='#f4f4f4';g.fillRect(bx,top,bw,3);
  g.strokeStyle='rgba(255,255,255,.22)';g.lineWidth=1;g.beginPath();g.moveTo(0,mid);g.lineTo(w,mid);g.stroke();
  const seg=(x0,x1,col,lw)=>{g.strokeStyle=col;g.lineWidth=lw;g.lineJoin='round';g.beginPath();let f=1;for(let X=px(x0);X<=px(x1)+.5;X+=1.5){const p=psi(X0+X/w*(X1-X0),a),y=mid-am*(p[0]*Math.cos(wt*t)+p[1]*Math.sin(wt*t));f?g.moveTo(X,y):g.lineTo(X,y);f=0;}g.stroke();};
  g.font='15px "Hanken Grotesk",sans-serif';g.fillStyle='#b8b8b8';g.fillText('datang dan terpantul',16,30);g.textAlign='right';g.fillStyle='#fff';g.fillText('menembus',w-16,30);g.textAlign='left';
  seg(X0,0,'#9d9d9d',3);seg(0,a,'#d6d6d6',3);seg(a,X1,'#fff',4);
}
window.Fisika={tunnel,transmit};
}
