const {Linter}=require('/opt/node-tools/node_modules/eslint');
const fs=require('fs');
const code=fs.readFileSync(process.argv[2]||require('os').tmpdir()+'/arch-all.js','utf8');
const linter=new Linter();
const msgs=linter.verify(code,{languageOptions:{ecmaVersion:2022,sourceType:'script',globals:require('./globals.json')},rules:{'no-undef':2,'no-unused-vars':[1,{vars:'all',args:'none'}],'no-redeclare':2,'no-dupe-keys':2,'no-const-assign':2}});
const und={},unused=[];
for(const m of msgs){ if(m.ruleId==='no-undef'){const n=m.message.match(/'(.+)'/)[1];(und[n]=und[n]||[]).push(m.line);} else if(m.ruleId==='no-unused-vars') unused.push(m.message.match(/'(.+?)'/)[1]); else console.log(m.line,m.ruleId,m.message);}
console.log('UNDEF:');for(const k in und)console.log(' ',k,und[k].slice(0,6).join(','));
if(process.argv[3])console.log('UNUSED:',unused.join(' '));
