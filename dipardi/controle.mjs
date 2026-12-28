// Controle di une edizion. Ûs: copie chest file intune cartele cun dictionary-fur e nspell instalâts, po: node controle.mjs <cartele dipardi> <AAAA-MM-DD>
import fs from 'fs';import nspell from 'nspell';
const [,,B,G]=process.argv,D='node_modules/dictionary-fur/',J=f=>JSON.parse(fs.readFileSync(B+'/'+f,'utf8'));
const s=nspell(fs.readFileSync(D+'index.aff'),fs.readFileSync(D+'index.dic'));
const e=J('edizions/'+G+'.json'),n=new Set(Object.values(J('noms.json'))),x=J('edizions.json'),F=new Set(J('foto.json').map(f=>f.f)),M=new Set(J('mont.json').map(c=>c.i));
const W='(?:(?<!\\p{L})(?=\\p{L})|(?<=\\p{L})(?!\\p{L}))',L=J('lenghe.json').map(o=>({...o,x:new RegExp(o.r.replaceAll('\\b',W),'giu')})),av=[];
const S=['friul','italie','mont','economie','scuele','ambient','culture','storie','sport','spetacul'],er=[],ids=new Set(),pa=new Set();
if(e.date!==G||!/^\d\d?:\d\d$/.test(e.ore))er.push('date/ore');
if(!x.some(i=>i.d===e.date))er.push('manca in edizions.json');
if(x.length>60)er.push('plui di 60 edizions');
if(e.gnovis.filter(g=>g.prime).length!==1)er.push('serve 1 sola prime');
if(e.gnovis.length<8)er.push('meno di 8 notizie');
for(const g of e.gnovis){const k=g.id||'?',im=g.img;
 if(!/^[a-z][a-z0-9-]*$/.test(k)||ids.has(k))er.push(k+': id');ids.add(k);
 if(!S.includes(g.sez))er.push(k+': sez');
 for(const f of['titul','curt'])if(!g[f])er.push(k+': '+f);
 if(!Array.isArray(g.test)||!g.test.length)er.push(k+': test');
 if(!g.fonts?.length||g.fonts.some(f=>!f.n||!/^https:\/\//.test(f.u)))er.push(k+': fonts');
 for(const l of g.lucs||[])if(!n.has(l))er.push(k+': luogo '+l);
 if(!im&&!g.pont&&!g.lucs?.length)er.push(k+': manca img');
 if(im){if(!['foto','mape','numar'].includes(im.t))er.push(k+': img.t');
  if(im.t==='foto'&&!F.has(im.f))er.push(k+': foto '+im.f);
  if(im.t==='numar'&&(!im.v||!im.x||String(im.v).length>9))er.push(k+': numar');
  if(im.t==='mape'){if(!im.p?.length&&!im.l?.length)er.push(k+': mape vueide');
   for(const p of im.p||[])if(!M.has(p))er.push(k+': stato '+p);
   for(const l of im.l||[])if(l.length!==3||Math.abs(l[1])>84||Math.abs(l[2])>180)er.push(k+': punto '+l[0]);}}
 for(const w of [g.titul,g.curt,...(g.test||[]),im?.x||''].join(' ').replace(/’/g,"'").match(/\p{L}+(?:'\p{L}+)?/gu)||[]){const p=w.replace(/^(l|d|un)'/i,'');if(p.length>1&&!s.correct(p)&&!s.correct(p.toLowerCase()))pa.add(p)}}
for(const g of e.gnovis){const t=[g.titul,g.curt,...g.test,g.img?.x||''].join(' ');for(const o of L)for(const m of t.match(o.x)||[])(o.l==='avîs'?av:er).push(g.id+': «'+m+'» → '+o.j)}
for(const q of e.numars||[])for(const o of L)if((q.n+' '+q.d).match(o.x))er.push('numars: '+q.d+' → '+o.j);
console.log('ERRORI:',er.length?er.join(' | '):'nessuno');console.log('PAROLE DA CONTROLLARE:',[...pa].map(p=>p+' ('+s.suggest(p).slice(0,3).join(',')+')').join('; '));
console.log('AVVISI DI LINGUA (valuta nel contesto):',av.join(' | ')||'nessuno');
