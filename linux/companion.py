"""Optional LAN companion. Run explicitly on a trusted desktop. No printer interface."""
import argparse, base64, http.client, http.server, ipaddress, json, os, secrets
import ssl, subprocess, threading
from pathlib import Path
from local_ai import request

LIMIT=6*1024*1024
def private(address):
    ip=ipaddress.IPv4Address(address)
    if not any(ip in ipaddress.ip_network(n) for n in ('127.0.0.0/8','10.0.0.0/8','172.16.0.0/12','192.168.0.0/16')):
        raise ValueError('Use a private IPv4 address')
    return str(ip)

def client(pair,action,data):
    host=private(pair['host'])
    context=ssl.SSLContext(ssl.PROTOCOL_TLS_CLIENT)
    context.load_verify_locations(cadata=pair['cert'])
    conn=http.client.HTTPSConnection(host,18443,context=context,timeout=125)
    try:
        conn.request('POST','/'+action,data.encode(),{'Authorization':'Bearer '+pair['token']})
        res=conn.getresponse()
        raw=res.read(LIMIT+1)
        if res.status!=200 or len(raw)>LIMIT:raise ValueError('Companion request failed')
        return raw.decode()
    finally:conn.close()

def query(token,pair,action,data,reply):
    def run():
        try:result=client(json.loads(pair),action,data)
        except Exception:reply(token,'','Check pairing, server, installed tools and network.');return
        reply(token,result,'')
    threading.Thread(target=run,daemon=True).start()

def dispatch(action,body,root):
    if action=='ai':
        if body in ('','stats'):return request(body)
        obj=json.loads(body)
        model=obj['model']
        if model not in [m['name'] for m in json.loads(request(''))['models'] if not m.get('remote_host') and not m.get('remote_model')]:
            raise ValueError()
        payload={k:obj[k] for k in ('model','system','prompt','format') if k in obj}
        payload.update(think=False,stream=False,keep_alive='2m',options=dict(num_ctx=4096,num_predict=1100,temperature=.35))
        return request(json.dumps(payload))
    if action=='sync':
        other=json.loads(body)
        path=root/'library.json'
        with syncLock:
            current=json.loads(path.read_text()) if path.exists() else {'saved':[],'products':[]}
            for key,n in [('saved',499),('products',200)]:
                if not isinstance(other[key],list):raise ValueError()
                for item in other[key]:
                    if not isinstance(item,dict):raise ValueError()
                    if item not in current[key]:current[key].append(item)
                if len(current[key])>n:raise ValueError()
            result=json.dumps(current,ensure_ascii=False,separators=(',',':'))
            if len(result.encode())>LIMIT:raise ValueError()
            tmp=path.with_suffix('.tmp')
            tmp.write_text(result);tmp.replace(path)
            return result
    if action in ('ocr','scan'):
        image=base64.b64decode(body,validate=True)
        if not image.startswith(b'\x89PNG\r\n\x1a\n') or not all(0<int.from_bytes(image[i:i+4],'big')<=2400 for i in [16,20]):raise ValueError()
        if action=='ocr':
            text=subprocess.run(['tesseract','stdin','stdout','--psm','6'],input=image,stdout=subprocess.PIPE,stderr=subprocess.DEVNULL,timeout=20,check=True).stdout.decode()
        else:
            import ctypes as C
            from PIL import Image
            from io import BytesIO
            with Image.open(BytesIO(image)) as pic:
                pixels=pic.convert('L')
            lib=C.CDLL('libzbar.so.0')
            ptr=C.c_void_p
            def call(name,ret,args,*values):
                f=getattr(lib,'zbar_'+name);f.argtypes=args;f.restype=ret
                return f(*values)
            reader=call('image_scanner_create',ptr,[])
            frame=call('image_create',ptr,[])
            data=pixels.tobytes()
            try:
                call('image_set_format',None,[ptr,C.c_ulong],frame,int.from_bytes(b'Y800','little'))
                call('image_set_size',None,[ptr,C.c_uint,C.c_uint],frame,*pixels.size)
                call('image_set_data',None,[ptr,C.c_char_p,C.c_ulong,ptr],frame,data,len(data),None)
                call('scan_image',C.c_int,[ptr,ptr],reader,frame)
                symbol=call('image_first_symbol',ptr,[ptr],frame)
                text=call('symbol_get_data',C.c_char_p,[ptr],symbol).decode() if symbol else ''
            finally:
                call('image_destroy',None,[ptr],frame);call('image_scanner_destroy',None,[ptr],reader)
        return json.dumps({'text':text[:800]})
    raise ValueError()

syncLock=threading.Lock()
class Handler(http.server.BaseHTTPRequestHandler):
    def log_message(self,*args):pass
    def do_POST(self):
        if not secrets.compare_digest(self.headers.get('Authorization','').encode(),self.server.secret):
            self.send_error(403);return
        try:
            size=int(self.headers['Content-Length'])
            if not 0<=size<=LIMIT:raise ValueError()
            data=self.rfile.read(size).decode()
            result=dispatch(self.path[1:],data,self.server.root).encode()
            if len(result)>LIMIT:raise ValueError()
        except Exception:self.send_error(400);return
        self.send_response(200);self.send_header('Content-Type','application/json')
        self.send_header('Content-Length',str(len(result)));self.end_headers();self.wfile.write(result)

def setup(root,host):
    root.mkdir(mode=0o700,parents=True,exist_ok=True)
    pair=root/'pair.json'
    key=root/'key.pem'
    cert=root/'cert.pem'
    if not pair.exists():
        subprocess.run(['openssl','req','-x509','-newkey','rsa:3072','-nodes','-days','365','-subj','/CN=LabelForge','-addext','subjectAltName=IP:'+private(host),'-keyout',str(key),'-out',str(cert)],stderr=subprocess.DEVNULL,check=True)
        pair.write_text(json.dumps(dict(host=host,cert=cert.read_text(),token=secrets.token_urlsafe(32))))
    config=json.loads(pair.read_text())
    if config['host']!=host:raise ValueError('Re-pair for a changed address')
    tls=ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
    tls.load_cert_chain(cert,key)
    server=http.server.ThreadingHTTPServer((private(host),18443),Handler)
    server.secret=('Bearer '+config['token']).encode()
    server.root=root
    server.socket=tls.wrap_socket(server.socket,server_side=True)
    return server

if __name__=='__main__':
    os.umask(0o077)
    parser=argparse.ArgumentParser()
    parser.add_argument('host',type=private)
    root=Path.home()/'.local/share/labelforge-companion'
    with setup(root,parser.parse_args().host) as server:
        print('Keep pairing file private:',root/'pair.json',flush=True)
        server.serve_forever()
