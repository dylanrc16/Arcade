// Clips profesionales CC0 (Quaternius y KayKit) ya convertidos a poses de Yrsa.
import {lim} from './huesos.js';
const TAM=[3,3,3,3,3,3,3,3,3,4,4,3,3,2,1];let D=null;
export async function cargaMovs(avisa){const r=await fetch('./mod/mov.json');if(!r.ok)throw Error('No cargaron los movimientos');D=await r.json();avisa&&avisa()}
export const dur=n=>D.clips[n].d;
// Lee el clip en el tiempo t (en segundos) y escribe la pose en sal.
export function clip(sal,n,t){
  const c=D.clips[n],N=c.f.length;let x;
  if(c.b){x=t/c.d*N;x=((x%N)+N)%N}else x=lim(t/c.d,0,1)*(N-1);
  const i=Math.floor(x),k=x-i,A=c.f[i%N],B=c.f[c.b?(i+1)%N:Math.min(i+1,N-1)];let o=0;
  D.campos.forEach((q,j)=>{const s=sal[q]||(sal[q]=[]);for(let e=0;e<TAM[j];e++,o++)s[e]=(A[o]+(B[o]-A[o])*k)/1000});
  return sal}
