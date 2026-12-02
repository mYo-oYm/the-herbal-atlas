import fs from 'node:fs/promises';
await fs.rm('docs',{recursive:true,force:true});await fs.cp('dist','docs',{recursive:true});
console.log('Ready for GitHub Pages: main branch /docs');
