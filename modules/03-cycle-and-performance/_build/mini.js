const {minify}=require('terser');const fs=require('fs');
(async()=>{const src=fs.readFileSync(process.argv[2],'utf8');const r=await minify(src,{compress:false,mangle:false,format:{comments:false,ascii_only:false}});fs.writeFileSync(process.argv[3],r.code);})().catch(e=>{console.error(e);process.exit(1)});
