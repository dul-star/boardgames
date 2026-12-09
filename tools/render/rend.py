import sys,base64,json
from playwright.sync_api import sync_playwright
# 사용: rend.py 출력폴더 elev 이름... (glb/bg_<이름>_LowPoly_Textured_00001_.glb)
out,elev=sys.argv[1],float(sys.argv[2]);rim=float(sys.argv[3]) if len(sys.argv)>3 and sys.argv[3].replace('.','').isdigit() else .6;names=[a for a in sys.argv[3:] if not a.replace('.','').isdigit()]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=b.new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:m.type=='error' and errs.append(m.text))
    pg.goto('http://localhost:8777/r.html');import os
    pg.evaluate('window.KEYV='+os.environ.get('KEY','0'));pg.wait_for_function('window.ready',timeout=20000)
    for n in names:
        d=pg.evaluate(f"renderGLB('glb/bg_{n}_LowPoly_Textured_00001_.glb',512,{elev},{rim})")
        open(f'{out}/{n}.png','wb').write(base64.b64decode(d.split(',')[1]));print('ok',n)
    print(errs[:3])
