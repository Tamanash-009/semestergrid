export const DAYS=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
export const TYPES=['Lecture','Lab','Seminar','Personal'];
export const MAX=140;
const validDay = d=>Number.isInteger(d)&&d>=0&&d<7;
const asMin=s=>typeof s==='string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(s)?Number(s.slice(0,2))*60+Number(s.slice(3)):-1;
export function validate(input){
  if(!input||typeof input!=='object') throw Error('Invalid timetable entry.');
  const title=String(input.title??'').trim(), location=String(input.location??'').trim();
  if(!title||title.length>80||location.length>80) throw Error('Use a title of 1–80 characters and a location of at most 80.');
  if(!validDay(input.day)) throw Error('Choose a day.');
  if(asMin(input.start)<0||asMin(input.end)<=asMin(input.start)) throw Error('End time must be after start time.');
  if(!TYPES.includes(input.type)) throw Error('Choose a class type.');
  if(typeof input.id!=='string'||!/^[-\w]{1,80}$/.test(input.id)) throw Error('Invalid entry ID.');
  return {id:input.id,title,location,day:input.day,start:input.start,end:input.end,type:input.type};
}
export function validEntries(entries) {
  if(!Array.isArray(entries)||entries.length>MAX) throw Error('Timetable exceeds available capacity.');
  const ids=new Set(); return entries.map(item=>{let e=validate(item);if(ids.has(e.id))throw Error('Duplicate entry ID.');ids.add(e.id);return e});
}
export const order=(a,b)=>a.day-b.day||a.start.localeCompare(b.start)||a.end.localeCompare(b.end)||a.title.localeCompare(b.title);
export function conflicts(entries){
  const pairs=[];for(let i=0;i<entries.length;i++)for(let j=i+1;j<entries.length;j++){
    const a=entries[i],b=entries[j];
    if(a.day===b.day&&asMin(a.start)<asMin(b.end)&&asMin(b.start)<asMin(a.end)) pairs.push([a,b]);
  }return pairs;
}
export function minutes(entries){return entries.reduce((n,e)=>n+asMin(e.end)-asMin(e.start),0);}
function parseDate(s){
  if(typeof s!=='string'||!/^20\d\d-\d\d-\d\d$/.test(s)) throw Error('Use a valid date between 2000 and 2099.');
  let d=new Date(s+'T00:00:00Z');if(!Number.isFinite(+d)||d.toISOString().slice(0,10)!==s)throw Error('Use a valid calendar date.');return d;
}
export function monday(s){const d=parseDate(s);if(d.getUTCDay()!==1)throw Error('Choose a Monday as the first day of the export.');return d;}
export function dates(start, weeks){
  const d=monday(start);
  if(!Number.isInteger(weeks)||weeks<1||weeks>16)throw Error('Export 1–16 whole weeks.');
  return Array.from({length:weeks*7},(_,i)=>new Date(+d+i*86400000).toISOString().slice(0,10));
}
const esc=s=>String(s).replace(/\\/g,'\\\\').replace(/\r\n|\r|\n/g,'\\n').replace(/;/g,'\\;').replace(/,/g,'\\,');
function fold(line){
 let output='',count=0; const encoder=new TextEncoder();
 for(const ch of line){const size=encoder.encode(ch).length;if(count+size>75){output+='\r\n ';count=1}output+=ch;count+=size}return output
}
const iso=d=>d.toISOString().replace(/[-:]/g,'').replace(/\.\d+Z/,'Z');
const utc=(day,time)=>iso(new Date(+new Date(day+'T'+time+':00Z')-330*60000));
export function ics(entries, start, weeks, generated=new Date()){
 const list=validEntries(entries).sort(order), timeline=dates(start,weeks);
 if(!list.length)throw Error('Add at least one entry before exporting.');
 const out=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//SemesterGrid//Weekly Planner 1.1//EN','CALSCALE:GREGORIAN','METHOD:PUBLISH','X-WR-CALNAME:SemesterGrid'];
 for(let i=0;i<timeline.length;i++) for(const e of list.filter(e=>e.day===i%7)){
 const d=timeline[i];out.push('BEGIN:VEVENT','UID:'+e.id+'-'+d+'@semestergrid.local','DTSTAMP:'+iso(generated),'DTSTART:'+utc(d,e.start),'DTEND:'+utc(d,e.end),'SUMMARY:'+esc(e.title),'LOCATION:'+esc(e.location),'DESCRIPTION:'+esc(e.type+' (Asia/Kolkata schedule)'),'END:VEVENT');
 }
 out.push('END:VCALENDAR');return out.map(fold).join('\r\n')+'\r\n';
}
export function currentMonday(now=new Date()){
 const local=new Date(+now+330*60000),offset=(local.getUTCDay()+6)%7;return new Date(+local-offset*86400000).toISOString().slice(0,10);
}
export const demo=()=>[
 {id:'demo-a',title:'Cloud Architecture',location:'Room C-212',day:0,start:'09:00',end:'10:00',type:'Lecture'},
 {id:'demo-b',title:'Python Lab',location:'Lab 02',day:0,start:'10:15',end:'11:45',type:'Lab'},
 {id:'demo-c',title:'Database Systems',location:'Room A-105',day:1,start:'11:00',end:'12:00',type:'Lecture'},
 {id:'demo-d',title:'Design Studio',location:'Studio 4',day:2,start:'09:30',end:'11:00',type:'Seminar'},
 {id:'demo-e',title:'Git Workshop',location:'Lab 03',day:2,start:'10:30',end:'11:30',type:'Lab'},
 {id:'demo-f',title:'Computer Networks',location:'Room C-213',day:3,start:'14:00',end:'15:00',type:'Lecture'},
 {id:'demo-g',title:'Project Sprint',location:'Library',day:4,start:'10:00',end:'11:30',type:'Personal'}
];
