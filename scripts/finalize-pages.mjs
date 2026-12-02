import fs from 'node:fs/promises';import path from 'node:path';
const base=(process.env.DEPLOY_BASE||'/').replace(/\/?$/,'/');
// Public JSON contains absolute resource paths outside Vite's module graph.
// Prefix only root-relative local asset strings, never external source URLs.
const root=/(["'`(])\/(data|models|images|materials|fonts)(?=\/)/g;
async function visit(dir){for(const e of await fs.readdir(dir,{withFileTypes:true})){const file=path.join(dir,e.name);if(e.isDirectory())await visit(file);else if(/\.(html|js|css|json)$/.test(file)){let text=await fs.readFile(file,'utf8');if(base!=='/'){const next=text.replace(root,(_,delimiter,folder)=>delimiter+base+folder);if(next!==text)await fs.writeFile(file,next);}}}}
await visit('dist');await fs.writeFile('dist/.nojekyll','');
console.log('Static site prepared for '+base);
