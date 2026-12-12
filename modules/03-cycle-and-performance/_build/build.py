import re,os,sys
import os
H=os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0,H)
import classcheck
S=os.path.join(H,'src')+'/'
OUT=os.path.join(H,'..','index.html')
# class-name collisions between stage chrome and lesson content fail the build (critique 2, P0-2)
_cc=classcheck.check(S)
if _cc:
    print('BUILD FAILED: class collisions\n  '+'\n  '.join(_cc)); sys.exit(1)
order=['cyc.js','freeze.js','core.js','stage.js','gl3d.js','toys.js','instr.js','instr2.js','instr3.js','instr4.js','content.js','render.js','app.js']
# kit files for "Freeze your cycle" (engine deck): the simulator core, JetRef and kit/sim, each a UMD global
ROOT=os.path.normpath(os.path.join(H,'..','..','..'))
KIT=['simulator/core/engine-sim.js','kit/reference/reference.js','kit/sim/safejson.js','kit/sim/deck-migrate.js','kit/sim/registry.js','kit/sim/deck.js']
js=''.join("\n/* ---- "+k+" ---- */\n"+open(os.path.join(ROOT,k)).read()+"\n" for k in KIT)
js+="(function () {\n'use strict';\n"
for f in order:
    t=open(S+f).read()
    t=t.replace("'use strict';\n","",1) if f=='core.js' else t
    js+="\n/* ---- "+f+" ---- */\n"+t
js+="\ntry { boot(); } catch (e) { console.error('[module C] boot failed', e); var s = document.getElementById('shb'); if (s) s.innerHTML = '<p style=\"padding:24px\">Something went wrong while starting this page. Reload to try again.</p>'; }\n})();\n"
# light minify: strip leading indentation and full-line comments
def mini(t):
    out=[]
    for line in t.split('\n'):
        l=line.strip()
        if not l: continue
        out.append(l)
    r='\n'.join(out)
    import re
    r=re.sub(r'/\*.*?\*/','',r,flags=re.S)
    r=re.sub(r'\s*([{};,>])\s*',r'\1',r)
    r=re.sub(r';}','}',r)
    return r
css=open(S+'style.css').read()+'\n'+(open(S+'stage.css').read() if os.path.exists(S+'stage.css') else '')
html=open(S+'shell.html').read()
open(os.path.join(H,'.tmp-full.js'),'w').write(js)
import subprocess
subprocess.run(['node',os.path.join(H,'mini.js'),os.path.join(H,'.tmp-full.js'),os.path.join(H,'.tmp-min.js')],check=True)
jsm=open(os.path.join(H,'.tmp-min.js')).read().replace('</script','<\\/script'); cssm=mini(css)
html=html.replace('/*@@CSS@@*/',cssm).replace('/*@@JS@@*/',jsm)
open(OUT,'w').write(html)
open(os.path.join(H,'.tmp-extracted.js'),'w').write(jsm)
# inline the kit's course bar files (data-inline in shell.html) in place
subprocess.run(['node',os.path.join(ROOT,'tools','build.mjs'),OUT,OUT],check=True,stdout=subprocess.DEVNULL)
html=open(OUT).read()
print('bytes',len(html.encode()), 'js',len(jsm.encode()),'css',len(cssm.encode()))
