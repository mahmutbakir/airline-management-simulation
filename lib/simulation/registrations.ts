export function registrationSeed(name:string){
 const parts=(name||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().match(/[A-Z]+/g)||[];
 if(parts.length>=3)return (((parts[0]||'A')[0]||'A')+((parts[1]||'A')[0]||'A')+((parts[2]||'A')[0]||'A')).padEnd(3,'A').slice(0,3);
 if(parts.length===2)return (((parts[0]||'AA').slice(0,2))+(((parts[1]||'A')[0])||'A')).padEnd(3,'A').slice(0,3);
 return (parts[0]||'AIR').slice(0,3).padEnd(3,'A');
}
function codeToNum(code:string){return [...code].reduce((n,c)=>n*26+(c.charCodeAt(0)-65),0)}
function numToCode(n:number){let out=''; for(let i=0;i<3;i++){out=String.fromCharCode(65+(n%26))+out;n=Math.floor(n/26)} return out}
export function nextRegistration(name:string,existing:string[]){
 const seed=registrationSeed(name); let n=codeToNum(seed); const used=new Set(existing);
 for(let i=0;i<26*26*26;i++){const reg='TC-'+numToCode((n+i)%(26*26*26)); if(!used.has(reg))return reg}
 throw new Error('No registration available');
}
