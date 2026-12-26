// Kit « style encré » : formes, traits, ombres. Unités : pixels à la double résolution (2560x1440).
let _id=0; const INK='#211a26';
const mix=(a,b,t)=>{const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));const x=p(a),y=p(b);return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const dk=(c,t=.34)=>mix(c,'#3a2a66',t), lt=(c,t=.45)=>mix(c,'#fff3d0',t);
// courbe fermée passant par les points ; [x,y,1] = angle vif
function B(pts,open){const n=pts.length;let d=`M${pts[0][0]} ${pts[0][1]}`;const T=i=>{const p=pts[(i+n)%n];if(p[2]||(open&&(i<=0||i>=n-1)))return[0,0];const a=pts[(i-1+n)%n],b=pts[(i+1)%n];return[(b[0]-a[0])/6,(b[1]-a[1])/6]};
 for(let i=0;i<(open?n-1:n);i++){const p=pts[i],q=pts[(i+1)%n],t=T(i),u=T(i+1);const f=v=>v.toFixed(1);d+=`C${f(p[0]+t[0])} ${f(p[1]+t[1])} ${f(q[0]-u[0])} ${f(q[1]-u[1])} ${q[0]} ${q[1]}`}
 return d+(open?'':'Z')}
const E_=(x,y,rx,ry=rx)=>`M${x-rx} ${y}a${rx} ${ry} 0 1 0 ${2*rx} 0a${rx} ${ry} 0 1 0 ${-2*rx} 0Z`;
// S : forme encrée. o.w trait, o.s ombre, o.h lumière, o.in contenu clippé, o.ink couleur du trait
function S(d,c,o={}){if(Array.isArray(d))d=B(d);const w=o.w??9,s=o.s??14,h=o.h??5,id='c'+(++_id),k=o.ink||INK,big='M-4000 -4000h8000v8000h-8000Z';
 return `<g><path d="${d}" fill="${k}" stroke="${k}" stroke-width="${w}" stroke-linejoin="round" transform="translate(${w*.28} ${w*.5})"/><clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${c}"/><g clip-path="url(#${id})">${o.pre||''}${h?`<path fill-rule="evenodd" d="${big}${d}" transform="translate(${h} ${h})" fill="${o.light||lt(c)}"/>`:''}${o.in||''}${s?`<path fill-rule="evenodd" d="${big}${d}" transform="translate(${-s} ${-s*.7})" fill="${o.shade||dk(c)}" ${o.in?'opacity=".75"':''}/>`:''}</g><path d="${d}" fill="none" stroke="${k}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/></g>`}
const L=(pts,c=INK,w=7)=>`<path d="${typeof pts=='string'?pts:B(pts,1)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const F=(d,c,x='')=>`<path d="${Array.isArray(d)?B(d):d}" fill="${c}" ${x}/>`;
// pli effilé
const fold=(a,b,c,col,w=9)=>{const m=[(a[0]+c[0])/2,(a[1]+c[1])/2];return F(`M${a}Q${b} ${c}Q${b[0]+w} ${b[1]+w} ${a}Z`,col)};
// membre : trait épais encré
function limb(pts,c,w,o={}){const d=B(pts,1),cap=o.cap||'round',P=(col,ww,t='')=>`<path d="${d}" fill="none" stroke="${col}" stroke-width="${ww}" stroke-linecap="${cap}" stroke-linejoin="round" ${t}/>`;
 return P(INK,w+10,'transform="translate(2.5 4.5)"')+P(INK,w+9)+P(o.shade||dk(c),w-9)+P(c,w-24,'transform="translate(-6 -5)"')+P(lt(c),4,`transform="translate(${-w*.27} ${-w*.27})" opacity=".55"`)}
const T=(x,y,s,o='',r=0,sy=s)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s} ${sy})">${o}</g>`;
function eye(x,y,rx,ry,px,py,lid,skin,o={}){const id='e'+(++_id);return S(E_(x,y,rx,ry),'#fbf6e8',{w:7,s:7,h:0,shade:'#c9c3d6',in:''})+`<clipPath id="${id}"><path d="${E_(x,y,rx-3,ry-3)}"/></clipPath><g clip-path="url(#${id})"><circle cx="${x+px}" cy="${y+py}" r="${o.p||10}" fill="${INK}"/><circle cx="${x+px-3}" cy="${y+py-4}" r="3" fill="#fff"/>${lid?`<path d="M${x-rx-5} ${y-ry-5}h${2*rx+10}v${lid+(o.tilt||0)}L${x-rx-5} ${y-ry-5+lid}Z" fill="${dk(skin,.18)}" stroke="${INK}" stroke-width="7"/>`:''}</g>`}
// poing vu de côté
function fist(x,y,s,skin,r=0){return T(x,y,s,S([[-30,-6],[-20,-30],[10,-34],[32,-14],[30,16],[6,32],[-22,24]],skin,{s:9,h:4,w:8})+S([[-2,-34],[20,-40],[36,-26],[24,-12],[2,-16]],skin,{s:5,h:3,w:7})+S([[8,-16],[30,-20],[42,-4],[28,8],[8,4]],skin,{s:5,h:3,w:7})+S([[4,4],[26,4],[36,18],[20,28],[2,22]],skin,{s:5,h:3,w:7})+S([[-26,-10],[-8,-20],[8,-8],[4,8],[-10,4],[-22,6]],skin,{s:5,h:3,w:7}),r)}
const shadow=(x,y,rx)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="20" fill="${INK}" opacity=".32"/>`;
const text=(x,y,t,sz,c=INK,f='Caprasimo',x2='')=>`<text x="${x}" y="${y}" text-anchor="middle" font-family="${f}" font-size="${sz}" fill="${c}" ${x2}>${t}</text>`;
const tag=(x,y,s,r=0)=>T(x,y,s,S('M-22 -20L0 -38L22 -20V44H-22Z','#f6ecd2',{s:6,h:0,w:7})+F(E_(0,-16,5),INK)+L('M-11 6H11M-11 20H9','#a8322f',5),r);
