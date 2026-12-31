// ===== THE FIGHTERS: 2D comic-style people, drawn in code =====
// CHAR.draw(context, look, {...}) paints one. A look is a small set of choices; everything else is worked out here.
const INK = '#16111c';
const mix = (a, b, t) => { const h = x => [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16)), A = h(a), B = b < 0 ? [0, 0, 0] : b === 1 ? [255, 255, 255] : h(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const PARTS = {
  skin: { fair: 'Fair', pale: 'Light', olive: 'Olive', tan: 'Tan', brown: 'Brown', dark: 'Dark', deep: 'Deep' },
  build: { lean: 'Lean', mid: 'Athletic', stock: 'Stocky' },
  tall: { short: 'Short', mid: 'Average', tall: 'Tall' },
  face: ['Long', 'Square', 'Heavy', 'Angular', 'Narrow', 'Broad', 'Slim', 'Round', 'Weathered', 'Sharp', 'Even', 'Chiseled'],
  lid: { normal: 'Normal', narrow: 'Narrow', wide: 'Wide', tilt: 'Upturned' },
  hs: { shaved: 'Shaved', buzz: 'Buzz cut', spiky: 'Spiky', curls: 'Curls', fringe: 'Fringe', slick: 'Slicked back', braids: 'Cornrows', locs: 'Locs', bun: 'Top knot', mohawk: 'Mohawk', bald: 'Bald' },
  hsf: { pony: 'Ponytail', braids: 'Boxer braids', bun: 'Top knot', bob: 'Bob', curls: 'Curls', shaved: 'Shaved' },
  hcol: { brown: 'Brown', black: 'Black', jet: 'Jet black', blond: 'Blond', bleach: 'Bleached', red: 'Red', grey: 'Gray', blue: 'Blue' },
  eyes: { brown: 'Brown', dark: 'Dark brown', hazel: 'Hazel', green: 'Green', blue: 'Blue', grey: 'Gray' },
  beard: { none: 'Clean shaven', stubble: 'Stubble', short: 'Short beard', full: 'Full beard', long: 'Long beard', goatee: 'Goatee', mustache: 'Mustache', chinstrap: 'Chin strap' },
  arm: { none: 'None', poly: 'Island bands', rose: 'Roses' },
  chest: { none: 'None', rose: 'Roses', sun: 'Sun', words: 'Your words' },
  marks: { brow: 'Brow scar', cheek: 'Cheek scar', ears: 'Cauliflower ears', freckles: 'Freckles', lines: 'Age lines', hair: 'Chest hair', neck: 'Neck tattoo' },
  pat: { side: 'Side panels', half: 'Split', shard: 'Shards', camo: 'Camo', stripe: 'Stripes', plain: 'Plain' }
};
const HAIRC = { brown: '#5a3823', black: '#2a1d18', jet: '#0d0807', blond: '#c9a05a', bleach: '#efe2b8', red: '#a8481f', grey: '#8f8984', blue: '#2f5fb0' }, EYEC = { brown: '#6b3f22', dark: '#3a1f12', hazel: '#8d6c34', green: '#6d8350', blue: '#5f8596', grey: '#8a949a' }, SKINC = { fair: '#f1cbb0', pale: '#ebbd9f', olive: '#d8a981', tan: '#cf9468', brown: '#a86f49', dark: '#8a5a3e', deep: '#5f3c2c' };

const CHAR = (() => {
let S=3.4;const PW=364,PH=600;let C;
let sd=7,HN=1,HW=1;const R=()=>(sd=(sd*16807)%2147483647)/2147483647,rr=(a,b)=>a+R()*(b-a);
let WF=p=>p,ox=0;const T=p=>{const q=WF(p);return[q[0]+ox,q[1]]};
function path(P,closed=true){const p=new Path2D(),q=P.map(T),n=q.length,g=i=>closed?q[(i+n)%n]:q[Math.max(0,Math.min(n-1,i))];p.moveTo(...q[0]);
 for(let i=0;i<(closed?n:n-1);i++){const a=g(i-1),b=g(i),c=g(i+1),d=g(i+2),k=6;p.bezierCurveTo(b[0]+(c[0]-a[0])/k,b[1]+(c[1]-a[1])/k,c[0]-(d[0]-b[0])/k,c[1]-(d[1]-b[1])/k,c[0],c[1])}if(closed)p.closePath();return p}
function samp(P,m=10){const q=P.map(T),n=q.length,g=i=>q[Math.max(0,Math.min(n-1,i))],o=[];for(let i=0;i<n-1;i++)for(let j=0;j<m;j++){const t=j/m,a=g(i-1),b=g(i),c=g(i+1),d=g(i+2),f=k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t);o.push([f(0),f(1)])}o.push(q[n-1]);return o}
// brush line that swells in the middle
function ink(P,w=1,col='#1a0f0d',a=1,t0=.15,t1=.15){if(w<.6)w*=HW;const q=samp(P,w<.6||S<2?4:8),n=q.length,l=[],r=[];q.forEach((p,i)=>{const b=q[Math.min(n-1,i+1)],c=q[Math.max(0,i-1)],dx=b[0]-c[0],dy=b[1]-c[1],h=Math.hypot(dx,dy)||1,t=i/(n-1),k=w/2*Math.min(1,t0+t*4,t1+(1-t)*4);l.push([p[0]-dy/h*k,p[1]+dx/h*k]);r.unshift([p[0]+dy/h*k,p[1]-dx/h*k])});C.save();C.globalAlpha=a;C.fillStyle=col;C.beginPath();l.concat(r).forEach((p,i)=>i?C.lineTo(...p):C.moveTo(...p));C.fill();C.restore()}
const bb=P=>{const q=P.map(T);return[Math.min(...q.map(p=>p[0])),Math.min(...q.map(p=>p[1])),Math.max(...q.map(p=>p[0])),Math.max(...q.map(p=>p[1]))]};
// shade the side of a shape that faces away from (dx,dy)
// Soft shapes are drawn on a small layer. A canvas shadow does the blurring, so this works in every browser.
const FAR=20000,lay=()=>{const c=document.createElement('canvas');return[c,c.getContext('2d')]},[LA,GA]=lay();
function layer(w,h){w=Math.ceil(w);h=Math.ceil(h);if(LA.width<w||LA.height<h){LA.width=Math.max(LA.width,w);LA.height=Math.max(LA.height,h)}GA.setTransform(1,0,0,1,0,0);GA.globalCompositeOperation='source-over';GA.shadowColor='transparent';GA.clearRect(0,0,w+2,h+2);return GA}
function soft(g,p,q,x,y,px,col){g.setTransform(q,0,0,q,-x*q-FAR,-y*q);g.shadowColor=col;g.shadowBlur=px*2;g.shadowOffsetX=FAR;g.shadowOffsetY=0;g.fillStyle='#000';g.fill(p)}
const put=(w,h,x,y,q,a,mode,clip)=>{C.save();if(clip)C.clip(clip);C.globalAlpha=a;C.globalCompositeOperation=mode;C.imageSmoothingEnabled=true;C.drawImage(LA,0,0,Math.ceil(w),Math.ceil(h),x,y,Math.ceil(w)/q,Math.ceil(h)/q);C.restore()};
// shade the side of a shape that faces away from (dx,dy)
function rim(P,dx,dy,bl,col,a,mode='multiply',edge=.8,clip){const b=bb(P),k=5,x=b[0]-k,y=b[1]-k,q=Math.min(S,2.2/Math.min(bl,Math.max(edge,.6))),w=(b[2]-b[0]+2*k)*q,h=(b[3]-b[1]+2*k)*q,g=layer(w,h),p=path(P);
 soft(g,p,q,x,y,edge*q,col);g.globalCompositeOperation='destination-out';soft(g,p,q,x-dx,y-dy,bl*q,'#000');put(w,h,x,y,q,a,mode,clip)}
function blob(P,bl,col,a,mode='multiply',clip){if(bl*S<.9){C.save();if(clip)C.clip(clip);C.globalAlpha=a;C.globalCompositeOperation=mode;C.fillStyle=col;C.fill(path(P));C.restore();return}
 const b=bb(P),k=bl*2.6+1,x=b[0]-k,y=b[1]-k,q=Math.min(S,2.2/bl),w=(b[2]-b[0]+2*k)*q,h=(b[3]-b[1]+2*k)*q,g=layer(w,h);soft(g,path(P),q,x,y,bl*q,col);put(w,h,x,y,q,a,mode,clip)}
const NZ=(()=>{const mk=(n,f)=>{const o=lay()[0],g=(o.width=o.height=n,o.getContext('2d')),d=g.createImageData(n,n);for(let i=0;i<n*n;i++){const c=f();d.data.set(c,i*4)}g.putImageData(d,0,0);return o};
 return{lo:mk(40,()=>{const u=R();return u<.5?[205,70,60,rr(0,120)]:[250,215,150,rr(0,110)]}),mid:mk(110,()=>{const u=R();return u<.5?[90,40,35,rr(0,90)]:[255,235,215,rr(0,90)]}),fine:mk(700,()=>{const v=R()*255;return[v,v,v,255]})}})();
function skinTex(clip,x,y,w,h,k=1,cloth){C.save();C.clip(clip);C.imageSmoothingEnabled=true;C.imageSmoothingQuality='high';C.globalCompositeOperation='soft-light';const t=(n,sz,a)=>{C.globalAlpha=a*k;for(let X=x;X<x+w;X+=sz)for(let Y=y;Y<y+h;Y+=sz)C.drawImage(n,X,Y,sz+.3,sz+.3)};if(!cloth){t(NZ.lo,330,.62);t(NZ.mid,300,.5)};t(NZ.fine,300,.17);C.restore()}
const HIT=lay()[1];
const LP=(t,y)=>{if(y<=t[0][0])return t[0][1];for(let j=1;j<t.length;j++)if(y<t[j][0]){const u=(y-t[j-1][0])/(t[j][0]-t[j-1][0]);return t[j-1][1]+(t[j][1]-t[j-1][1])*u*u*(3-2*u)}return t.at(-1)[1]};
const fill=(P,c)=>{C.fillStyle=c;C.fill(path(P))},m=(P,s)=>P.map(p=>[p[0]*s,p[1]]),both=f=>{f(-1);f(1)};

function fighter(L){L=Object.assign({},L,{face_w:L.f.w,po:{t:(L.po?.t||0)*.35,sw:0,tn:(L.po?.tn||0)*.3,ht:0}});const i=0,id=L.id;ox=PW/2;sd=11+id*97;const PO=L.po||{t:0,sw:0};const K=L.sk,[B,S1,S2,HI]=K,INK=L.ink;
 C.save();C.beginPath();C.rect(0,-40,PW,L.bust?240:PH+40);C.clip();
 const bg=C.createRadialGradient(ox-20,170,20,ox,240,330);bg.addColorStop(0,L.bg[0]);bg.addColorStop(1,L.bg[1]);if(L.bgon){C.fillStyle=bg;C.fillRect(PW*i,0,PW,PH)}
 const b=L.b,lerp=(t,y)=>{for(let j=1;j<t.length;j++)if(y<t[j][0]){const u=Math.max(0,(y-t[j-1][0])/(t[j][0]-t[j-1][0]));return t[j-1][1]+(t[j][1]-t[j-1][1])*u}return t.at(-1)[1]};
 const tw=y=>lerp([[100,b.n],[122,b.n],[138,b.s],[235,b.s],[305,b.w],[352,b.h||b.w],[530,(b.w+1)/2]],y);
 const live=(x,y0)=>{const y=Math.min(y0,1e3);return[x+PO.sw*Math.sin(Math.max(0,Math.min(1,(y-120)/260))*Math.PI),YV(y)+x*(PO.t*Math.max(0,1-Math.max(0,y-150)/200))+.45*Math.sin(x/27+y/70+id)*Math.min(1,Math.max(0,(y-150)/60))]};
 let YV=y=>y<=122?y:122+(y-122)*b.vl;const body=p=>{YV=y=>y<=122?y:122+(y-122)*b.vl;return live(p[0]*tw(p[1]),p[1])};
 const ax=y=>lerp([[140,86],[200,97],[240,101],[285,113],[330,117],[384,116],[465,119]],y);
 const arm=p=>{YV=y=>y<=122?y:y<=396?122+(y-122)*b.vl:122+274*b.vl+(y-396)*b.hs;const s=Math.sign(p[0]),x=Math.abs(p[0]),y=p[1],f=Math.max(0,Math.min(1,(y-205)/45)),A=ax(y),thick=A+(x-A)*(y>380?1+(b.a-1)*.85:b.a)+86*(b.s-1),soft=x*b.s,G=Math.max(0,Math.min(1,(y-396)/22)),X=soft+(thick-soft)*f+(x-A)*.13*G;return live(s*(X+3*G+lerp([[225,0],[256,-3.4],[288,-6.6],[320,-7.2],[354,-4],[384,0],[470,1.5]],y)),y>404?404+(y-404)*1.06:y)};
 // ---------- body base
 WF=body;const TORSO=[[0,84],[-20,85],[-28.5,88],[-29,98],[-31,112],[-36,121],[-52,129],[-72,138.5],[-80,142.5],[-85,152],[-86,172],[-84,205],[-80,236],[-77,250],[-73,266],[-68,284],[-65,302],[-64,318],[-65,335],[-61,362],[0,375]],tor=TORSO.concat(TORSO.slice(1,-1).reverse().map(p=>[-p[0],p[1]]));
 const LG=[];both(s=>{const G=m([[3,470],[70,470],[80,500],[82,530],[81,700],[3,700]],s);fill(G,B);LG.push(G);rim(G,-9,-2,7,S2,.8,'multiply',.3,path(G));ink(m([[80,500],[82,530],[82,600],[81,690]],s),1.15,INK,1,1,1)});
 const ARM=[[62,150],[70,141],[77,141.6],[86,145.3],[99,153],[109,165],[115,181],[117.5,199],[117.8,214],[121.5,234],[126,254],[129.3,271],[132,287],[134.6,303],[136,319],[135.2,336],[132.4,354],[129,370],[126.8,383],[126.5,390],[104,390],[103.4,378],[101.8,362],[99.6,346],[98,330],[97,314],[96,300],[94.4,286],[91,268],[85.6,251],[78,232],[68,205]];
 const ARMR=[[20,150],[60,136],[86,145]].concat(ARM.slice(4,-2),[[78,234],[50,236],[20,232]]);
 const TORR=TORSO.filter(p=>p[1]<140||p[1]>=236).flatMap(p=>p[1]==138.5?[p,[-105,142],[-128,190],[-110,230]]:[p]),torR=TORR.concat(TORR.slice(1,-1).reverse().map(p=>[-p[0],p[1]]));
 fill(tor,B);WF=arm;both(s=>fill(m(ARM,s),B));
 const cw=P=>{let a=0;P.forEach((p,i)=>{const q=P[(i+1)%P.length];a+=p[0]*q[1]-q[0]*p[1]});return a<0?P.slice().reverse():P};
 const SIL=new Path2D();both(s=>SIL.addPath(path(cw(m(ARM,s)))));WF=body;const torP=path(cw(tor));SIL.addPath(torP);LG.forEach(G=>SIL.addPath(path(cw(G))));WF=arm;C.save();C.clip(SIL);
 // ---------- big light: whole figure darker on the right
 WF=body;rim(torR,-13,-3,10,S1,.85,'multiply',.8,torP);blob([[60,150],[100,150],[120,200],[84,236],[70,210]],12,S1,.45);
 blob([[-34,112],[-30,124],[-14,140],[0,146],[16,141],[33,126],[36,108],[0,100]],3,S1,.95);blob([[-30,108],[-20,128],[2,137],[24,131],[36,112],[0,104]],2.2,S2,.75);
 WF=arm;both(s=>{const Z=m(ARMR,s),k=path(m(ARM,s));rim(Z,-7,-2,5,S1,s>0?.95:.8,'multiply',.8,k);rim(Z,-3,-1,2,S2,s>0?.6:.35,'multiply',.8,k);rim(Z,4,3,3.5,HI,.3,'screen',.8,k)});
 // ---------- muscles, painted soft and uneven like real skin
 const D=b.d,H1=L.hl||1;
 const mk=s=>({sh:(P,bl,a,c=S1)=>blob(m(P,s),bl,c,a),hl:(P,bl,a)=>blob(m(P,s),bl,HI,a*H1*(s<0?1.15:.75),'screen')});
 WF=body;both(s=>{const{sh,hl}=mk(s),r=s>0;
  // neck and collarbones
  const SC=m([[23,106],[29,116],[17,132],[6,147],[2,145],[12,126]],s);rim(SC,-3,-1,2.4,S1,.65);hl([[24,112],[18,126],[8,142],[12,130]],1.8,.2);
  sh([[31,118],[38,128],[56,136],[76,143],[58,146],[36,144],[22,134]],3.5,.45);hl([[36,122],[54,130],[76,138],[60,138],[42,132]],2.4,.38);
  sh([[8,151],[30,148],[56,150],[74,157],[56,155],[30,154]],2.4,.75);sh([[12,150],[30,148],[50,150],[30,151.5]],1.1,.3,S2);hl([[7,146.5],[28,142],[56,143.5],[74,149],[56,147],[28,146]],1.3,.5);
  // chest
  if(!L.fem){
  hl([[18,168],[44,160],[64,170],[62,192],[36,198],[16,190]],9,.42);hl([[30,168],[48,164],[58,172],[44,180]],5,.2);
  sh([[80,220],[62,235],[38,240],[14,235],[18,224],[44,229],[66,220]],5.5,.5);
  sh([[84,214],[80,230],[66,242],[48,247],[32,247],[17,242],[30,250],[50,253],[68,250],[80,241]],2.4,.68+.3*D);
  sh([[83,216],[78,232],[63,243],[r?44:48,247],[60,248.5],[77,239]],1.5,.3+.4*D,S2);hl([[70,247],[54,253],[34,252],[36,256],[56,258],[70,252]],2.4,.2);
  sh([[63,153],[72,166],[78,186],[82,208],[84,226],[78,208],[72,188],[64,168]],2.6,.6);sh([[80,204],[84.5,220],[81,236],[77.5,220]],1.5,.65,S2);
  hl([[56,160],[66,176],[72,198],[66,200],[58,180]],4,.16);
  }
  // ribs and side
  for(let k=0;k<4;k++){const y=247+k*11.5,x=74-k*2.6;sh([[x+1,y],[x-10,y+4],[x-20+k*1.5,y+11],[x-17+k,y+14],[x-8,y+9],[x,y+5]],2.3,(.12+D*.62)*(k==3?.6:1));hl([[x,y-4],[x-9,y-1],[x-17,y+5],[x-10,y+2]],2.2,.1+D*.3)}
  // stomach
  sh([[5,249],[19,253],[33,263],[44,280],[51,291],[42,286],[31,271],[17,259]],2.8,.28+.5*D);hl([[16,249],[34,254],[50,268],[43,267],[30,257]],2.6,.2);
  sh([[37,268],[42,290],[r?42:40,314],[36,336],[27,354],[32,336],[36,312],[36,288]],3.2,.3+.55*D);
  (r?[[272,1],[292,.75],[310,.32]]:[[268.5,.9],[290,.85],[312,.25]]).forEach(([y,a],k)=>{sh([[3,y],[14,y+1.8],[27-k,y-.6],[33-k,y-3],[31,y+1.4],[16,y+5],[4,y+3]],1.7,a*D*1.15);hl([[6,y+6],[18,y+6.5],[28,y+3],[26,y+9],[12,y+11]],3,a*D*.6);if(D>.35)sh([[8,y+1.4],[17,y+2.2],[25,y+.4],[17,y+3.4]],.7,a*D*.45,S2)});
  sh([[66,296],[54,314],[56,338],[68,344]],6,.35);sh([[67,326],[58,340],[42,357],[32,365],[45,363],[61,351]],2.8,.35+.4*D);hl([[58,316],[50,330],[42,344],[52,336]],4,.18);
  // nipples
  if(!L.fem){
  blob(m([[47.6,227],[50,223.6],[55,223.4],[57.4,227],[55,230.4],[50,230.2]],s),.9,L.nip,.72);blob(m([[51,226],[52.6,225],[54.2,226],[53.6,228],[51.6,228]],s),.5,S2,.7);blob([[s*52-.9,224.6],[s*52+.6,224.4],[s*52,225.8]],.35,'#fff',.3,'screen')}});
 blob([[-5,158],[5,158],[7,200],[9,238],[0,250],[-9,238],[-7,200]],5,S1,.46);blob([[-1.4,196],[1.6,200],[2.4,236],[0,243],[-2.2,236]],1.8,S1,.5);
 blob([[-3,250],[3,252],[3.4,284],[2.6,316],[-2.6,316],[-3.4,284]],3.4,S1,.4);blob([[-1,253],[1.2,256],[.4,276],[1.6,300],[1,316],[-1,316],[-.6,296],[-1.6,272]],1.1,S1,.25+D*.7);
 blob([[-5,146],[0,154],[5,146],[0,143]],2,S2,.7);
 blob([[-6,317],[0,315],[6,317],[3,319],[-3,319]],1.4,HI,.35,'screen');blob([[-5,321.5],[0,319],[5,321.5],[3,325.4],[0,327],[-3,325.4]],1.1,S2,.85);blob([[-2.6,321],[0,320.2],[2.6,321],[1.4,323.6],[-1.4,323.6]],.5,INK,.75);blob([[-3.5,328],[0,329.5],[3.5,328],[0,331]],1.1,HI,.3,'screen');
 // arms
 WF=arm;both(s=>{const{sh,hl}=mk(s);
  hl([[82,150],[97,158],[106,176],[100,194],[86,184]],7,.5);hl([[88,154],[98,162],[101,174],[92,168]],3.5,.28);
  sh([[82,204],[95,214],[107,222],[117,214],[110,229],[96,224],[85,216]],3,.55);sh([[92,212],[103,220],[112,221],[103,224]],1.4,.3,S2);
  hl([[88,226],[99,229],[104,248],[100,264],[92,254]],4.5,.4);sh([[106,222],[112,238],[116,258],[115,278],[109,264],[107,242]],2.6,.6);sh([[110,236],[114,254],[114,270],[111,256]],1.3,.28,S2);hl([[117,232],[123,250],[126,268],[121,262],[117,246]],2.8,.26);
  // elbow: a shallow hollow on the inside, not a hinge
  sh([[95,276],[103,281],[109,287],[106,295],[99,293],[95.5,286]],2.6,.5);sh([[98,281],[104,285],[106,289],[101,288]],1.1,.22,S2);hl([[100,262],[104.6,264],[105.6,278],[102,278]],1.5,.26);
  // brachioradialis: starts above the elbow outside and winds down to the thumb side
  hl([[117,264],[124,276],[125,296],[119,318],[111,342],[108,336],[112,308],[114,284]],4,.42);
  sh([[112,268],[109,286],[106,306],[103.6,330],[104,352],[107,330],[110,306],[114,284]],2.2,.5);
  // extensors on the outside, long and flat
  sh([[127,276],[127.6,298],[123,322],[116,346],[111,368],[114.6,366],[121,344],[127.6,320],[130.6,298]],2.2,.52);hl([[131,292],[133,312],[130,334],[124,354],[123,344],[128,320],[129.4,300]],2.6,.32);
  sh([[134,318],[131,340],[126,362],[123,376],[127,372],[132,352],[135.4,334]],2.4,.42);
  hl([[98.6,304],[102,306],[101.6,330],[103,352],[100.6,340],[99,322]],1.8,.24);
  // wrist: bone bump and faint tendons
  hl([[121.4,369],[125,368.4],[126,372.4],[122.6,374]],1.1,.42);sh([[120.4,373.4],[124,376],[127,374],[124,378]],1.1,.42);sh([[111,362],[112.4,362],[112.6,384],[111.2,384]],1,.32);sh([[116.4,364],[117.6,364],[117.4,384],[116.2,384]],1,.26);
  if(b.v){const q=(v,a)=>{v=m(v,s);blob(v.concat(v.slice().reverse().map(p=>[p[0]+1.2,p[1]+.4])),.8,S1,b.v*a);blob(v.map(p=>[p[0]-1,p[1]]).concat(v.slice().reverse()),.8,HI,b.v*a*.35,'screen')};
   s>0?q([[108,294],[111,310],[110,326],[114,344],[113,362]],.55):q([[106,300],[109,318],[107,336],[110,352]],.5);q([[97,226],[98.6,240],[96,254],[99,270]],.5)}
 });
 // very light pen lines, only where skin really folds
 WF=body;both(s=>{if(!L.fem)ink(m([[82,212],[80,228],[68,240],[50,246]],s),.75,INK,.42+D*.2,.1,0);ink(m([[14,150],[32,147.6],[52,149.4]],s),.45,INK,.25,0,0)});
 WF=arm;both(s=>{ink(m([[97,283],[101.6,286.4],[106,287]],s),.4,INK,.28,0,0);ink(m([[96,215],[104,221.5],[111,223]],s),.45,INK,.22,0,0)});
 // skin colour, grain, freckles
 WF=p=>p;blob([[-80,150],[80,150],[96,190],[50,206],[-50,206],[-96,190]],16,'#e8887a',.2*(L.red||1));
 skinTex(SIL,ox-160,80,320,460,L.mot);
 for(let k=0;k<(L.fr||60);k++){const x=rr(-125,125),y=130+R()*230,q=rr(.18,.5);blob([[x-q,y],[x,y-q],[x+q,y],[x,y+q]],.12,S2,rr(.15,.5))}[[34,206],[-22,262],[-104,240],[61,158]].forEach(([x,y],k)=>{if((k+id)%2){x+=(id%4)*5;blob([[x-.8,y],[x,y-.8],[x+.8,y],[x,y+.8]],.25,'#4a2418',.75,'source-over')}});
 // ---------- tattoos
 {const tc=L.tc||'#3f4c55',on=(f)=>{C.save();C.globalCompositeOperation='multiply';f();C.restore()};
 // u goes around the arm, v down it, so the art wraps
 const hw=y=>lerp([[140,19],[200,20],[255,20],[285,19],[318,22],[350,19],[388,12]],y),AP=(s,u,v)=>{const y=v+5.5*(1-u*u);return[s*(ax(y)+(y<205?3:0)+Math.sin(u*1.35)*hw(y)*1.03),y]};
 const rose=(map,cx,cy,R0)=>{for(let k=0;k<3;k++){const rr0=R0*(1-k*.3),n=5;for(let j=0;j<n;j++){const a=j/n*6.283+k*.6,q=[];for(let t=0;t<=6;t++){const b=a+t/6*1.55,rad=rr0*(.86+.2*Math.sin(t/6*Math.PI));q.push(map(cx+Math.cos(b)*rad,cy+Math.sin(b)*rad))}ink(q,1.05,tc,.9,.2,.2);blob([map(cx+Math.cos(a+.2)*rr0*.6,cy+Math.sin(a+.2)*rr0*.6),map(cx+Math.cos(a+.2)*rr0*.95,cy+Math.sin(a+.2)*rr0*.95),map(cx+Math.cos(a+.7)*rr0*.7,cy+Math.sin(a+.7)*rr0*.7)],1,tc,.55)}}
  const c=[];for(let t=0;t<9;t++)c.push(map(cx+Math.cos(t*.9)*t*R0*.035,cy+Math.sin(t*.9)*t*R0*.035));ink(c,.9,tc,.95,.3,.2);
  for(let j=0;j<4;j++){const a=.5+j*1.57,p=(d,o)=>map(cx+Math.cos(a)*d-Math.sin(a)*o,cy+Math.sin(a)*d+Math.cos(a)*o);blob([p(R0*.95,0),p(R0*1.35,R0*.28),p(R0*1.85,0),p(R0*1.35,-R0*.28)],.5,tc,.62);ink([p(R0*.95,0),p(R0*1.85,0)],.6,tc,.8,0,0)}};
 const sleeve=(s,kind,y0,y1)=>{WF=arm;C.save();C.clip(path(m(ARM,s)));on(()=>{const P=(u,v)=>AP(s,u,v),ln=(v,w,a)=>ink([-1,-.6,-.2,.2,.6,1].map(u=>P(u,v)),w,tc,a,1,1),bar=(v,h,a)=>blob([-1.05,-.5,0,.5,1.05].map(u=>P(u,v)).concat([1.05,.5,0,-.5,-1.05].map(u=>P(u,v+h))),.4,tc,a);
   if(kind=='poly'){let k=0;for(let y=y0;y<y1;y+=16,k++){bar(y,1.5,.9);const t=k%4;if(t==0)for(let u=-1;u<1;u+=.25)blob([P(u,y+13),P(u+.125,y+3.5),P(u+.25,y+13)],.25,tc,.85);
     else if(t==1)for(let u=-1;u<1.1;u+=.42){ink([P(u-.2,y+13),P(u-.17,y+6),P(u,y+3.5),P(u+.14,y+6.5),P(u+.09,y+10.5),P(u-.04,y+10),P(u-.02,y+7.6)],1.7,tc,.92,.2,0)}
     else if(t==2){bar(y+4,5.6,.7);for(let u=-1;u<1;u+=.16)ink([P(u,y+13),P(u+.08,y+11.2),P(u+.16,y+13)],.8,tc,.85,1,1)}
     else for(let u=-1;u<1;u+=.3)blob([P(u,y+8.5),P(u+.15,y+3.4),P(u+.3,y+8.5),P(u+.15,y+13.4)],.25,tc,u%.6?.8:.5)}}
   else{[[.05,176,13],[-.35,214,10.5],[.42,236,11],[-.25,262,11],[.3,300,11.5],[-.4,330,10],[.35,356,8]].forEach(([u,v,q])=>{if(v>y0&&v<y1)rose((X,Y)=>P(u+X/21,v+Y),0,0,q)});
     for(let k=0;k<26;k++){const u=rr(-1,1),v=rr(y0,y1);blob([P(u-.3,v),P(u,v-6),P(u+.3,v),P(u,v+6)],3,tc,.22)}for(let v=y0+12;v<y1;v+=23)for(let u=-.9;u<1;u+=.6)ink([P(u-.2,v+rr(0,9)),P(u,v-3+rr(0,9)),P(u+.2,v+3+rr(0,9))],.7,tc,.6,0,0)}
   blob([P(-1.1,y0),P(1.1,y0),P(1.1,y1),P(-1.1,y1)],3,tc,.13);bar(y1-1,3.4,.85)});
   C.restore();C.save();C.clip(path(m(ARM,s)));const{hl,sh}=mk(s);hl([[84,154],[97,160],[105,178],[99,194],[87,184]],7,.22);hl([[90,226],[99,229],[104,248],[100,264],[92,254]],4.5,.2);hl([[119,286],[128,292],[131,312],[126,336],[120,316]],4.5,.2);C.restore()};
 const mk=s=>({sh:(P,bl,a)=>blob(m(P,s),bl,S1,a),hl:(P,bl,a)=>blob(m(P,s),bl,HI,a,'screen')});
 const ts=L.ts||[];ts.forEach(t=>{if(t[0]=='sleeve')sleeve(t[1],t[2],t[3]||160,t[4]||370);WF=body;
  if(t[0]=='sun')on(()=>{const X=0,Y=182,p=(a,d)=>[X+Math.cos(a)*d,Y+Math.sin(a)*d*.98];for(let k=0;k<16;k++){const a=k/16*6.283,l=k%2?19:25;blob([p(a-.13,14),p(a-.05,l*.8),p(a,l),p(a+.05,l*.8),p(a+.13,14),p(a,12)],.2,tc,.88);blob([p(a+.14,16.5),p(a+.2,18.5),p(a+.26,16.5),p(a+.2,15)],.2,tc,.8)}[[12,1.1],[9.6,.7]].forEach(([d,w])=>{const q=[];for(let k=0;k<=24;k++)q.push(p(k/24*6.283,d));ink(q,w,tc,.9,1,1)});for(let k=0;k<8;k++){const a=k/8*6.283;ink([p(a,2),p(a+.35,5),p(a,8.4),p(a-.35,5),p(a,2)],.8,tc,.9,.4,.4)}});
  if(t[0]=='chestrose')on(()=>{rose((x,y)=>[t[1]*48+x,190+y],0,0,15);rose((x,y)=>[t[1]*26+x,176+y],0,0,8.5);rose((x,y)=>[t[1]*70+x,176+y],0,0,8.5)});
  if(t[0]=='script'){const q=T(t[2]);C.save();C.globalCompositeOperation='multiply';C.translate(...q);C.rotate(t[4]||0);C.fillStyle=tc;C.globalAlpha=.88;C.font=`italic 700 ${t[3]}px "DejaVu Serif","Times New Roman",serif`;C.textAlign='center';C.fillText(t[1],0,0);C.restore()}
  if(t[0]=='neck')on(()=>{const s=t[1];C.clip(torP);rose((x,y)=>[s*26+x*.7,121+y],0,0,8);})});}
 // ---------- chest hair
 if(L.ch){WF=body;for(let k=0;k<L.ch;k++){const a=rr(-1,1),y=rr(162,238),x=a*(20+30*Math.max(0,Math.sin((y-160)/80*3)))*Math.pow(R(),.55);ink([[x,y],[x+rr(-1.5,1.5),y+2],[x+rr(-2,2),y+4]],.32,L.hc,.35,0,0)}for(let k=0;k<L.ch*.3;k++){const x=rr(-2,2),y=rr(328,362);ink([[x,y],[x+rr(-1.5,1.5),y+3]],.32,L.hc,.4,0,0)}}
 C.restore();
 // ---------- outline
 WF=body;both(s=>{const w=s>0?1.25:.9;ink(m([[28.8,90],[29,98],[31,112],[36,121],[52,129],[72,138],[78,141]],s),w,INK,1,.3,1);ink(m([[79,236],[77,250],[73,266],[68,284],[65,302],[64,318],[65,335],[67,352]],s),w,INK,1,.2,.5)});
 WF=arm;both(s=>{const w=s>0?1.25:.9;ink(m([[75,139.8],[86,145],[99,153],[109,165],[115,181],[117.5,199],[117.8,214],[121.5,234],[126,254],[129.3,271],[132,287],[134.6,303],[136,319],[135.2,336],[132.4,354],[129,370],[126.8,383],[126.5,390]],s),w,INK,1,1,.6);ink(m([[79.6,229],[81,238],[85.6,251],[91,268],[94.4,286],[96,300],[97,314],[98,330],[99.6,346],[101.8,362],[103.4,378],[104,390]],s),w,INK,1,0,.6)});
 // ---------- fight top for women
 if(L.fem){WF=body;const[t1,t2]=L.top,h=[[33,108],[47,108],[49,146],[56,170],[66,190],[78,206],[80,226],[79,243],[75,259]],nk=[[33,108],[31.4,148],[22,165],[0,171]],TP=h.concat([[38,263],[0,264],[-38,263]],h.slice().reverse().map(p=>[-p[0],p[1]]),nk.slice(1,-1).map(p=>[-p[0],p[1]]),[[0,171]],nk.slice(1,-1).reverse()),tp=path(TP);
  blob(TP.map(p=>[p[0],p[1]+2.5]),2,S2,.5,'multiply',SIL);C.save();C.clip(SIL);fill(TP,t1);C.restore();C.save();C.clip(tp);both(s=>{blob(m([[64,190],[78,206],[80,240],[72,246],[70,214]],s),4,'#1a1526',s>0?.55:.35);blob(m([[14,236],[34,246],[58,246],[76,234],[72,250],[40,254],[12,250]],s),4,'#1a1526',.42);blob(m([[22,186],[44,182],[58,198],[52,218],[30,218]],s),9,'#fff',s<0?.2:.11,'screen');ink(m([[36,240],[52,243],[66,238]],s),1.4,'#1a1526',.22,0,0)});
  blob([[-6,176],[6,176],[5,240],[-5,240]],6,'#1a1526',.32);fill([[-80,249],[0,254],[80,249],[78,264],[0,268],[-78,264]],t2);blob([[-80,248],[0,253],[80,248],[80,252],[0,256.5],[-80,252]],1,'#000',.4);skinTex(tp,ox-90,130,190,150,1,1);C.restore();
  C.save();C.clip(SIL);rim(TP,-7,-2,5,'#1a1526',.5,'multiply',.8,SIL);ink(TP.concat([TP[0]]),.95,INK,1,1,1);both(s=>ink(m([[35.4,112],[33.4,149],[23.4,167],[0,173.4]],s),.5,t2,.8,1,1));C.restore();
  const q=T([0,259.4]);C.save();C.translate(...q);C.fillStyle=L.toptx||'#f3efe6';C.font='italic 900 6.6px Arial Black,Arial';C.textAlign='center';C.textBaseline='middle';C.fillText('UNDERCARD',0,.4);C.restore()}
 if(!L.bust){
 // ---------- shorts
 WF=body;const [c1,c2,c3]=L.sh,SH=[[-60,364],[-68,372],[-73,386],[-82,418],[-90,452],[-97,486],[-100,510],[-80,519],[-50,525],[-18,526],[-9,508],[0,488],[9,508],[18,526],[50,525],[80,519],[100,510],[97,486],[90,452],[82,418],[73,386],[68,372],[60,364],[0,366]];
 blob([[-98,512],[-60,530],[-14,531],[0,500],[14,531],[60,530],[98,512],[98,530],[60,540],[14,541],[-14,541],[-60,540],[-98,528]],2,S2,.8,'multiply',SIL);
 fill(SH,c1);const sh=path(SH);C.save();C.clip(sh);if(L.pat=='shard')for(let k=0;k<95;k++){const x=rr(-104,104),y=rr(376,530),q=rr(5,15);C.fillStyle=[c2,c3,c1][k%3];C.globalAlpha=.9;C.beginPath();C.moveTo(...T([x-q,y+rr(-4,4)]));C.lineTo(...T([x+rr(-5,5),y-q]));C.lineTo(...T([x+q,y+rr(-3,3)]));C.lineTo(...T([x+rr(-6,6),y+q*1.1]));C.fill();C.globalAlpha=1}else if(L.pat=='camo')for(let k=0;k<46;k++){const x=rr(-104,104),y=rr(376,530),q=rr(8,17);fill([0,1,2,3,4,5,6].map(j=>[x+Math.cos(j*.9)*q*rr(.5,1.25),y+Math.sin(j*.9)*q*rr(.35,.8)]),[c2,c3][k%2])}else if(L.pat=='half'){fill([[0,370],[110,370],[112,535],[0,535]],c2)}else if(L.pat=='stripe')for(let k=-4;k<9;k++){fill([[-120,376+k*22],[120,336+k*22],[120,342+k*22],[-120,383+k*22]],k%2?c2:c3)}else if(L.pat=='plain'){}else both(s=>{fill(m([[70,376],[76,376],[104,520],[74,524],[82,470],[78,420]],s),c2);ink(m([[69,380],[77,420],[80,470],[73,524]],s),1.6,c3,1,1,1)});
 const F='#5a5570';const fo=(P,w,a=.7)=>{const q=P.concat(P.slice(1,-1).reverse().map(p=>[p[0]+w,p[1]+w*.6]));blob(q,1.5,F,a);blob(P.concat(P.slice(1,-1).reverse().map(p=>[p[0]-w*1.3,p[1]-w*.5])),2.6,'#fff',a*.2,'screen')};
 const J=(id%3)*3;[[[-3,396],[-14,420-J],[-32,440],[-52,448]],[[4,400],[20,424],[30,446+J],[36,470]],[[-60,388],[-56,420],[-64,456],[-70,500]],[[58,386],[62,410+J],[56,444],[60,482]],[[-2,446],[-18,466],[-40,474+J],[-66,470]],[[3,462],[22,474],[48,470-J],[70,476]],[[-30,484],[-38,500],[-36,522]],[[34,488],[28,504],[36,524]],[[-34,390],[-36,408],[-30,428+J]],[[38,392],[34,406],[40,424]]].forEach((f,k)=>fo(f,3+(k%3)*1.6,k<6?.75:.55));
 [[[-46,396],[-40,440],[-46,480],[-54,440]],[[44,402],[50,440],[46,480],[38,444]],[[-22,476],[-14,500],[-20,516],[-28,500]]].forEach(f=>blob(f,6,'#fff',.13,'screen'));
 C.restore();rim(SH,-14,-3,9,F,.75);rim(SH,-4,-2,2.4,'#302c42',.5);
 ink([[0,392],[1,430],[0,470],[0,488]],.7,INK,.7,.2,.4);both(s=>{ink(m([[92,496],[70,508],[40,515],[16,516]],s),.6,INK,.4,0,0);ink(m([[90,502],[70,513.5],[40,520],[17,521]],s),.35,INK,.4,0,0)});
 skinTex(sh,ox-110,340,220,200,1.1,1);
 const oS=SH.slice(1,-2);ink(oS,1.2,INK,1,1,1);
 const WB=[[-67.5,350],[-50,354],[-25,357],[0,358],[25,357],[50,354],[67.5,350],[69,363],[71,376],[50,381],[25,384],[0,385],[-25,384],[-50,381],[-71,376],[-69,363]];
 blob([[-68,342],[0,349],[68,342],[68,352],[0,358],[-68,352]],2,S2,.75,'multiply',SIL);fill(WB,'#17161c');rim(WB,8,6,5,'#6d6b80',.4,'screen');rim(WB,-9,-3,5,'#000',.6);ink(WB.concat([WB[0]]),.9,INK,1,1,1);
 C.save();C.translate(...T([0,371]));C.fillStyle='#f3efe6';C.font='italic 900 10.5px Arial Black,Arial';C.textAlign='center';C.textBaseline='middle';C.fillText('UNDERCARD',0,.5);C.restore();
 // ---------- gloves and fingers
 WF=arm;const tube=(P,W)=>{const l=[],q=[],n=P.length;let d;P.forEach((p,k)=>{const a=P[Math.max(0,k-1)],c=P[Math.min(n-1,k+1)],h=Math.hypot(c[0]-a[0],c[1]-a[1]);d=[(c[0]-a[0])/h,(c[1]-a[1])/h];l.push([p[0]-d[1]*W[k]/2,p[1]+d[0]*W[k]/2]);q.unshift([p[0]+d[1]*W[k]/2,p[1]-d[0]*W[k]/2])});const e=P[n-1],w=W[n-1];return l.concat([[e[0]+d[0]*w*.42,e[1]+d[1]*w*.42]],q)};
 both(s=>{const g=L.gl,LE=g[0],SH='#050508',GL='#c9ccdb';
  const skinPart=(P,o=.85)=>{fill(P,B);rim(P,-2.6,-1.4,2,S1,1);rim(P,-1.1,-.7,.9,S2,.6);rim(P,2.2,1.8,1.7,HI,.42,'screen');blob(P,1,'#d9705c',.14*(L.red||1));skinTex(path(P),ox+Math.min(...P.map(p=>p[0]))-6,398,60,80,L.mot);ink(P.concat([P[0]]),o,INK,.95,1,1)};
  const FG=[{c:[[135,434],[134.4,445],[132.6,452.4],[131,455.4]],w:[10.6,10.2,9,8]},{c:[[106.4,436],[105.4,447],[105.8,456],[106.8,459.6]],w:[11,10.6,9.6,8.7]},{c:[[126,436],[125.6,448],[124.2,457.4],[123.2,460.6]],w:[10.8,10.6,9.4,8.5]},{c:[[116.2,437],[115.8,449],[115.4,459.4],[115.5,462.6]],w:[11,10.8,9.8,8.9]}];
  const SIL2=P=>path(P);
  const leather=(P,o=1)=>{fill(P,LE);rim(P,-4,-2.4,3,SH,.8);rim(P,-1.4,-1,1.1,SH,.55);rim(P,2.4,2.8,2,GL,.34,'screen');if(L.lg)rim(P,-3,-2,2.4,SH,.25);skinTex(path(P),ox+Math.min(...P.map(p=>p[0]))-4,372,64,80,.9,1);ink(P.concat([P[0]]),o,INK,.95,1,1)};
  // thumb, resting against the fist
  const TH=tube([[101.5,420],[96,427],[93.4,436],[94.6,445],[97.4,450.6]],[9,11.4,10.8,9.6,7.6]);skinPart(m(TH,s));
  [[437],[438.6]].forEach(([y],k)=>ink(m([[89.6,y],[93,y+.8],[96.6,y+.2]],s),.45,INK,.42-k*.12,0,0));
  const tn=m([[92,443.4],[94.2,442.2],[96.6,445],[98,450],[96,452],[93.6,449]],s);fill(tn,L.nl);rim(tn,-1,-.8,.8,S1,.7);blob(m([[92.9,444.6],[94,444],[95.4,448],[94.4,448]],s),.3,'#fff',.45,'screen');ink(tn.concat([tn[0]]),.35,INK,.55,1,1);
  // only the fingertips show, curled under
  FG.forEach(f=>{const P=m(tube(f.c,f.w),s);skinPart(P,.8);const cp=path(P),[a,b2,e,t]=f.c,w=f.w[2];
   blob(m([[e[0]-w*.4,e[1]-2],[e[0]+w*.4,e[1]-2],[e[0]+w*.3,e[1]+2],[e[0]-w*.3,e[1]+2]],s),1.2,'#d0604c',.28*(L.red||1),'multiply',cp);[0,1.4].forEach((o,k)=>ink(m([[e[0]-w*.3,e[1]+o],[e[0],e[1]+o+.6],[e[0]+w*.3,e[1]+o]],s),.4,INK,.45-k*.15,0,0));
   blob(m([[t[0]-5,t[1]+.6],[t[0]+5,t[1]+.6],[t[0]+4,t[1]+5],[t[0]-4,t[1]+5]],s),1.4,S2,.8,'multiply',cp);blob(m([[b2[0]-6,b2[1]+1],[b2[0]+6,b2[1]+1],[e[0]+6,e[1]-1.4],[e[0]-6,e[1]-1.4]],s),1.5,S2,.9,'multiply',cp)});
  // padded finger sleeves, side by side
  FG.forEach(f=>{const[a,b2,e]=f.c,E=[b2[0]+(e[0]-b2[0])*.62,b2[1]+(e[1]-b2[1])*.62],P=tube([[a[0],a[1]-4],a,b2,E],[f.w[0]+1,f.w[0]+1,f.w[1]+1,f.w[2]+2]);const q=m(P,s);leather(q,.85);rim(q,2,1,1.6,GL,.2,'screen');blob(m([[a[0]-3,a[1]+3],[a[0]-.6,a[1]+3],[E[0]-.8,E[1]-1],[E[0]-3,E[1]-1]],s),1.3,GL,.3,'screen',path(q));ink(m([[E[0]-4.6,E[1]+1.4],[E[0],E[1]+2.8],[E[0]+4.6,E[1]+1.4]],s),.6,g[1],.55,.2,.2)});
  // one-piece glove body running straight out of the wrist
  leather(m([[104,400],[98.6,407],[92.4,416],[88,427.4],[92.6,431],[99.6,432],[105,424],[108,410]],s),.85);ink(m([[89.4,426.4],[93.4,429.4],[99,430.4]],s),.6,g[1],.55,.2,.2);
  const GB=m([[101.6,398],[117,400],[133.6,398],[137.4,405],[141,415],[142.4,427],[140.6,437],[128,441],[114,442],[101.4,439.6],[99.4,428],[100,414]],s);leather(GB,.95);
  ink(m([[106,408],[103.6,420],[102.6,437]],s),.6,'#000',.7,0,0);ink(m([[106.8,408],[104.4,420],[103.4,437]],s),.5,GL,.28,0,0);
  const KP=m([[108.6,414.4],[122,412.6],[135,413.6],[140,419.6],[141.4,429],[138.6,438],[124,442],[109,441.6],[105,434],[105.2,421]],s);blob(KP.map(p=>[p[0],p[1]+1.4]),1.6,'#000',.55,'multiply',SIL2(GB));leather(KP,.85);rim(KP,1.6,5,2,GL,.4,'screen');blob(m([[106,435],[124,437],[141,433],[139,442],[123,444],[106,443]],s),2.4,SH,.5,'multiply',path(KP));
  [[110.8],[120.8],[130.6]].forEach(([x])=>ink(m([[x,433],[x-.1,441]],s),.8,'#000',.65,0,.3));
  const txt=(t,x,y,z,r0)=>{const p=T([s*x,y]);C.save();C.translate(...p);C.rotate(r0*s);C.scale(1.14,1);C.fillStyle=g[1];C.globalAlpha=.93;C.font=`italic 900 ${z}px Arial Black,Arial`;C.textAlign='center';C.textBaseline='middle';C.fillText(t,0,0);C.restore()};txt('UC',123.4,424.6,11.4,-.03);
  // snug wrist strap: same width as the glove, tight on the forearm
  const CF=m([[102.4,377],[115,378.6],[128,376.4],[130.4,382],[132.6,392],[134.6,401],[132.6,405.6],[118,407.8],[103.4,406],[100.6,401],[100.6,391],[101,382]],s);blob(m([[101,370],[130,369],[131,379],[101,380]],s),1.3,S2,.4,'multiply',SIL);blob(m([[101,404],[134,403.4],[136,410],[118,412.4],[101,411]],s),1.6,'#000',.7,'multiply',SIL2(GB));leather(CF,.9);
  ink(m([[111,378.4],[112.4,392],[111.6,407]],s),.8,'#000',.8,1,1);ink(m([[112,378.4],[113.4,392],[112.6,407]],s),.5,GL,.35,0,0);
  [[384,1],[399.6,-1]].forEach(([y])=>ink(m([[101.4,y],[117,y+1.6],[132.4,y-.6]],s),.4,'#000',.6,0,0));for(let y=382;y<404;y+=2.6)ink(m([[109.4,y],[109.6,y+1.4]],s),.45,g[1],.65,1,1);
  txt('UC',122.6,392.4,8.4,-.02);
 });
 }
 hairTail(L,INK);
 head(L,B,S1,S2,HI,INK);
 C.restore();}

function head(L,B,S1,S2,HI,INK){const f=L.f,PO=L.po||{t:0,sw:0};
 WF=p=>{let[x,y]=p;const a=Math.max(0,(y-78)/49);const mid=Math.max(0,1-(x/34)**2),ns=Math.abs(x)<12&&y>60&&y<97?(1-(x/12)**2)*Math.sin((y-60)/37*Math.PI):0;x*=f.w*LP([[30,f.fw],[54,f.fw],[74,f.ck],[90,(f.ck+f.j)/2],[108,f.j],[127,f.j*f.cn]],y);
  x*=1+(f.mw-1)*Math.exp(-(((y-103)/6)**2))*Math.max(0,1-Math.abs(x)/30);if(y>66&&y<127){const q=66+26*f.nl;y=y<92?66+(y-66)*f.nl:q+(y-92)*(127-q)/35}if(y>78)y=78+(y-78)*f.ch;if(f.mc)y-=f.mc*Math.pow(Math.min(1.4,Math.abs(p[0])/11),2)*Math.exp(-(((p[1]-103)/7)**2));x+=(PO.tn||0)*mid*(.75+.25*a)+(PO.tn||0)*.4*ns+(f.nb||0)*ns*Math.sin((y-66)/9);const h=PO.ht||0,hd=L.b.hd;x*=hd;y=120+(y-120)*hd;return[x-(y-104)*h,y+x*h]};
 hairBack(L,INK);
 // ears
 const WE=WF;if(L.fem)WF=p=>WE([Math.sign(p[0])*(30.5+(Math.abs(p[0])-30.5)*.72),75+(p[1]-75)*.84]);
 both(s=>{const E=m([[30,63],[33.5,60.5],[37,62],[38.6,68],[37.6,76],[35.4,84],[32.6,89],[30,87]],s);fill(E,B);rim(E,-3,-2,2,S1,.9);blob(m([[32.6,66],[35.4,65],[36.4,69],[35,77],[32.8,82],[33.4,74]],s),.8,S2,.75);blob(m([[33.6,70],[34.8,70],[34.4,76],[33.4,77]],s),.6,HI,.4,'screen');if(L.caul){blob(m([[33,64],[37.4,66],[37,72],[33,73]],s),1,HI,.4,'screen');blob(m([[33,73],[37,72.5],[36,75.4],[33,75.6]],s),.7,S2,.8);blob(m([[32.4,77],[36,76],[35,82],[32.6,83]],s),1,'#d86a5a',.45)}ink(E,.95,INK,1,.4,.3);ink(m([[32.6,66.5],[35,65],[36.2,69],[34.8,77],[33,82]],s),.5,INK,.4,0,0)});
 WF=WE;
 const H=[[0,18],[13,19.5],[24,26],[31,38],[33,52],[32.4,66],[31.4,80],[30.6,93],[28.4,106],[21.4,118],[11.5,125.6],[0,127]],HD=H.concat(H.slice(1,-1).reverse().map(p=>[-p[0],p[1]]));fill(HD,B);const hp=path(HD),cl=hp;
 // planes of the face
 rim(HD,-9,-2,6,S1,.95,'multiply',.4,cl);rim(HD,-4,-1,2.6,S2,.6,'multiply',.4,cl);rim(HD,5,0,4,S1,.4,'multiply',.4,cl);
 const Q=(P,bl,c,a,md)=>blob(P,bl,c,a,md,cl);
 Q([[-22,36],[-6,33],[8,35],[12,46],[0,52],[-18,52]],5,HI,.36,'screen');
 both(s=>{Q(m([[29,80],[22,84],[15,94],[15,104],[20,114],[27,106],[31,92]],s),3.2,S1,(s>0?.8:.6)*f.hol);Q(m([[31,42],[27,48],[27,58],[31,64]],s),2.4,S1,.6);
  Q(m([[4,59],[9,60.5],[24,61],[27,65],[22,71.5],[13,72.5],[7,71],[4.5,68]],s),1.9,S1,.85);Q(m([[4,59.5],[9,61],[9.5,65],[6,71],[4,68]],s),1.2,S2,s>0?.75:.55);
  Q(m([[12,75],[20,75],[27,72],[28,79],[20,83],[12,80]],s),2.6,HI,s<0?.42:.2,'screen');Q(m([[9,73.5],[15,75.6],[22,74],[16,77.4],[10,76]],s),.9,S1,.5)});
 Q([[-22,84],[-14,82],[-12,90],[-18,94]],4,'#e2705c',.22);Q([[14,82],[22,84],[18,94],[12,90]],4,'#e2705c',.22);
 // eyes
 const W0=WF,etl=f.et||0;WF=p=>{const ax=Math.abs(p[0]),y=p[1];const g=Math.max(0,1-Math.abs(y-67)/13),sx=Math.sign(p[0]),k=1+(f.es-1)*Math.min(1,g*1.6);return W0([sx*(15+(ax-15)*k),67+(y-67)*k-(y>60&&y<76?etl*(ax-13)/8*Math.max(0,1-Math.abs(y-67)/9):0)])};
 both(s=>{const sh2=(P,bl,a,c=S2)=>blob(m(P,s),bl,c,a,'multiply',cl),e=f.e,X=x=>x+f.ex,tl=f.et||0,EY=m([[X(-6.6),67.8],[X(-3.6),65.7-e],[X(.4),64.9-e],[X(4.2),65.6-e*.6],[X(6.8),67],[X(3.6),69.2],[X(-.4),69.9],[X(-4),69.3]].map(p=>[15+p[0],p[1]]),s);
  fill(EY,L.wh||'#c9bdb4');const ec=path(EY);C.save();C.clip(ec);const o=T([s*X(15.1)-.2,67]);const ci=(r,c,a=1)=>{r*=f.es;C.globalAlpha=a;C.fillStyle=c;C.beginPath();C.arc(o[0],o[1],r,0,7);C.fill();C.globalAlpha=1};ci(3.6,'#1b1310');ci(3.15,L.eye[0]);C.save();C.beginPath();C.arc(o[0],o[1]+1.4,2.3,0,7);C.clip();ci(2.9,L.eye[1]);C.restore();ci(1.45,'#080505');C.fillStyle='#fff';C.beginPath();C.arc(o[0]-1.1,o[1]-1.3,.62,0,7);C.fill();C.restore();
  blob(m([[X(7),66.5],[X(11),62.6],[X(16),61.8],[X(21),64],[X(22.4),67],[X(18),66],[X(12),65.6]],s),.9,'#4a2e2a',.85,'multiply',ec);
  ink(m([[X(8),68],[X(11.2),65.8-e],[X(15.4),64.8-e],[X(19.4),65.5-e*.6],[X(22.8),67.6]],s),L.fem?1.5:1.15,INK,.95,.2,.3);if(L.fem)ink(m([[X(19),65.4-e],[X(22.4),66.2],[X(24.2),65]],s),.95,INK,.95,.8,.05);ink(m([[X(9.5),69],[X(14),70.6],[X(18.5),69.9],[X(21.6),67.6]],s),.4,INK,.45,0,.2);
  ink(m([[X(8.6),66],[X(12),63.7-e],[X(16),62.9-e],[X(20.4),63.8-e],[X(24),66.4]],s),.5,INK,.5,0,.1);ink(m([[X(9),72.6],[X(13),74.6],[X(18),74.4]],s),.4,INK,.18,0,0);sh2([[X(8),71.4],[X(14),73.6],[X(21),71.6],[X(15),75]],1.3,.5);
  blob(m([[X(8.2),67.2],[X(9.6),67],[X(9.2),68.4],[X(8.3),68.3]],s),.25,'#d98a80',.9,'multiply');
  sh2([[X(6),61],[X(14),60],[X(24),61.5],[X(25),64.6],[X(16),62.6],[X(9),64.4],[X(6),66]],1.4,L.fem?.3:.7);
  // brows made of hairs
  const BR=t=>[X((L.fem?7.4:6.2)+t*(L.fem?15.6:20.5)),62.1-Math.sin(Math.min(1,t*1.35)*Math.PI*.6)*(L.fem?3.9:3.1)+t*t*2.2-f.by+f.ba*(.5-t)*3.4],bh=t=>(t<.12?.75+t*2:1.05-(t-.12)*.85)*f.bt;
  blob(m([0,.2,.45,.7,1].map(t=>[BR(t)[0],BR(t)[1]-bh(t)*1.3]).concat([1,.7,.45,.2,0].map(t=>[BR(t)[0],BR(t)[1]+bh(t)*1.3])),s),.6,L.brc||L.hc,.62);
  for(let k=0;k<210*HN;k++){const t=R(),p=BR(t),h=bh(t),y=p[1]+rr(-1.5,1.5)*h,l=rr(2,3.4)*(L.fem?.7:1);ink(m([[p[0]-.6,y+.7],[p[0]+l*.55,y-.35-(1-t)*1],[p[0]+l,y-.1+t*.9]],s),.32,L.brc||L.hc,.8,.2,0)}});
 WF=W0;
 // nose
 const n=f.n;Q([[2.4,60],[5,68],[5.8,78],[9.4*n,86],[9*n,91],[5,92],[4,85],[2.8,76]],2.2,S1,.85);Q([[-3,62],[-5.4*n,80],[-9.4*n,87],[-6.5*n,85],[-3.8,76]],1.4,S1,.5);Q([[-1.8,62],[1,62],[1.4,78],[2.4,85],[-2.6,86],[-2,76]],1.1,HI,.55,'screen');Q([[-2.6,83],[0,81.5],[2,83.5],[.4,86.6],[-2,86.4]],.9,'#fff',.16,'screen');
 Q([[-8*n,91],[-4,92],[0,93.6],[4,92],[8.5*n,90.5],[7,96],[2,98],[-4,96]],1.3,S1,.95);both(s=>{blob(m([[2.2,91.7],[4.6*n,90.2],[6.6*n,91],[5*n,92.4],[3,92.8]],s),.5,'#2a0f0c',.8);ink(m([[7.6*n,84.6],[9.7*n,87.4],[9.1*n,91],[7*n,91.6]],s),.6,INK,s>0?.5:.32,0,0);Q(m([[7*n,84],[10.4*n,86.5],[10*n,91],[8*n,92.4],[8.6*n,88]],s),1.1,S1,.8)});ink([[-5*n,92],[-2.4,92.6],[0,93.8],[2.4,92.6],[5*n,92]],.5,INK,.4,0,0);
 // folds
 both(s=>{ink(m([[11*n,88],[14.5,94],[16,100]],s),.5,INK,L.fem?.03:s>0?.2:.12,0,0);Q(m([[10.5*n,88],[14.5,93],[16.5,101],[13,96]],s),1.2,S1,L.fem?.18:.6)});Q([[-1.6,94],[1.6,94],[2.2,98],[-2.2,98]],.7,S1,.7);
 skinTex(hp,ox-45,10,90,125,L.mot);for(let k=0;k<(L.fr||0)*.5;k++){const x=rr(-26,26),y=rr(66,96),q=rr(.15,.32);Q([[x-q,y],[x,y-q],[x+q,y],[x,y+q]],.1,S2,rr(.15,.45))}
 if(L.age){[36.6,41,45.6].forEach((y,k)=>{ink([[-17,y+1.4],[-6,y],[7,y+.4],[18,y+1.6]],.5,S2,.55*L.age,0,0)});both(s=>{ink(m([[25,65],[28.6,63.4]],s),.4,INK,.35*L.age,0,0);ink(m([[25,67.6],[29,68.4]],s),.4,INK,.35*L.age,0,0);ink(m([[10.6,88],[14.6,94],[16.6,101]],s),.7,S2,.7*L.age,0,0)})}
 // beard under lips
 if(L.bd){const d=L.bd,hw=y=>{for(let i=1;i<H.length;i++)if(y<H[i][1])return H[i-1][0]+(H[i][0]-H[i-1][0])*(y-H[i-1][1])/(H[i][1]-H[i-1][1]);return 0},inside=(x,y)=>{const ax=Math.abs(x);if(y<62||y>126.4||ax>hw(y)-.6+(d.len||0)*.5)return 0;if(d.only=='mu')return y>94.2+ax*.1&&y<99.8+(ax>9?(ax-9)*1.5:0)&&ax<15.5?1:0;if(d.only=='strap')return y>74&&ax>hw(y)-4.4?1:(y>116&&ax<14?1:0);if(d.go)return ((y>94.4&&y<99.4&&ax<14.5)||(ax>12.4&&ax<16.6&&y>96&&y<112)||(y>108.6&&ax<15.6))?1:0;const side=ax>hw(y)-5?1:0,cheek=y>(ax>22?86-(ax-22)*2.6:96-(ax-14)*1.1)&&ax>12.6?1:0,chin=y>109.5?1:0,mu=(d.mu&&y>94.4+ax*.16&&y<99.4+(ax>8?(ax-8)*.55:0)&&ax<14.5)?1:0,soul=ax<3.4&&y>107?.9:0;let v=Math.max(side*(d.sb??1),cheek*(d.ck??1),chin,mu,soul);return v};
  C.save();if(!d.len)C.clip(cl);const ext=d.len||0;
  const BP=[[-32,70],[-28.5,74],[-27,86],[-20,93],[-15,98],[-13.5,108],[-7,110.5],[0,109.5],[7,110.5],[13.5,108],[15,98],[20,93],[27,86],[28.5,74],[32,70],[31.4,84],[30.4,96],[27.6,108],[20,120],[10,127],[0,129],[-10,127],[-20,120],[-27.6,108],[-30.4,96],[-31.4,84]];
  if(d.only=='mu')blob([[-16,102],[-14,97.4],[-7,94.8],[0,95.6],[7,94.8],[14,97.4],[16,102],[13,101.6],[6,98.8],[0,99.2],[-6,98.8],[-13,101.6]],.9,L.hc,d.o);else if(d.only=='strap')both(s=>blob(m([[32,72],[28.6,76],[27,94],[23,108],[13,118],[0,119],[0,129],[12,127],[24,117],[30,102]],s),1.2,L.hc,d.o));else if(!d.go){const X=BP.map(([x,y])=>[x*(y>90?1+Math.min(ext,4)*.012-(y>108?ext*.004:0):1),y>100?y+(y-100)/28*ext:y]);blob(X,1.6,L.hc,d.o)}else blob([[-15,97],[-8,95],[0,95.4],[8,95],[15,97],[15.5,108],[13,122],[0,128+ext],[-13,122],[-15.5,108],[-12.6,103],[-12.5,110],[0,110],[12.5,110],[12.6,103]],1.3,L.hc,d.o);
  if(d.mu&&!d.go&&!d.only)blob([[-15,99],[-8,95.6],[0,96],[8,95.6],[15,99],[13,101],[6,98.6],[0,99.4],[-6,98.6],[-13,101]],1,L.hc,d.o*.95);
  for(let k=0;k<d.n*HN;k++){const x=rr(-32,32),y=rr(64,129),v=inside(x,y);if(R()>v)continue;const l=d.l*rr(.6,1.2),Y=y>100?y+(y-100)/28*ext:y,dir=x*.012+rr(-.25,.25);ink([[x,Y],[x+dir*l*.6,Y+l*.6],[x+dir*l*1.4+rr(-.3,.3),Y+l]],d.w,R()<.16&&d.hi?d.hi:L.hc,d.a,.3,0)}C.restore()}
 // mouth
 const lp=f.lp,UL=[[-12.6,103],[-7,100.6-lp*.5],[-2.6,99-lp],[0,99.9-lp],[2.6,99-lp],[7,100.6-lp*.5],[12.6,103],[6,103.2],[0,103.5],[-6,103.2]],LL=[[-11.4,103.2],[-5,103.2],[0,103.6],[5,103.2],[11.4,103.2],[7.6,106.8+lp],[0,108.4+lp],[-7.6,106.8+lp]];
 blob(UL,.55,L.lip[0],.92,'source-over');blob(LL,.7,L.lip[1],.85,'source-over');blob(LL,.4,S1,.25);blob([[-7,104.6],[-1,105],[3,104.8],[0,107],[-5,106.4]],.8,'#fff',.22,'screen');ink([[-13.4,102.6],[-7,103],[-3,103.1],[0,103.55],[3,103.1],[7,103],[13,102.8]],.85,INK,.9,.1,.1);ink([[-7,100.4-lp*.5],[-2.6,98.9-lp],[0,99.8-lp],[2.6,98.9-lp],[7,100.4-lp*.5]],.35,INK,.15,0,0);Q([[-7,109+lp],[0,110.2+lp],[7,109+lp],[4,112+lp],[-4,112+lp]],.9,S1,.95);ink([[-5,108.9+lp],[0,109.6+lp],[5,108.9+lp]],.45,INK,.2,0,0);both(s=>Q(m([[12.4,101],[15,102.6],[13.4,105]],s),.8,S1,.8));
 if(!L.bd||L.bd.o<.4)Q([[-6,115],[0,113.6],[5,115],[3,120],[-4,120]],2,HI,.22,'screen');
 // forehead
 ink([[-14,45.5],[-4,44.2],[8,44.6],[16,46]],.4,INK,L.fem?0:.12,0,0);if(!L.fem)Q([[-3.4,55],[-1.8,55],[-1.6,61],[-3,61]],.9,S1,.7);if(!L.fem)Q([[2,55],[3.6,55],[3.2,61],[1.8,61]],.9,S1,.8);Q([[-9,97.4],[-13,103],[-11,109],[-8,110],[-13,107]],1.6,S1,.4);
 Q([[-26,74],[-16,79],[-13,88],[-22,88]],5,'#e06a5a',.3*(L.red||1));Q([[26,74],[16,79],[13,88],[22,88]],5,'#e06a5a',.3*(L.red||1));Q([[-6*n,82],[6*n,82],[7*n,90],[-7*n,90]],3,'#e06a5a',.28*(L.red||1));Q([[-14,38],[0,36],[4,42],[-12,44]],3,'#fff',.1,'screen');Q([[-25,74],[-17,76],[-20,79],[-25,78]],1.6,'#fff',.14,'screen');
 if(L.shiner){const s=L.shiner;Q(m([[7,66],[16,63],[25,67],[23,76],[14,78],[7,74]],s),2.4,'#7d4a78',.75);Q(m([[9,71],[16,71],[23,71],[18,75],[11,74.6]],s),1.2,'#4b2348',.6)}if(L.cut){Q([[-24,82],[-17,87],[-16.4,86],[-23.4,81]],.35,'#7a1f1a',.8,'source-over')}if(L.scar==2){Q([[16,80],[17.2,80],[21,95],[19.8,95]],.45,HI,.45,'source-over');Q([[17.4,80],[18.2,80],[22,95],[21.2,95]],.4,S2,.6)}else if(L.scar){Q([[17,55],[18.6,55],[21,62.5],[19.6,62.8]],.45,HI,.4,'source-over')}
 // face outline
 both(s=>{const w=s>0?1.15:.85;ink(m(L.bd&&L.bd.len>1?H.slice(3,8):H.slice(3),s),w,INK,1,.4,.8)});
 hair(L,cl,INK);hairFront(L,INK)}

const SK=[[0,18],[13,19.5],[24,26],[31,38],[33,52],[33,62]];
function hair(L,cl,INK){const h=L.hair,K=h.kind,tight=['bald','braid','mohawk'].includes(K)||h.o<.5,skl=()=>both(s=>ink(m(SK,s),s>0?1.15:.85,INK,1,1,.3)),j=()=>rr(-.7,.7),HI2=L.sk[3];
 const HL=h.line.map((p,k)=>[p[0]+j(),p[1]+j()+(k%2)*.5]),top=h.top,outer=[[-33.4,54],[-33.6,44],[-30,31-top*.4],[-21,21-top*.8],[-10,16.5-top],[0,15.5-top],[10,16.5-top],[21,21-top*.8],[30,31-top*.4],[33.4,44],[33.4,54]],cap=outer.concat([[31.6,66],[29.6,66],[28.6,54],[27.4,46]],HL,[[-27.4,46],[-28.6,54],[-29.6,66],[-31.6,66]]);
 const sideA=h.side;if(K=='bald'){blob(cap,2,L.hc,sideA,'multiply',cl);blob([[-20,24],[-6,20],[4,22],[0,30],[-14,32]],3.4,'#fff',.22,'screen');skl();const pc=cl;for(let k=0;k<700*HN;k++){const x=rr(-33,33),y=rr(17,66),q=T([x,y]);const ok=HIT.isPointInPath(pc,...q)&&(y<34||Math.abs(x)>25);if(ok)ink([[x,y],[x+.3,y+.7]],.26,L.hc,.22,1,1)}return}
 blob(cap,h.soft,L.hc,sideA,'multiply',tight?cl:undefined);
 const mo=K=='mohawk',crown=mo?[[-9,36],[-11,22],[-8,16-top],[0,14-top],[8,16-top],[11,22],[9,36],[0,34]]:outer.slice(2,9).concat([[29,42]],HL,[[-29,42]]);
 blob(crown,h.soft*1.1,L.hc,K=='braid'?.93:h.o,h.o<=.8?'multiply':'source-over',tight&&!mo?cl:undefined);
 const pc=path(cap),pt=path(crown),inn=(x,y,p)=>{const q=T([x,y]);return HIT.isPointInPath(p,q[0],q[1])};
 C.save();if(K=='slick'||K=='bun')C.clip(pt.constructor?(()=>{const u=new Path2D(pt);return u})():pt);else if(tight&&!mo)C.clip(cl);
 for(let k=0;k<h.n*HN;k++){const x=rr(-34,34),y=rr(8,66),t=inn(x,y,pt);if(!t&&(!inn(x,y,pc)||(tight&&!inn(x,y,cl))))continue;if(!t&&R()>h.sd)continue;if(t&&K=='braid')continue;const hi=R()<h.hp&&x<16,c=hi?h.hi:L.hc,d=x/34;
  if(K=='curl'&&t){const r=rr(1,1.9),a=rr(0,6);ink([[x+Math.cos(a)*r,y+Math.sin(a)*r],[x+Math.cos(a+1.4)*r,y+Math.sin(a+1.4)*r],[x+Math.cos(a+2.8)*r,y+Math.sin(a+2.8)*r],[x+Math.cos(a+4)*r*.7,y+Math.sin(a+4)*r*.7]],.6,c,hi?.75:.95,.2,.1)}
  else if((K=='comb'||mo)&&t){const l=rr(5,9);ink([[x,y],[x+d*2+(mo?0:1.2),y-l*.5],[x+d*4+(mo?j():3),y-l*.75]],.5,c,hi?.6:.9,.2,0)}
  else if((K=='slick'||K=='bun')&&t){const l=rr(8,15),sw=K=='slick'?2.6:0;ink([[x,y],[x*.95-sw*.6,y-l*.5],[x*.82-sw,y-l]],.5,c,hi?.75:.85,.2,0)}
  else if(K=='fringe'&&t){const l=rr(9,17);ink([[x,y],[x+d*2-1,y+l*.5],[x+d*3-2.4,Math.min(y+l,50+j()*3)]],.55,c,hi?.6:.9,.3,0)}
  else{const l=t?h.l:h.l*.55;ink([[x,y],[x+d*l*.5+rr(-.3,.3),y+(t?-l*.7:l)]],.34,c,t?.8:.55,.4,0)}}
 C.restore();
 // soft baby hairs so the hairline is never a clean cut
 if(!mo&&K!='fringe')for(let k=0;k<170*HN;k++){const u=R()*(HL.length-1),a=HL[u|0],b=HL[Math.ceil(u)],f=u%1,x=a[0]+(b[0]-a[0])*f+j(),y=a[1]+(b[1]-a[1])*f+rr(-.6,1.5),d=x/30;ink([[x,y],[x+d*.8+j()*.4,y-1.6],[x+d*1.4,y-3]],.28,L.hc,rr(.3,.7),.5,0)}
 if(K=='braid'){C.save();C.clip(cl);const N=5,hx=k=>k*5.3,row=(k,t)=>{const y0=31.6+Math.abs(k)**1.75*.62,y1=19.4+Math.abs(k)**2*.3;return[hx(k)*(1-t*.2),y0+(y1-y0)*t]};
  for(let k=-N;k<N;k++){const a=k+.5;ink([0,.25,.5,.75,1].map(t=>row(a,t)),.95,L.sk[0],.6,.5,.6)}
  for(let k=-N;k<=N;k++)rope([0,.25,.5,.75,1].map(t=>row(k,t)),4.3,3.6,L,5);
C.restore()}
 if(K=='locs')for(let k=0;k<26;k++){const a=-1+k/25*2,x0=a*27,y0=20-top+Math.abs(a)**2*10,ln=Math.abs(a)>.55?rr(44,62):rr(13,20),x1=x0*(1.18)+a*5+j(),P=[[x0*.8,y0],[x0*1.05,y0+ln*.35],[x1,y0+ln*.7],[x1+j(),y0+ln]];if(Math.abs(a)<=.55&&k%2)continue;ink(P,4,'#050303',.9,.5,.45);ink(P,3.1,L.hc,1,.5,.45);for(let t=0;t<12;t++){const u=t/12*3,a=P[u|0],b=P[(u|0)+1],f=u%1,x=a[0]+(b[0]-a[0])*f,y=a[1]+(b[1]-a[1])*f;ink([[x-1.1,y-.5],[x+1,y+.5]],.6,h.hi,.55,.3,.3)}}
 if(!mo)blob([[-22,22-top*.7],[-8,17-top*.9],[4,18-top*.9],[2,25],[-12,27],[-22,31]],2.6,h.hi,h.o>.8?.3:.16,'screen');
 const cs=mo||K=='comb'||K=='curl'||K=='locs';if(tight)skl();else both(s=>ink(m((cs?outer.slice(8):outer.slice(5)).concat([[33,62]]),s),s>0?1.15:.85,INK,1,cs?.2:1,.3))}
const rope=(P,w0,w1,L,n)=>{const h=L.hair,at=u=>{const k=u*(P.length-1),a=P[Math.min(P.length-2,k|0)],b=P[Math.min(P.length-1,(k|0)+1)],f=k-Math.min(P.length-2,k|0);return[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]};for(let q=0;q<n;q++)for(const sd2 of[-1,1]){const u=(q+(sd2>0?.5:0))/n,p=at(u),p2=at(Math.min(1,u+1.15/n)),dx=p2[0]-p[0],dy=p2[1]-p[1],l=Math.hypot(dx,dy)||1,w=w0+(w1-w0)*u,nx=-dy/l*sd2,ny=dx/l*sd2;const E=[[p[0]+nx*w*.15,p[1]+ny*w*.15],[p[0]+nx*w*.62+dx*.1,p[1]+ny*w*.62+dy*.1],[p[0]+nx*w*.55+dx*.6,p[1]+ny*w*.55+dy*.6],[p2[0]-nx*w*.12,p2[1]-ny*w*.12],[p[0]-nx*w*.05+dx*.4,p[1]-ny*w*.05+dy*.4]];fill(E,L.hc);ink(E.concat([E[0]]),.5,'#070404',.75,1,1);for(let z=0;z<3;z++){const t=.12+z*.17;ink([[p[0]+nx*w*t,p[1]+ny*w*t],[p[0]+nx*w*(t+.12)+dx*.45,p[1]+ny*w*(t+.12)+dy*.45],[p2[0]-nx*w*.02,p2[1]-ny*w*.02]],.32,h.hi,.6,.1,.1)}}};
const strands=(G,n,L,dx)=>{const h=L.hair,pg=path(G),b=[...G.reduce((a,p)=>[Math.min(a[0],p[0]),Math.min(a[1],p[1]),Math.max(a[2],p[0]),Math.max(a[3],p[1])],[1e9,1e9,-1e9,-1e9])];fill(G,L.hc);C.save();C.clip(pg);for(let k=0;k<n*HN;k++){const x=rr(b[0],b[2]),y=rr(b[1]-10,b[3]-6),l=rr(14,30),e=dx*Math.sign(x);ink([[x,y],[x+e*.6+rr(-.5,.5),y+l*.5],[x+e*.3+rr(-.8,.8),y+l]],.5,R()<.32&&x<20?h.hi:'#090506',R()<.5?.35:.75,.1,0)}C.restore()};
function hairFront(L,INK){if(L.tail!='bob')return;both(s=>{const G=m([[14,21],[24,25],[31.4,35],[35.4,50],[37.4,70],[38.6,92],[36,110],[31,112],[29.4,104],[30.6,86],[29,64],[24.6,46],[18,34]],s);strands(G,340,L,2.4);ink(G.slice(2,9),1,INK,.95,.1,.4);ink(G.slice(8,12),.6,INK,.6,.2,.1)})}
function hairTail(L,INK){const t=L.tail;if(!t)return;WF=p=>p;const h=L.hair;if(t=='bob'){const hd=L.b.hd;WF=p=>[p[0]*hd*L.face_w,120+(p[1]-120)*hd];const G=[[-24,34],[24,34],[33,50],[36.6,72],[37.4,94],[34,112],[14,116],[-14,116],[-34,112],[-37.4,94],[-36.6,72],[-33,50]];strands(G,300,L,2);ink(G.slice(3,-1),.9,INK,.9,.3,.3);return}if(t=='pigtails')both(s=>{const P=m([[27,76],[32,97],[38,122],[43,147],[44.4,174],[42,202],[40,216]],s);blob(P.concat(P.slice().reverse().map(p=>[p[0]+5,p[1]+3])),3,'#2a1210',.5);rope(P,9.6,5.6,L,16);ink(m([[37,214],[43,214.6]],s),3,'#15131c',1,1,1);for(let k=0;k<26;k++)ink(m([[40+rr(-2,2),216],[40+rr(-3,3),222],[40+rr(-3,3),228]],s),.5,L.hc,.9,.5,0)});
 if(t=='pony'){const P=[[-24,76],[-33,102],[-42,134],[-46,174],[-42,214]],W=[10,14,18,16,3],l=[],q=[];P.forEach((p,k)=>{l.push([p[0]-W[k]/2,p[1]]);q.unshift([p[0]+W[k]/2,p[1]])});const G=l.concat(q);blob(G.map(p=>[p[0]+4,p[1]+3]),3.5,'#2a1210',.5);fill(G,L.hc);for(let k=0;k<420*HN;k++){const a=rr(-.5,.5),o=rr(0,.7),pt=u=>{const z=u*4,i=Math.min(3,z|0),f=z-i;return[P[i][0]+(P[i+1][0]-P[i][0])*f+a*(W[i]+(W[i+1]-W[i])*f)+Math.sin(u*7+a*4)*.8,P[i][1]+(P[i+1][1]-P[i][1])*f]};ink([pt(o),pt(o+.1),pt(o+.2),pt(Math.min(1,o+.3))],.5,R()<.38?h.hi:L.hc,.7,.1,0)}ink(l,1,INK,.9,.4,.2);ink(q,1,INK,.9,.2,.4)}}
// things that sit behind the head
function hairBack(L,INK){const h=L.hair;if(h.kind=='bun'&&!h.nobun){const P=[[-9,8],[-10,1],[-4,-4.5],[4,-4.5],[10,1],[9,8],[0,11]].map(p=>[p[0],p[1]+7]);fill(P,L.hc);for(let k=0;k<160;k++){const a=rr(0,6.28),r=rr(1,9);ink([[Math.cos(a)*r,10+Math.sin(a)*r*.75],[Math.cos(a+.5)*r,10+Math.sin(a+.5)*r*.75]],.45,R()<.3?h.hi:L.hc,.8,.2,0)}ink(P.concat([P[0]]),1,INK,1,1,1)}}

const skin={fair:['#f1cbb0','#dfab94','#bd7c6c','#fff0e2'],pale:['#ebbd9f','#dba088','#b87262','#ffe9d6'],olive:['#d8a981','#c48e70','#97604d','#ffe2bf'],tan:['#cf9468','#bd7a58','#8f4e3d','#ffd9ae'],brown:['#a86f49','#a36d55','#7a4a3e','#f0b888'],dark:['#8a5a3e','#8f6350','#6d4540','#e2a578'],deep:['#5f3c2c','#8a6458','#6b4a48','#c58f6c']};
const ink0={fair:'#2a1512',pale:'#23110f',olive:'#21110c',tan:'#1d0e0a',brown:'#160b08',dark:'#120908',deep:'#0b0605'},nip={fair:'#cf8c80',pale:'#c98074',olive:'#a9695a',tan:'#9a5a48',brown:'#74432f',dark:'#5a352b',deep:'#3d241d'},lips={fair:['#bf7569','#d3938a'],pale:['#b96a60','#cf857a'],olive:['#a65f52','#c07d6c'],tan:['#9c5647','#b87060'],brown:['#83493c','#a4655a'],dark:['#6d3f38','#965a50'],deep:['#4d2c29','#7c4a45']},nail={fair:'#f0cfc0',pale:'#ebc5b4',olive:'#dfb49a',tan:'#dba98a',brown:'#c79a80',dark:'#b98d78',deep:'#a07a6a'};
const l1=[[24,40],[19,34],[10,32.5],[0,33],[-10,32.5],[-19,34],[-24,40]],l2=[[26,41],[24,34],[12,33],[0,32.6],[-12,33],[-24,34],[-26,41]],l3=[[25,38],[19,29],[9,31.5],[0,32],[-9,31.5],[-19,29],[-25,38]];
const l4=[[27,47],[23.5,37],[15,30.6],[0,28.6],[-15,30.6],[-23.5,37],[-27,47]];
const HAIR={spiky:{kind:'comb',line:l1,top:3.4,soft:1,side:.45,o:.9,n:4600,sd:.8,hp:.3,l:3},curls:{kind:'curl',line:l2,top:5,soft:1.1,side:.42,o:.94,n:3200,sd:.9,hp:.25,l:2.4},buzz:{kind:'buzz',line:l2,top:.4,soft:.8,side:.75,o:.78,n:4200,sd:.9,hp:.15,l:1.2},shaved:{kind:'buzz',line:l3,top:0,soft:1.6,side:.34,o:.42,n:5200,sd:.9,hp:.1,l:.8},bald:{kind:'bald',line:l2,top:0,soft:1,side:.12,o:0,n:0},fbun:{kind:'bun',line:l4,top:2,soft:.9,side:.85,o:.94,n:4200,sd:.95,hp:.3,l:2.4},pulled:{kind:'bun',nobun:1,line:l4,top:2.2,soft:.9,side:.85,o:.94,n:4200,sd:.95,hp:.34,l:2.4},slick:{kind:'slick',line:l3,top:3.6,soft:.9,side:.6,o:.95,n:3600,sd:.9,hp:.32,l:3},bun:{kind:'bun',line:l3,top:1,soft:.9,side:.6,o:.94,n:3600,sd:.9,hp:.3,l:2.4},fringe:{kind:'fringe',line:l2,top:3.6,soft:1,side:.8,o:.95,n:2600,sd:1,hp:.32,l:6},braids:{kind:'braid',line:l2,top:.6,soft:.9,side:.8,o:.9,n:1600,sd:.9,hp:.2,l:1.4},mohawk:{kind:'mohawk',line:l2,top:7,soft:1,side:.26,o:.95,n:4200,sd:.6,hp:.3,l:1.2},locs:{kind:'locs',line:l2,top:3,soft:1,side:.7,o:.95,n:1500,sd:.8,hp:.2,l:2}};
const BEARD={none:null,stubble:{o:.24,n:5000,l:1.1,w:.26,a:.62,mu:1,ck:.6},short:{o:.42,n:6000,l:1.9,w:.3,a:.8,mu:1},full:{o:.86,n:6500,l:1.9,w:.38,a:.9,mu:1,len:4},long:{o:.92,n:7500,l:4,w:.42,a:.9,mu:1,len:15},goatee:{o:.6,n:6000,l:1.8,w:.32,a:.9,mu:1,go:1,len:1},mustache:{o:.8,n:7000,l:2,w:.32,a:.9,only:'mu'},chinstrap:{o:.62,n:6500,l:1.6,w:.3,a:.85,only:'strap'}};
const HC={brown:['#3b2216','#8a5a38'],black:['#17100d','#5a4236'],jet:['#0d0807','#4a352b'],blond:['#8a642f','#e9c883'],bleach:['#b9a479','#fff6dc'],red:['#6e2c12','#d0713a'],grey:['#55504d','#c9c4bf'],blue:['#17356b','#5b8fe0']},EYE={blue:['#465c68','#738f99'],brown:['#3b2114','#7a4a28'],dark:['#26140c','#5b3520'],green:['#41512f','#7f9460'],hazel:['#5a4420','#9a7a3c'],grey:['#565d61','#98a2a6']};
// every weight class has its own frame: height, shoulders, waist, limbs, hands, head
const FRT=[[125,.88,.87,.86,.86,.46,.6,.875,.93,.93],[135,.91,.895,.88,.885,.45,.6,.9,.945,.965],[145,.94,.92,.905,.91,.43,.55,.925,.96,.965],[155,.97,.945,.93,.94,.4,.55,.95,.975,.985],[170,1,.975,.955,.97,.37,.5,.975,.99,1],[185,1.04,1.01,.985,1.01,.33,.45,1,1.01,1.01],[205,1.08,1.045,1.02,1.06,.28,.4,1.025,1.04,1.02],[265,1.2,1.12,1.17,1.19,.08,.12,1.05,1.1,1.045]];
const FR=lb=>{let k=1;while(k<FRT.length-1&&lb>FRT[k][0])k++;const a=FRT[k-1],c=FRT[k],t=(lb-a[0])/(c[0]-a[0]),q=n=>a[n]+(c[n]-a[n])*t;return{n:q(1),s:q(2),w:q(3),a:q(4),d:q(5),v:q(6),vl:q(7),hs:q(8),hd:q(9)}};

const F0={w:1,j:1,ch:1,n:1.1,e:-.45,ex:.3,bt:1.1,by:0,lp:.4,fw:1,ck:1,cn:1,mw:1,nl:1,es:1,ba:0,hol:1};
const FACES=[{w:.93,ck:.97,j:.93,cn:.9,nl:1.1,n:1,es:.98,ba:.3,mw:.95,hol:1.25,ch:1.03},{w:1.05,fw:.97,ck:1.02,j:1.08,cn:1.14,ch:.95,nl:.94,n:1.22,ba:.6,mw:1.1,lp:.6,bt:1.2},{w:1.09,fw:.97,ck:1.07,j:1.11,cn:1.06,ch:.98,nl:.95,n:1.38,es:.95,ba:-.2,mw:1.12,lp:1.5,hol:.4},{w:1,fw:.93,ck:1.07,j:.95,cn:.84,nl:1.02,n:1.1,es:.95,et:.5,ba:.9,hol:1.5},{w:.97,fw:1.03,j:.95,cn:.88,nl:1.15,n:1.16,nb:1.3,es:1.06,ba:-.3,bt:1.4,ex:-.4},{w:1.02,fw:1.04,j:1.02,nl:.92,n:1.04,es:.93,by:-.5,ba:.1,mw:.94},{w:.95,ck:1.04,j:.9,cn:.86,nl:.92,n:1.42,lp:1.7,mw:1.12,es:1.12,ba:-.5,hol:.9},{w:1.07,fw:.98,ck:1.08,j:.97,cn:.94,ch:.94,nl:.9,n:1.14,e:-1,et:1.6,es:.94,ex:1.4,ba:.1,bt:.85,hol:.6},{w:1.04,fw:1.04,j:1.09,cn:1.12,nl:1.12,n:1.32,nb:2.6,es:.86,ba:.5,lp:-.4,mw:1.06,bt:1.3},{w:1,fw:.95,ck:1.05,j:1.02,cn:.93,n:1.26,es:1.04,ba:1.1,lp:.9},{w:.97,fw:.97,ck:1.03,cn:.9,nl:1.06,n:1.08,es:1.1,ba:.2,bt:1.3,ex:.1},{w:.94,fw:1.03,ck:.98,j:1,cn:1.06,ch:1.03,nl:1.02,n:.96,ba:-.2,bt:.85,mw:.92}];
function mkL(o){const[a,b]=HC[o.hcol||'black'],k=o.skin,dk={dark:1,deep:1,brown:1}[k];return Object.assign({sk:skin[k],ink:ink0[k],nip:nip[k],lip:lips[k],nl:nail[k],hc:a,eye:EYE[o.eyes||'brown'],bg:['#cdd2d8','#79818b'],red:{fair:1.2,pale:1.1,olive:.8,tan:.7}[k]||.35,mot:dk?.42:.72,hl:dk?1.15:1,wh:dk?'#c4b6aa':0,fr:20,vein:1,lb:170,gl:['#1b1a21','#f1ece2'],sh:['#17161c','#b3202a','#f1ece2'],hair:Object.assign({hi:b},HAIR[o.hs])},o,{lip:o.lip||lips[k]},{f:Object.assign({},F0,o.face!==undefined?FACES[o.face]:FACES[o.id]||{},o.face!==undefined?o.f:{}),bd:BEARD[o.beard||'none']&&Object.assign({hi:b},BEARD[o.beard]),...(o.hcb?{}:{})})}
const FRW=lb=>{const b=FR(lb);return Object.assign(b,{n:b.n*.84,s:b.s*.875,w:b.w*.87,h:b.w*1.0,a:b.a*.79,d:.26,v:0,hd:b.hd*.99,vl:b.vl*.985,hs:b.hs*.93})};
const FW={w:.96,fw:1,ck:1.02,j:.88,cn:.84,ch:.93,n:.86,nl:.92,lp:1,mw:.92,es:1.17,ba:-.2,bt:.6,by:1,hol:.5,e:-.1,ex:.2};

// ---- a saved look becomes a full set of drawing instructions ----
const light=c=>parseInt(c.slice(1,3),16)*.3+parseInt(c.slice(3,5),16)*.59+parseInt(c.slice(5,7),16)*.11>150;
const WHITE='#f1ece2',BLACK='#17161c',avgF={w:1,j:1,cn:1,ck:1.02,n:1.15,nl:1,mw:1.02,es:1,bt:1.1};
function build(k,o={}){
 const fem=k.sex==='f',fc=FACES[k.face||0],b=(fem?FRW:FR)(k.lb||170),B=k.build,mk=k.marks||[],c1=k.c1||'#b3202a',c2=k.c2||WHITE,gc=k.g||'#1b1a21';
 if(B==='lean'){b.w*=.95;b.a*=.93;b.s*=.98;b.n*=.96;b.d=Math.min(.5,b.d+.08)}if(B==='stock'){b.w*=1.07;b.a*=1.08;b.n*=1.07;b.s*=1.02;b.d*=.55}
 const H={short:-1,tall:1}[k.tall]||0;b.vl*=1+H*.04;b.hd*=1-H*.012;
 let f;if(fem){f=Object.assign({},FW);for(const q of['w','j','cn','ck','n','nl','mw','es'])f[q]=FW[q]*(1+((fc[q]??F0[q])/avgF[q]-1)*.42);f.lp=FW.lp+(fc.lp||.4)*.35;f.ba=FW.ba+(fc.ba||0)*.3}else f=Object.assign({},fc);
 if(k.lid==='narrow'){f.e=(f.e??-.45)-.55;f.et=1.4;f.ex=(f.ex||.3)+.7}if(k.lid==='wide'){f.e=(f.e??-.45)+.35;f.es=(f.es||1)*1.05}if(k.lid==='tilt')f.et=(f.et||0)+1.1;
 if(o.mood==='win')f.mc=1.5;if(o.mood==='hurt')f.mc=-.9;
 let hs=k.hs,tail;if(fem){tail={pony:'pony',braids:'pigtails',bob:'bob'}[hs];hs={pony:'pulled',bun:'fbun',bob:'fringe'}[hs]||hs}
 const ts=[];if(k.al&&k.al!=='none')ts.push(['sleeve',-1,k.al,158,372]);if(k.ar&&k.ar!=='none')ts.push(['sleeve',1,k.ar,158,372]);if(!fem){if(k.chest==='rose')ts.push(['chestrose',1]);if(k.chest==='sun')ts.push(['sun']);if(k.chest==='words'&&k.words)ts.push(['script',k.words,[40,184],Math.min(15,92/Math.max(4,k.words.length)),-.08])}if(mk.includes('neck'))ts.push(['neck',1]);
 const dk={camo:mix(c1,-1,.45),plain:c1,side:light(c1)?BLACK:c2}[k.pat]||c2;
 return mkL(Object.assign({id:k.id||1,fem,face:99,f,b,skin:k.skin,hs,tail,hcol:k.hcol,eyes:k.eyes,beard:fem?'none':k.beard,ts,brc:{bleach:'#4a3018',blond:'#6e4c22',blue:'#1c1512'}[k.hcol],
  scar:mk.includes('brow')?1:mk.includes('cheek')?2:0,caul:mk.includes('ears')?1:0,age:mk.includes('lines')||k.old?1:0,ch:!fem&&mk.includes('hair')?300:0,pat:k.pat==='side'?0:k.pat,sh:k.pat==='stripe'?[c1,c2,light(c2)||light(c1)?BLACK:WHITE]:k.pat==='camo'?[c1,dk,mix(c1,1,.25)]:k.pat==='shard'?[c1,c2,light(c2)?BLACK:'#e0a32c']:[c1,dk,WHITE],
  gl:[gc,light(gc)?BLACK:c1===gc||light(c1)===false&&gc==='#1b1a21'?mix(c1,1,.35):WHITE],lg:light(gc)?1:0,top:[c1,k.pat==='plain'?mix(c1,-1,.35):c2===c1?BLACK:c2],toptx:light(k.pat==='plain'?mix(c1,-1,.35):c2)?BLACK:WHITE},mk.includes('freckles')?{fr:300}:{},o.mood==='hurt'?{shiner:1,cut:1}:{},{bust:o.view==='bust'}));
}
// ---- finished drawings are kept so a screen never paints the same person twice ----
const cache=new Map(),keyOf=(k,o)=>JSON.stringify([k,o.view,o.mood,Math.round(o.S*20)]);
function sprite(k,o){o.S=Math.max(1.1,Math.min(4.2,o.S));const key=keyOf(k,o);let c=cache.get(key);if(c){cache.delete(key);cache.set(key,c);return c}
 const L=build(k,o),up=36,h=(o.view==='bust'?200:Math.min(PH,Math.round(122+(552-122)*L.b.vl)))+up;S=o.S;HN=Math.min(1,Math.max(.16,Math.pow(S/3.4,1.5)));HW=Math.min(2.2,Math.pow(3.4/S,.75));
 const cv=document.createElement('canvas');cv.width=PW*S;cv.height=h*S;C=cv.getContext('2d');C.lineJoin='round';C.scale(S,S);C.translate(0,up);fighter(L);
 c={cv,S,up,PW,hem:122+(526-122)*L.b.vl,hd:L.b.hd,vl:L.b.vl,wd:L.b.h||L.b.w};cache.set(key,c);let px=0;for(const v of cache.values())px+=v.cv.width*v.cv.height;for(const q of cache.keys()){if(px<4.5e7||cache.size<3)break;const v=cache.get(q);px-=v.cv.width*v.cv.height;cache.delete(q)}return c}
return{
 has:(k,o)=>cache.has(keyOf(k,Object.assign({},o,{S:Math.max(1.1,Math.min(4.2,o.S))}))),build,
 // full body: x is the middle, y is the bottom of the shorts, k is pixels per unit
 full(c,look,{x,y,k,r=1,flip,mood=''}){const s=sprite(look,{view:'full',mood,S:k*r});c.save();c.translate(x,y);if(flip)c.scale(-1,1);c.drawImage(s.cv,-s.PW/2*k,-(s.hem+s.up)*k,s.PW*k,s.cv.height/s.S*k);c.restore();return{y:y-(526-366)*s.vl*k,w:142*s.wd*k,top:y-(s.hem-(20-120)*0-14)*k}},
 // head and shoulders, filling a box
 bust(c,look,{w,h,r=1,flip,mood=''}){const k=w/150,s=sprite(look,{view:'bust',mood,S:k*r});c.save();c.translate(w/2,0);if(flip)c.scale(-1,1);c.drawImage(s.cv,-s.PW/2*k,(4-s.up)*k-(1-s.hd)*70*k,s.PW*k,s.cv.height/s.S*k);c.restore()},
 halftone(c){const t=document.createElement('canvas');t.width=t.height=14;const g=t.getContext('2d');g.fillStyle=INK;for(const[x,y]of[[3.5,3.5],[10.5,10.5]]){g.beginPath();g.arc(x,y,2.5,0,7);g.fill()}return c.createPattern(t,'repeat')}
}})();
