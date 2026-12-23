// Explicit opt-in only. No hooks, no global install, no automatic upgrades.
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {existsSync,mkdirSync,mkdtempSync,readFileSync,writeFileSync,renameSync,rmSync,lstatSync,readdirSync} from 'node:fs'
import {join,resolve} from 'node:path'
import pins from './skills.lock.json' with {type:'json'}
const install=process.argv[2]==='install'
const base='.agents/skills'
function fingerprint(dir){
  const h=createHash('sha256')
  for (const name of readdirSync(dir).sort()){
    if(name==='.fb-pin.json') continue
    const path=join(dir,name),s=lstatSync(path)
    if(s.isSymbolicLink()||(!s.isFile()&&!s.isDirectory())) throw Error('Unexpected file '+path)
    h.update(JSON.stringify([name,s.isDirectory()?'dir':'file']))
    h.update(s.isDirectory()?fingerprint(path):createHash('sha256').update(readFileSync(path)).digest('hex'))
  }
  return h.digest('hex')
}
for(const folder of ['.agents',base]) if(existsSync(folder)&&lstatSync(folder).isSymbolicLink()) throw Error('Symlink: '+folder)
for(const p of pins){
  const target=join(base,p.id)
  const name=p.repo.split('/')[1]
  try{
    if(!existsSync(target)&&install){
      mkdirSync(base,{recursive:true})
      const tmp=mkdtempSync(join(base,'.fb-stage-'))
      try{
        const archive=process.env.FB_SKILL_CACHE?resolve(process.env.FB_SKILL_CACHE,name+'.tar.gz'):join(tmp,'source.tar.gz')
        if(!process.env.FB_SKILL_CACHE)execFileSync('curl',['--fail','--silent','--show-error','--location','--proto','=https','--max-time','300','--output',archive,'https://codeload.github.com/'+p.repo+'/tar.gz/'+p.rev],{stdio:'inherit'})
        if(createHash('sha256').update(readFileSync(archive)).digest('hex')!==p.sha256) throw Error('SHA256 khác bản đã duyệt. Kiểm tra nguồn trước khi đổi lock.')
        const root=name+'-'+p.rev
        execFileSync('tar',['-xzf',archive,'-C',tmp,root+'/'+p.dir+'/',root+'/LICENSE'])
        const src=join(tmp,root,p.dir)
        if(!readFileSync(join(src,'SKILL.md'),'utf8').split(/\r?\n/).includes('name: '+p.id))throw Error('Sai tên skill')
        renameSync(join(tmp,root,'LICENSE'),join(src,'UPSTREAM-LICENSE.txt'))
        writeFileSync(join(src,'.fb-pin.json'),JSON.stringify({rev:p.rev,tree:fingerprint(src)}))
        renameSync(src,target)
      } finally {rmSync(tmp,{recursive:true,force:true})}
    }
    if(!existsSync(target)||lstatSync(target).isSymbolicLink()||!existsSync(join(target,'.fb-pin.json'))) throw Error('Thiếu bản cài cục bộ có dấu phiên bản. Không ghi đè thư mục có sẵn.')
    const info=JSON.parse(readFileSync(join(target,'.fb-pin.json'),'utf8'))
    if(info.rev!==p.rev||info.tree!==fingerprint(target))throw Error('Thư mục đã đổi. Đối chiếu trước khi cập nhật.')
    console.log('OK',p.id,info.rev,info.tree.slice(0,12))
  }catch(err){console.error(p.id,err.message);process.exitCode=1}
}
