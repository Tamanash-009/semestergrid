import { cp, mkdir, readdir } from 'node:fs/promises';
await mkdir('dist',{recursive:true});
for(const entry of await readdir('public')) await cp('public/'+entry,'dist/'+entry,{recursive:true});
console.log('Static production assets staged in dist.');
