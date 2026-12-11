const fs=require('fs'),path=require('path');
const dir=process.argv[2];
for(const f of fs.readdirSync(dir).filter(x=>x.endsWith('.html')).sort()){
  const s=fs.readFileSync(path.join(dir,f),'utf8');
  const css=(s.match(/<style[^>]*>[\s\S]*?<\/style>/g)||[]).join('\n');
  const vars={};for(const m of css.matchAll(/(--[\w-]+)\s*:\s*([^;}{]+)/g)){if(!(m[1] in vars))vars[m[1]]=m[2].trim()}
  const pick=k=>Object.keys(vars).filter(v=>k.test(v)).slice(0,8).map(v=>v+'='+vars[v].slice(0,24)).join(' ');
  const fonts=[...new Set([...s.matchAll(/family=([\w+]+)/g)].map(m=>m[1]))].join(',');
  const three=[...new Set([...s.matchAll(/three(?:\.js)?[@\/]r?(0?\.?\d{3})/g)].map(m=>m[1]))].join(',');
  const theme=['theme-light','theme-dark','data-theme','JetTheme','prefers-color-scheme'].filter(k=>s.includes(k)).join(',');
  const fov=[...new Set([...s.matchAll(/PerspectiveCamera\(\s*([\d.]+)/g)].map(m=>m[1]))].join(',');
  const tone=[...new Set([...s.matchAll(/(\w+ToneMapping)\b/g)].map(m=>m[1]))].join(',');
  const kit=s.includes('One Breath design tokens')?'KIT':'';
  console.log(`\n### ${f} ${kit} three=${three} fov=${fov} tone=${tone}\n fonts=${fonts}\n theme=${theme}\n hot/cold: ${pick(/hot|cold|temp|warm|cool/i)}\n bg: ${pick(/^--(bg|stage|sheet|paper|surface|ink|fg|text)/)}\n accent: ${pick(/accent|brand|primary/)}\n nvars=${Object.keys(vars).length}`);
}
