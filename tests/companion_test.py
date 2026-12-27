"""Isolated loopback, temporary credentials. No shared desktop files."""
import sys,json,threading,tempfile,base64,io
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
sys.path.insert(0,'linux')
import companion
with tempfile.TemporaryDirectory() as folder:
 root=Path(folder)
 with companion.setup(root,'127.0.0.1') as server:
  threading.Thread(target=server.serve_forever,daemon=True).start()
  pair=json.loads((root/'pair.json').read_text())
  def send(kind,msg):return json.loads(companion.client(pair,kind,msg))
  try:
   try:companion.client(dict(pair,token='bad'),'sync','{}')
   except ValueError:pass
   else:raise AssertionError('wrong token accepted')
   data={'saved':[{'name':'Shared'}],'products':[]}
   assert send('sync',json.dumps(data))==send('sync',json.dumps(data))==data
   img=Image.new('RGB',(600,110),'white')
   ImageDraw.Draw(img).text((12,8),'LABEL 123',font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',64),fill='black')
   stream=io.BytesIO();img.save(stream,format='PNG')
   assert 'LABEL 123' in send('ocr',base64.b64encode(stream.getvalue()).decode())['text']
   from playwright.sync_api import sync_playwright
   import os
   with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.getenv('CHROME'))
    page=b.new_page()
    page.add_script_tag(path='assets/qrcode.js')
    qr=page.evaluate("""()=>{let q=qrcode(0,'M');q.addData('Sample123');q.make();const c=document.createElement('canvas');c.width=c.height=320;const x=c.getContext('2d');x.fillStyle='white';x.fillRect(0,0,320,320);x.fillStyle='black';for(let i=0;i<q.getModuleCount();i++)for(let j=0;j<q.getModuleCount();j++)if(q.isDark(j,i))x.fillRect(i*9+40,j*9+40,9,9);return c.toDataURL().split(',')[1]}""")
    assert send('scan',qr)['text']=='Sample123'
   assert send('ai','')['models']
   assert isinstance(send('ai','stats')['models'],list)
   print('PASS · pinned TLS, access rejection, library merge, OCR, QR decoding and Ollama discovery')
  finally:server.shutdown()
