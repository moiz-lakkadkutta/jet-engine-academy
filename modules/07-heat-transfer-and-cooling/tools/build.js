// Build index.html from src/ parts. Usage: node tools/build.js [min]
// "min" needs: npm i terser clean-css (any dir on NODE_PATH).
const fs=require('fs'),path=require('path');const R=path.join(__dirname,'..');const B=path.join(R,'src')+'/';
const parts=['10_phys.js','20_core.js','25_shell.js','28_stage.js','30_ch1.js','31_data1.js','32_ch2.js','33_data2.js','40_two.js','50_gl.js','60_boot.js'];
let js=parts.map(p=>fs.readFileSync(B+p,'utf8')).join('\n');const head=fs.readFileSync(B+'00_head.html','utf8');
(async()=>{let out;
 if(process.argv[2]==='min'){const {minify}=require('terser');const CleanCSS=require('clean-css');
  const r=await minify('{'+js+'}',{compress:{passes:2},mangle:true,format:{ascii_only:false,comments:false}});
  out=head.replace(/<style>([\s\S]*?)<\/style>/,(m,c)=>'<style>'+new CleanCSS({level:1}).minify(c).styles+'</style>')+'\n<script>'+r.code+'</script>\n</body>\n</html>\n';
 } else out=head+'\n<script>\n{\n'+js+'\n}\n</script>\n</body>\n</html>\n';
 fs.writeFileSync(path.join(R,'index.html'),out);fs.writeFileSync('/tmp/h7page.js','{\n'+js+'\n}');console.log('bytes',Buffer.byteLength(out));})();
