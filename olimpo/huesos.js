// Esqueletos, cinemática inversa y mezcla de poses.
import * as THREE from 'three';
export const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
export const lim=(x,a,b)=>x<a?a:x>b?b:x;
export const mez=(a,b,t)=>a+(b-a)*t;
export const suave=t=>{t=lim(t,0,1);return t*t*(3-2*t)};
export const ease={lin:t=>t,in:t=>t*t*t,out:t=>1-(1-t)**3,io:suave,golpe:t=>t*t*t*t,rebote:t=>1-Math.pow(1-t,3)*Math.cos(t*5)};
export const amor=(a,b,k,dt)=>b+(a-b)*Math.exp(-k*dt);
export const angulo=a=>Math.atan2(Math.sin(a),Math.cos(a));

export function esqueleto(def){ // def: {nombre:[padre,x,y,z]} en espacio del modelo
  const h={},lista=[];
  for(const [n,[p,x,y,z]] of Object.entries(def)){
    const b=new THREE.Bone();b.name=n;b.bind=V(x,y,z);
    if(p){b.position.copy(b.bind).sub(h[p].bind);h[p].add(b)}else b.position.copy(b.bind);
    h[n]=b;lista.push(b);
  }
  return {h,lista,nombres:Object.keys(def)};
}
export function vestir(raiz,esq,geo,mat){
  const m=new THREE.SkinnedMesh(geo,mat);m.frustumCulled=false;m.castShadow=true;m.receiveShadow=true;
  raiz.add(m);return m;
}
export const pon=b=>{b.updateMatrix();b.matrixWorld.multiplyMatrices(b.parent.matrixWorld,b.matrix)};
const mE=new THREE.Matrix4(),m4=new THREE.Matrix4(),qp=new THREE.Quaternion(),qw=new THREE.Quaternion();
export function mira(b,qMundo){ // fija la orientación de mundo de un hueso
  qp.setFromRotationMatrix(mE.extractRotation(b.parent.matrixWorld)).invert();b.quaternion.copy(qp).multiply(qMundo);pon(b);
}
const y=V(),z=V(),n=V(),p0=V(),d=V(),pp=V(),E=V(),t2=V();
function orienta(b,dir,nn){
  y.copy(dir).normalize().negate();z.crossVectors(nn,y).normalize();
  m4.makeBasis(nn,y,z);qw.setFromRotationMatrix(m4);mira(b,qw);
}
export function ik(A,B,T,polo,signo,l1,l2){
  p0.setFromMatrixPosition(m4.multiplyMatrices(A.parent.matrixWorld,t4.makeTranslation(A.position.x,A.position.y,A.position.z)));
  d.subVectors(T,p0);const L=lim(d.length(),Math.abs(l1-l2)+.02,(l1+l2)*.998);d.normalize();
  const a=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-a*a));
  pp.copy(polo).addScaledVector(d,-polo.dot(d)).normalize();
  E.copy(p0).addScaledVector(d,a).addScaledVector(pp,h);
  n.crossVectors(t2.copy(d).negate(),pp).normalize().multiplyScalar(signo);
  const nn=n.clone();
  const fin=p0.clone().addScaledVector(d,L),codo=E.clone();
  orienta(A,codo.clone().sub(p0),nn);orienta(B,fin.sub(codo),nn);
}
const t4=new THREE.Matrix4();
// Una pose es un objeto de arreglos; mezcla elemento a elemento.
export function mezcla(sal,a,b,t){
  for(const k in b){const x=a[k]??b[k],w=b[k],s=sal[k]||(sal[k]=[]);for(let i=0;i<w.length;i++)s[i]=x[i]+(w[i]-x[i])*t}
  for(const k in a)if(!(k in b)){const s=sal[k]||(sal[k]=[]);for(let i=0;i<a[k].length;i++)s[i]=a[k][i]}
  return sal;
}
export const copia=p=>{const r={};for(const k in p)r[k]=p[k].slice();return r};
// claves: [[t,pose,ease]...]. Las poses pueden ser funciones.
export function cuadro(sal,claves,t,base){
  let i=0;while(i<claves.length-1&&t>=claves[i+1][0])i++;
  const lee=k=>{const p=typeof k[1]==='function'?k[1]():k[1];return p};
  const a=claves[i],b=claves[Math.min(i+1,claves.length-1)];
  const f=a===b?1:(ease[b[2]]||suave)(lim((t-a[0])/(b[0]-a[0]),0,1));
  return mezcla(sal,{...base,...lee(a)},{...base,...lee(b)},f);
}
