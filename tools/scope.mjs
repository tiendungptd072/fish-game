import {execFileSync} from 'node:child_process'
const [role,base='origin/main']=process.argv.slice(2)
if(!['a','b'].includes(role)||base.startsWith('-'))throw Error('bun run scope a|b [base-ref]')
function git(...args){return execFileSync('git',args,{encoding:'utf8'}).trimEnd()}
const ref=git('merge-base',base,'HEAD')
const split=s=>s.split('\0').filter(Boolean)
const files=new Set([...split(git('diff','--name-only','-z','--no-renames',ref,'--')),...split(git('ls-files','--others','--exclude-standard','-z'))])
const allowed=role==='a'?['src/core/','tests/core/','handoff/a/']:['src/client/','tests/client/','public/assets/','handoff/b/']
const blocked=[...files].filter(f=>!allowed.some(prefix=>f.startsWith(prefix))||f.endsWith('/AGENTS.md'))
console.log('M1',role,ref.slice(0,10),files.size,'file(s)')
if(blocked.length){console.error('Ngoài phạm vi PR:',blocked);process.exitCode=1}
