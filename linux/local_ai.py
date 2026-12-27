import http.client
import threading
import json

def request(payload):
    conn = http.client.HTTPConnection('127.0.0.1',11434,timeout=120 if payload else 4)
    try:
        if payload=='stats':
            conn.request('GET','/api/ps')
        elif payload:
            data=json.loads(payload)
            if not isinstance(data.get('model'),str) or 'cloud' in data['model'].lower():
                raise ValueError('Choose a local model')
            conn.request('POST','/api/generate',payload.encode(),{'Content-Type':'application/json'})
        else:
            conn.request('GET','/api/tags')
        response=conn.getresponse()
        result=response.read(1048577)
        if len(result)>1048576 or 300<=response.status<400:
            raise ValueError('Unexpected model response')
        return result.decode()
    finally:
        conn.close()

def query(token,payload,callback):
    def run():
        try:
            callback(token,request(payload),'')
        except (OSError,ValueError,http.client.HTTPException) as e:
            callback(token,'','Check local Ollama on port 11434. '+str(e))
    threading.Thread(target=run,daemon=True).start()
