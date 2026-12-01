// Tiny spreadsheet: SPEC.md's formula subset; errors throw as values.
import f from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const DV={e:'#DIV/0!'},VL={e:'#VALUE!'},RF={e:'#REF!'},NM={e:'#NAME?'},NA={e:'#N/A'},NU={e:'#NUM!'},CI={e:'#CIRC!'};
const isE=v=>v&&typeof v==='object'&&typeof v.e==='string';
const isN=v=>typeof v==='number';
const fin=x=>Number.isFinite(x)?x:NU;
const at=s=>[s.charCodeAt(0)-64,+s.slice(1)];
const TK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![A-Za-z0-9_.(])|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
let SG,RC;
function tz(s){const t=[];TK.lastIndex=0;let m;const P=[m=>['n',+m[1]],m=>['s',m[2].slice(1,-1).replaceAll('""','"')],m=>['r',m[3].replaceAll('$','')],m=>['w',m[4].toUpperCase()],m=>['o',m[5]]];while((m=TK.exec(s))!==null){let k=0;while(m[k+1]===undefined)k++;t.push(P[k](m));}return t;}
function ps(src){SG=[];RC=[];const ts=tz(src);let i=0;const io=v=>ts[i]!==undefined&&ts[i][0]==='o'&&ts[i][1]===v;const ex=v=>{if(!io(v))throw new SyntaxError;i++;};const ops=['=<><><=>=','&','+-','*/','^'];const be=l=>{let a=l>3?pc():be(l+1),t;while((t=ts[i])&&t[0]==='o'&&ops[l].includes(t[1])){const o=ts[i++][1];a=['b',o,a,l>3?pc():be(l+1)];}return a;};const pr=()=>{const t=ts[i++];if(t[0]==='n'||t[0]==='s')return['l',t[1]];if(t[0]==='r'){const s=t[1].split(':').map(at),a=s[0],b=s[1];if(!b){SG.push(a);return['f',a[0],a[1]];}const g=['g',Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])];RC.push(g);return g;}if(t[0]==='w'){if(io('(')){i++;const a=[];while(!io(')')){a.push(be(0));if(io(','))i++;}ex(')');return['c',t[1],a];}const b={TRUE:true,FALSE:false}[t[1]];return b===undefined?['d',t[1]]:['l',b];}if(t[1]==='('){const x=be(0);ex(')');return x;}throw new SyntaxError;};const un=()=>(io('-')||io('+')?['u',ts[i++][1],un()]:pr());const pc=()=>{let a=un();while(io('%')){i++;a=['p',a];}return a;};return be(0);}
function wb(t){const cs=new Map(),od=[];for(const ln of t.split('\n')){if(!ln)continue;const p=ln.split('\t'),[c,r]=at(p[0]),s=p[1],x={c,r};if(s[0]==='='){x.a=ps(s.slice(1));x.sg=SG;x.rc=RC;od.push(p[0]);}else x.v=s[0]==="'"?s.slice(1):{TRUE:true,FALSE:false}[s]??(/^-?\d+(\.\d+)?$/.test(s)?+s:s);cs.set(r*32+c,x);}
const fs=[...cs.values()].filter(x=>x.a);
for(const f of fs){const o=new Set();for(const s of f.sg){const g=cs.get(s[1]*32+s[0]);if(g&&g.a)o.add(g);}for(const q of f.rc)for(const g of fs)if(g.c>=q[1]&&g.c<=q[3]&&g.r>=q[2]&&g.r<=q[4])o.add(g);f.dp=[...o];}
const cc=new Set();for(const f of fs){const seen=new Set();const reach=v=>{for(const w of v.dp){if(w===f)return 1;if(!seen.has(w)){seen.add(w);if(reach(w))return 1;}}return 0;};if(reach(f))cc.add(f);}
const gt=(c,r)=>{const x=cs.get(r*32+c);if(!x)return null;if(!x.a)return x.v;if(cc.has(x))throw CI;if(x.val===undefined){try{x.val=ev(x.a)??0;}catch(er){x.val=er;}}if(isE(x.val))throw x.val;return x.val;};
const gv=(c,r)=>{try{return gt(c,r);}catch(er){return er;}};
const NT=/^([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)$/;
const tn=v=>{if(isN(v))return v;if(v===null)return 0;if(typeof v==='boolean')return v?1:0;const m=NT.exec(v.trim());if(m===null)throw VL;return m[2]==='%'?+m[1]/100:+m[1];};
const tt=v=>typeof v==='string'?v:v===null?'':typeof v==='boolean'?v?'TRUE':'FALSE':''+(+v.toPrecision(15));
const tb=v=>typeof v==='boolean'?v:v===null?false:isN(v)?v!==0:{TRUE:true,FALSE:false}[v.toUpperCase()]??(()=>{throw VL})();
const rk=v=>isN(v)?0:typeof v==='string'?1:2;
const ord=(a,b)=>{a=a??[0,'',false][rk(b)];b=b??[0,'',false][rk(a)];const x=rk(a),y=rk(b);if(x!==y)return x<y?-1:1;if(x===1){a=a.toLowerCase();b=b.toLowerCase();}return a<b?-1:a>b?1:0;};
const ro=n=>n[0]==='g'?n:n[0]==='f'?['g',n[1],n[2],n[1],n[2]]:null;
const cl=(q,s)=>{const o=[];for(let r=q[2];r<=q[4];r++)for(let c=q[1];c<=q[3];c++)o.push(s?gv(c,r):gt(c,r));return o;};
const each=(a,f)=>{for(const x of a){const q=ro(x);if(q!==null){for(const v of cl(q))if(isN(v))f(v);}else f(tn(ev(x)));}};
const lk=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){const x=l[k];if(x===null||v===null||isE(x)||isE(v)||rk(x)!==rk(v))continue;const o=ord(x,v);if(t===0){if(o===0)return k;}else if(t===1?o<=0:o>=0)f=k;else break;}return f;};
const num=(a,i)=>Math.trunc(tn(ev(a[i])));
const sd=(a,l)=>{const t=tt(ev(a[0]));const n=a.length===2?num(a,1):1;if(n<0)throw VL;return l?t.slice(0,n):n===0?'':t.slice(-n);};
const pt=(a,k)=>{const n=Math.floor(tn(ev(a[0])));if(n<61||n>2958465)throw NU;const t=new Date((n-25569)*864e5);return k===0?t.getUTCFullYear():k===1?t.getUTCMonth()+1:t.getUTCDate();};
const F={
SUM:a=>{let s=0;each(a,v=>s+=v);return fin(s);},
AVERAGE:a=>{let s=0,n=0;each(a,v=>{s+=v;n++;});if(!n)throw DV;return fin(s/n);},
MIN:a=>{let m=0,g=1;each(a,v=>{if(g||v<m){m=v;g=0;}});return m;},
MAX:a=>{let m=0,g=1;each(a,v=>{if(g||v>m){m=v;g=0;}});return m;},
COUNT:a=>{let n=0;for(const x of a){const q=ro(x);if(q!==null){for(const v of cl(q,1))if(isN(v))n++;continue;}let v;try{v=ev(x);}catch(er){continue;}if(isN(v))n++;else if(typeof v==='boolean'||(typeof v==='string'&&NT.test(v.trim())))n++;}return n;},
IF:a=>{if(tb(ev(a[0])))return ev(a[1]);return a.length===3?ev(a[2]):false;},
VLOOKUP:a=>{const v=ev(a[0]);if(v===null)throw NA;const q=ro(a[1]);if(q===null)throw VL;const col=num(a,2);const ap=a.length===4?tb(ev(a[3])):true;if(col<1)throw VL;if(col>q[3]-q[1]+1)throw RF;const k=lk(v,cl(['g',q[1],q[2],q[1],q[4]],1),ap?1:0);if(k<0)throw NA;return gt(q[1]+col-1,q[2]+k);},
INDEX:a=>{const q=ro(a[0]);if(q===null)throw VL;let row=num(a,1),col=1;if(a.length===3)col=num(a,2);else if(q[2]===q[4]&&q[3]>q[1]){col=row;row=1;}if(row<1||col<1)throw VL;if(row>q[4]-q[2]+1||col>q[3]-q[1]+1)throw RF;return gt(q[1]+col-1,q[2]+row-1);},
MATCH:a=>{const v=ev(a[0]);if(v===null)throw NA;const q=ro(a[1]);if(q===null)throw VL;let t=1;if(a.length===3)t=Math.sign(num(a,2));if(q[2]!==q[4]&&q[1]!==q[3])throw NA;const k=lk(v,cl(q,1),t);return k<0?NA:k+1;},
CONCAT:a=>{let s='';for(const x of a){const q=ro(x);for(const v of q!==null?cl(q):[ev(x)])s+=tt(v);}return s;},
LEFT:a=>sd(a,true),
RIGHT:a=>sd(a,false),
LEN:a=>tt(ev(a[0])).length,
DATE:a=>{const y=num(a,0),m=num(a,1),d=num(a,2);if(y<1900||y>9999)throw NU;const s=Date.UTC(y,m-1,d)/864e5+25569;if(s<61||s>2958465)throw NU;return s;},
YEAR:a=>pt(a,0),
MONTH:a=>pt(a,1),
DAY:a=>pt(a,2)};
function ev(n){switch(n[0]){case 'l':return n[1];case 'f':return gt(n[1],n[2]);case 'g':throw VL;case 'd':throw NM;case 'u':return n[1]==='+'?ev(n[2]):-tn(ev(n[2]))||0;case 'p':return tn(ev(n[1]))/100;case 'c':{if(!Object.hasOwn(F,n[1]))throw NM;return F[n[1]](n[2]);}case 'b':return bo(n[1],ev(n[2]),ev(n[3]));}throw 0;}
function bo(op,a,b){if(op==='&')return tt(a)+tt(b);if('<=>'.includes(op[0])){const o=ord(a,b);return{'=':o===0,'<>':o!==0,'<':o<0,'>':o>0,'<=':o<=0,'>=':o>=0}[op];}const x=tn(a),y=tn(b);if(op==='/')return y===0?DV:fin(x/y);if(op==='^'){const p=Math.pow(x,y);if(x===0&&y===0||Number.isNaN(p))throw NU;if(x===0&&y<0)throw DV;return fin(p);}return fin({'+':x+y,'-':x-y,'*':x*y}[op]);}
const fm=v=>isE(v)?v.e:typeof v==='boolean'?(v?'TRUE':'FALSE'):typeof v==='string'?JSON.stringify(v):String(v);
return od.map(ref=>{const[c,r]=at(ref);return `${ref}\t${fm(gv(c,r))}\n`;}).join('');}
for(const id of f.readdirSync(I).sort()){f.mkdirSync(O+'/'+id,{recursive:true});f.writeFileSync(O+'/'+id+'/values.txt',wb(f.readFileSync(I+'/'+id+'/workbook.txt','utf8')));}
