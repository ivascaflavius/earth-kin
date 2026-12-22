// node tests/data.test.mjs : checks the data pack. Exit code 1 on any error. Known gaps are printed, not hidden.
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import {fileURLToPath} from 'node:url';
const D=path.join(path.dirname(fileURLToPath(import.meta.url)),'../data/'),J=f=>JSON.parse(fs.readFileSync(D+f,'utf8')),E=[],err=m=>E.push(m);
const src=new Set(J('sources.json').map(s=>s.id)),N=J('tree.json').nodes,by=new Map(),plates=J('plates.json').plates;
const useSrc=(w,l)=>{for(const s of l||[])if(!src.has(s))err(`${w}: unknown source ${s}`)};
for(const n of N){if(by.has(n.id))err('repeated id '+n.id);by.set(n.id,n)}
for(const n of N){let p=n,k=0;while(p.parent){p=by.get(p.parent);if(!p){err(n.id+': missing parent');break}if(++k>200){err(n.id+': loop');break}}if(!n.parent&&n.id!=='life')err(n.id+': no parent');
 useSrc(n.id,n.src);
 let q=by.get(n.parent);while(q&&!q.split)q=by.get(q.parent);
 if(n.tip){if(n.first&&!n.src.length)err(n.id+': range without source');if(n.first&&n.first[0]<n.last[0])err(n.id+': first younger than last');if(n.status==='living'&&(!n.last||n.last[0]!==0))err(n.id+': living but last > 0');if(n.first&&q&&n.first[1]>q.split.hi)err(`${n.id}: older than its branch ${q.id}`)}
 else if(n.split){if(!n.src.length)err(n.id+': split without source');if(!['interval95','calibration','points','combined','derived'].includes(n.splitKind))err(n.id+': split kind');if(!(n.split.lo<=n.split.hi))err(n.id+': bad interval');if(n.split.mean!=null&&(n.split.mean<n.split.lo||n.split.mean>n.split.hi))err(n.id+': mean outside interval');if(q&&n.split.lo>q.split.hi)err(`${n.id}: split older than parent ${q.id}`)}}
const tips=N.filter(n=>n.tip);if(tips.length!==150)err('expected 150 tips, got '+tips.length);
const want={Bacteria:8,Archaea:4,'Single-celled and algae':10,Plants:18,Fungi:7,'Early animals':9,Arthropods:15,'Molluscs and relatives':10,'Echinoderms and early chordates':6,Fish:11,'Amphibians and early tetrapods':6,'Other reptiles':8,'Dinosaurs and birds':14,'Mammals and relatives':24},got={};
tips.forEach(t=>got[t.group]=(got[t.group]||0)+1);for(const g in want)if(got[g]!==want[g])err(`group ${g}: ${got[g]} not ${want[g]}`);
const okLic=l=>/(publicdomain|licenses\/by(-sa)?\/|^cc[ -]by(-sa)?[ -]|^cc0|^public domain|^pdm|^no restrictions)/i.test(l)&&!/[- ]n[cd]\b/i.test(l);
for(const[f,o]of[['silhouettes',J('silhouettes.json')],['images',fs.existsSync(D+'images.json')?J('images.json'):{}]])for(const[id,i]of Object.entries(o)){if(!by.has(id))err(f+': unknown tip '+id);if(!i)continue;if(!okLic(i.licence))err(`${f} ${id}: licence ${i.licence}`);if(!i.page)err(`${f} ${id}: no link`);if(!(i.author||i.attribution||i.contributor))err(`${f} ${id}: no author`);if(i.file&&!fs.existsSync(D+i.file))err(`${f} ${id}: file missing`)}
{const sil=J('silhouettes.json'),en=J('pictures.json').items;for(const[id,x]of Object.entries(sil))if(x&&!en[id])err('no picture: '+id);
for(const[id,x]of Object.entries(en)){if(!sil[id])err('picture without credited silhouette: '+id);if((by.get(id)?.status==='living')!==(x.style==='plate'))err('wrong picture style: '+id);if(!fs.existsSync(D+x.file))err('picture file missing: '+id)}
for(const[d,ext]of[['silhouettes','.svg'],['pictures','.webp']])for(const f of fs.readdirSync(D+'img/'+d))if(!sil[f.replace(ext,'')])err(`uncredited picture: ${d}/${f}`);
console.log('PICTURES: to redraw',Object.entries(en).filter(([,x])=>x.review==='redraw').map(([k])=>k).join(', '),'| need inner detail',Object.values(en).filter(x=>x.review==='detail').length,'| none: glossopteris')}
for(const e of J('events.json').events){useSrc('event '+e.id,e.src);if(!e.src.length)err('event without source '+e.id);if(e.node&&!by.has(e.node))err('event node '+e.node);if(e.from<e.to)err('event dates '+e.id)}
const dl=J('daylength.json');dl.points.forEach(p=>{if(p.src)useSrc('daylength',[p.src]);else if(p.age)err('day length without source at '+p.age)});
J('oxygen.json').bands.forEach(b=>useSrc('oxygen',[b.src]));
for(const[id,s]of Object.entries(J('sites.json').tips)){if(!by.has(id))err('sites: '+id);if(s.sites.length>40)err('sites over 40: '+id);const tp=by.get(id);if(tp?.checked)for(const x of s.sites)if(x.max>tp.first[0]||x.min<tp.last[1])err('pin outside range: '+id);for(const p of s.sites)if(!plates[p.plate])err(`site plate ${p.plate}`)}
for(const p of J('places.json').places)if(!plates[p.plate])err('place plate '+p.name);
for(const o of J('coast.json').outlines)if(!plates[o.p])err('coast plate '+o.p);
const ts=J('timescale.json').units,cl=J('climate.json').rows,t=(n,a,c)=>{const u=ts.find(u=>u.name===n);if(!u||u.start!==a||u.colour!==c)err('timescale '+n)};
t('Archean',4031,'#F0047F');t('Cambrian',538.8,'#7FA056');t('Ordovician',486.85,'#009270');t('Permian',298.9,'#F04028');t('Triassic',251.902,'#812B92');t('Cretaceous',143.1,'#7FC64E');t('Paleogene',66,'#FD9A52');t('Quaternary',2.58,'#F9F97F');
for(const[s,a,b]of[['Holocene',14,276],['Ypresian',32.3,1183],['Moscovian',18.1,337],['Hirnantian',20.8,624],['Tremadocian',32.1,3261]]){const r=cl.find(r=>r.stage===s);if(Math.abs(r.tempC[2]-a)>.051||Math.abs(r.co2ppm[2]-b)>.51)err('climate '+s)}
const pc=n=>(100*n/150).toFixed(0)+'%',c=f=>tips.filter(f).length;
console.log('tips',tips.length,'| not living',pc(c(t=>t.status!=='living')),'| branches',N.length-150);
console.log('GAPS: tips without a fossil range',c(t=>!t.first),'| branches without a split date',N.filter(n=>!n.tip&&!n.split).length,'| branches with limits only',N.filter(n=>n.splitKind==='derived').length,'| ranges not checked against a paper',c(t=>t.first&&!t.checked),'| confidence not set',N.filter(n=>n.conf==null).length);
let g=0;for(const f of fs.readdirSync(D).filter(f=>f.endsWith('.json')).sort()){const z=zlib.gzipSync(fs.readFileSync(D+f)).length;g+=z;console.log(' ',f.padEnd(22),(z/1024).toFixed(1)+' KB gz')}console.log('  all runtime json',(g/1024).toFixed(0)+' KB gz');
if(E.length){console.error('FAIL',E.length);E.slice(0,40).forEach(e=>console.error(' -',e));process.exit(1)}console.log('PASS');
