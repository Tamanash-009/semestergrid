import {DAYS,TYPES,MAX,validate,validEntries,order,minutes,conflicts,ics,currentMonday,demo} from './model.js';
const $=id=>document.getElementById(id), el=(tag,text,cls)=>{let x=document.createElement(tag);if(text!=null)x.textContent=text;if(cls)x.className=cls;return x};
const KEY='semestergrid-v1';let entries=[],raw=null,editing=null,dayFilter=-1,confirmAction=null,installPrompt=null;
function say(text,error=false){let a=$('alert');a.textContent=text;a.classList.toggle('error',error);a.hidden=false}
function read(){
 try{raw=localStorage.getItem(KEY);if(!raw){entries=[];return}let r=JSON.parse(raw);if(r.version!==1)throw Error();entries=validEntries(r.entries);}
 catch{entries=[];say('Stored timetable could not be read. Your original browser data has not been overwritten. You can restore a valid backup.',true)}
}
function save(next,allowReplace=false){
 try{const latest=localStorage.getItem(KEY);if(latest!==raw){read();render();throw Error('The timetable changed in another tab. Review the new entries and try again.')}
 if(raw&&!allowReplace){try{const original=JSON.parse(raw);if(original.version!==1)throw Error();validEntries(original.entries)}catch{throw Error('Restore a valid backup before changing the unreadable timetable.')}}const checked=validEntries(next),str=JSON.stringify({version:1,entries:checked});localStorage.setItem(KEY,str);raw=str;entries=checked;render();return true}
 catch(e){say(e.message||'Could not save to this browser.',true);return false}
}
function confirm(title,message,fn){$('confirmTitle').textContent=title;$('confirmText').textContent=message;confirmAction=fn;$('confirmDialog').showModal()}
function btn(text,callback,cls=''){let x=el('button',text,cls);x.type='button';x.addEventListener('click',callback);return x}
function selectFill(id,values){values.forEach((v,i)=>{let opt=el('option',v);opt.value=id==='day'?String(i):v;$(id).append(opt)})}
function render(){
 const pairs=conflicts(entries),flagged=new Set(pairs.flatMap(p=>p.map(e=>e.id)));
 $('count').textContent=String(entries.length);const mins=minutes(entries);$('hours').textContent=Math.floor(mins/60)+'h'+(mins%60?' '+mins%60+'m':'');$('overlap').textContent=String(pairs.length);
 $('conflictNote').textContent=pairs.length?'Review flagged class pairs':'No conflicting classes';$('overlap').closest('div').classList.toggle('active',!!pairs.length);
 const filter=$('filter');for(const b of filter.querySelectorAll('button'))b.setAttribute('aria-pressed',String(Number(b.dataset.day)===dayFilter));
 const grid=$('grid');grid.classList.toggle('single',dayFilter!==-1);grid.replaceChildren();
 for(let i=0;i<7;i++){const col=el('article',null,'daycol');col.hidden=dayFilter!==-1&&dayFilter!==i;const list=entries.filter(e=>e.day===i).sort(order);
 let head=el('div',null,'dayhead');head.append(el('h3',DAYS[i]),el('span',String(list.length).padStart(2,'0')));col.append(head);let wrap=el('div',null,'classlist');
 if(!list.length)wrap.append(el('div','Nothing scheduled','empty'));
 for(const e of list){const card=el('article',null,'classcard');card.dataset.type=e.type;if(flagged.has(e.id))card.classList.add('conflict');card.append(el('div',e.start+' – '+e.end,'time'),el('h4',e.title));if(flagged.has(e.id))card.append(el('span','⚠ Time conflict','badge'));card.append(el('p',e.type+(e.location?' · '+e.location:'')));const actions=el('div',null,'card-actions');
 const edit=btn('Edit',()=>openEntry(e));edit.setAttribute('aria-label','Edit '+e.title);const del=btn('Delete',()=>confirm('Remove class?',e.title+' will be removed from your timetable.',()=>{if(save(entries.filter(v=>v.id!==e.id)))say('Class removed.')}));del.setAttribute('aria-label','Delete '+e.title);actions.append(edit,del);card.append(actions);wrap.append(card)}
 col.append(wrap);const add=btn('+ Add',()=>openEntry(null,i),'add-day');add.setAttribute('aria-label','Add class on '+DAYS[i]);col.append(add);grid.append(col)}
 const dest=$('conflictList');dest.replaceChildren();if(!pairs.length)dest.append(el('p','✓ Your timetable has no overlapping entries.','empty'));for(const [a,b] of pairs){const row=el('div',null,'conflictitem');row.append(el('strong',a.title+' ↔ '+b.title),el('small',DAYS[a.day]+' · '+a.start+'–'+a.end+' overlaps '+b.start+'–'+b.end));dest.append(row)}
}
function openEntry(item,day=0){editing=item?.id??null;$('editorTitle').textContent=item?'Edit class':'Add class';$('title').value=item?.title??'';$('location').value=item?.location??'';$('day').value=String(item?.day??day);$('type').value=item?.type??'Lecture';$('start').value=item?.start??'09:00';$('end').value=item?.end??'10:00';$('entryError').textContent='';$('editor').showModal();$('title').focus();}
function download(name,data,mime){const u=URL.createObjectURL(new Blob([data],{type:mime}));const a=el('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1500)}
selectFill('day',DAYS);selectFill('type',TYPES);[-1,0,1,2,3,4,5,6].forEach(i=>{const b=btn(i<0?'All':DAYS[i].slice(0,3),()=>{dayFilter=i;render()});b.dataset.day=String(i);b.setAttribute('aria-label',i<0?'All days':DAYS[i]);$('filter').append(b)});
document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>$ (b.dataset.close).close()));
$('confirmed').addEventListener('click',()=>{const fn=confirmAction;confirmAction=null;$('confirmDialog').close();fn?.()});
$('add').addEventListener('click',()=>openEntry(null,dayFilter<0?0:dayFilter));
$('entryForm').addEventListener('submit',e=>{e.preventDefault();try{if(!editing&&entries.length>=MAX)throw Error('Maximum '+MAX+' entries reached.');let v=validate({id:editing||crypto.randomUUID(),title:$('title').value,location:$('location').value,day:Number($('day').value),start:$('start').value,end:$('end').value,type:$('type').value});if(editing&&!entries.some(e=>e.id===editing))throw Error('This entry no longer exists.');const next=editing?entries.map(e=>e.id===editing?v:e):[...entries,v];if(save(next)){say(editing?'Class updated.':'Class added.');$('editor').close()}}catch(err){$('entryError').textContent=err.message}});
$('demo').addEventListener('click',()=>{const load=()=>{if(save(demo()))say('Sample timetable loaded. Fictional classes only.')};if(entries.length)confirm('Replace timetable with sample?', 'Existing entries will be replaced. Download a backup first if you need them.',load);else load()});
$('export').addEventListener('click',()=>{$('weekStart').value=currentMonday();$('weeks').value='1';$('exportError').textContent='';$('exportDialog').showModal()});
$('exportForm').addEventListener('submit',e=>{e.preventDefault();try{download('semestergrid-'+$('weekStart').value+'.ics',ics(entries,$('weekStart').value,Number($('weeks').value)),'text/calendar;charset=utf-8');$('exportDialog').close();say('Calendar file created. Import it in your calendar app.')}catch(err){$('exportError').textContent=err.message}});
$('about').addEventListener('click',()=>$('overview').showModal());
function closeMenu(){$('menu').hidden=true;$('menuBtn').setAttribute('aria-expanded','false')}
$('menuBtn').addEventListener('click',()=>{let open=$('menu').hidden;$('menu').hidden=!open;$('menuBtn').setAttribute('aria-expanded',String(open))});document.addEventListener('click',e=>{if(!e.target.closest('#menu,#menuBtn'))closeMenu()});document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});
$('backup').addEventListener('click',()=>{closeMenu();download('semestergrid-backup.json',JSON.stringify({version:1,entries},null,2),'application/json')});
$('restore').addEventListener('click',()=>{closeMenu();$('restoreFile').click()});
$('restoreFile').addEventListener('change',async e=>{let f=e.target.files[0];e.target.value='';if(!f)return;try{if(f.size>200000)throw Error('Backup exceeds 200 KB.');const json=JSON.parse(await f.text());if(json.version!==1)throw Error('Backup version not supported.');const incoming=validEntries(json.entries);confirm('Restore timetable?',incoming.length+' entries will replace your local timetable. Export a backup first if needed.',()=>{if(save(incoming,true))say('Backup restored.')})}catch(err){say('Restore failed: '+err.message,true)}});
$('print').addEventListener('click',()=>{closeMenu();window.print()});
window.addEventListener('storage',e=>{if(e.key===KEY){read();render();if($('editor').open)$('editor').close();say('Timetable updated from another tab. Check current entries before editing.')}});
function online(){$('network').textContent=navigator.onLine?'Local-first':'Offline ready'}window.addEventListener('online',online);window.addEventListener('offline',online);online();
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;$('install').hidden=false});$('install').addEventListener('click',async()=>{closeMenu();if(installPrompt){await installPrompt.prompt();installPrompt=null;$('install').hidden=true}});
read();render();if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>say('Offline installation unavailable; local planning still works.',true));requestAnimationFrame(()=>$('boot').classList.add('ready'));
