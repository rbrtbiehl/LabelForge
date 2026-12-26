"""User-requested version check. No credentials, local designs or device IDs."""
import http.client
import json

REPOSITORY = 'rbrtbiehl/LabelForge'
RELEASES = 'https://github.com/'+REPOSITORY+'/releases'

def latest():
    conn=http.client.HTTPSConnection('api.github.com',timeout=10)
    try:
        conn.request('GET','/repos/'+REPOSITORY+'/releases/latest',
                     headers={'User-Agent':'LabelForge','Accept':'application/vnd.github+json'})
        reply=conn.getresponse()
        if reply.status!=200:
            return ''
        data=json.loads(reply.read(512*1024))
        tag=data.get('tag_name')
        if isinstance(tag,str) and not data.get('prerelease') and not data.get('draft'):
            return tag
    except (OSError,ValueError,http.client.HTTPException,AttributeError):
        pass
    finally:
        conn.close()
    return ''
