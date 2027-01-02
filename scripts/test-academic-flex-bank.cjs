'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const h=fs.readFileSync(process.argv[2]||'index.html','utf8'),a=h.indexOf(' const Q=[]; const add=(p,title,prompt'),b=h.indexOf(' const guardians=',a),phy=h.match(/ const PhysicsEngine=Object\.freeze\([^\n]+/)[0];
assert(a>=0&&b>a);
const Q=new Function(phy+'\n'+h.slice(a,b)+'\nreturn Q')();
const R=(b,h)=>b*h**3/12,C=d=>Math.PI*d**4/64;
const ex=[0,R(30,60),1,C(40),2,12*4/6,20*3/8,10*2/5,18*2/6*2,-8*2,4*5,3*6/2,2*8**2/8,6*6/4,9*3-9*1,.8e6*40/R(40,80),-2e6*25/R(60,100),1e6*25/C(50),Math.sqrt(6*2e6/(40*120)),(240/2)*R(50,100)/50/1e6,4/2000,1500/3,12*4**3/(48*2),3*2**3/(3*1),5*3*4**4/(384*2),0,(10*2+100*1),100*1000*.002*.04,1,3*8/(2*4)];
for(const q of Q.slice(30)){
 const {L,P,a,w,tri,ramp,cut,support,b,h,M,d,EI,radius,E,t,E1,E2,y,limit}=q.art,i=Number(q.id.slice(1)),RA=P*(L-a)/L;let v;
 if(i<=32)v=RA;
 else if(i<=34)v=P*a/support;
 else if(i<=36)v=RA-P;
 else if(i<=38)v=RA*cut-P*Math.max(0,cut-a);
 else if(i<=40)v=Math.sqrt(3/4)*L;
 else if(i<=42)v=w*L**2/8;
 else if(i<=44)v=w*(L/2-cut);
 else if(i<=46)v=tri*L/4*cut-tri*cut**3/(3*L);
 else if(i<=48)v=ramp*L/3;
 else if(i<=50)v=L/Math.sqrt(3);
 else if(i<=52)v=M*1e6*(h/2)/R(b,h);
 else if(i<=54)v=M*1e6*(d/2)/C(d);
 else if(i<=56)v=-M*1e6*y/R(b,h);
 else if(i<=58)v=Math.sqrt(6*M*1e6/(b*limit));
 else if(i<=60)v=limit/(i===59?2:3)*C(d)/(d/2)/1e6;
 else if(i<=62)v=E*1000*(h/2000)/radius;
 else if(i<=64)v=EI*1000/M;
 else if(i<=66)v=P*a*a*(L-a)**2/(3*L*EI);
 else if(i<=68)v=w*L**4/(8*EI);
 else if(i<=70)v=P*L*L/(16*EI*1000);
 else if(i<=72){const core=R(b,h-2*t);v=(E1*core+E2*(R(b,h)-core))/1e6}
 else if(i<=74)v=(i===73?70*1000*.003:110*1000*.002)*y/1000;
 else if(i<=76)v=E2/E1;
 else if(i<=78)v=5*w*L**4/(384*EI);
 else if(i<=80)v=P*L**3/(48*EI);
 else if(i<=82)v=3*M/(2*L);
 else if(i<=84)v=P*a*a*(3*L-a)/(2*L**3);
 else if(i<=86)v=3*w*L/8;
 else if(i<=88)v=-w*L*L/8;
 else v=P*a*a*(3*L-a)/(2*L**3)+3*w*L/8;
 ex.push(v)
}
assert.equal(Q.length,90);assert.equal(new Set(Q.map(q=>q.id)).size,90);
Q.forEach((q,i)=>{assert(Number.isFinite(ex[i])&&Math.abs(ex[i]-q.answer)<=1e-8*Math.max(1,Math.abs(ex[i])),q.id+' '+ex[i]+' vs '+q.answer);assert.equal(q.id,'F'+String(i+1).padStart(2,'0'));assert(q.art)});
assert.equal([...h.matchAll(/id="v200-art-F\d+"/g)].length,90);
const row=h.split('\n').find(l=>l.startsWith('const rows=[{"ch":"5"'));assert(row);
const rows=JSON.parse(row.slice(row.indexOf('['),row.lastIndexOf(']')+1));const calc=rows.filter(q=>q.ch==='c');assert.equal(calc.length,80);assert.equal(new Set(calc.map(q=>q.id)).size,80);
console.log(JSON.stringify({flex_checked:90,numeric:85,conceptual:5,flex_embedded_assets:90,calc_records:80,calc_unique:80}));
