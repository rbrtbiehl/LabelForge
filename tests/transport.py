import sys,pathlib,base64,threading
sys.path.insert(0,str(pathlib.Path(__file__).resolve().parents[1]/'linux'))
from p12 import validate,candidates,transmit,DEV
raw=bytes(range(256))*15
data=base64.b64encode(raw).decode()
class Fast:
    def wait(self,_): return False
    def is_set(self):return False
out=[]
transmit(validate([data]),out.append,Fast())
assert len(out)==200 and b''.join(out[7:-1])==raw
assert out[6].hex()=='1b401d7630000c004001' and out[-1].hex()=='1b640d1b640d'
for v in [[],[data]*51,[data,'bad'],[''],[base64.b64encode(bytes(3840)).decode()]]:
    try: validate(v)
    except ValueError:continue
    raise AssertionError(v)
seen={'a':{DEV:dict(Name='P12',Address='A',Connected=True)},'b':{DEV:dict(Name='P12',Address='A',RSSI=-40)},'c':{DEV:dict(Name='P120',Address='B',RSSI=-30)}}
assert list(candidates(seen))==['a']
out=[]
def fail(b):
    out.append(b)
    if len(out)==11:raise IOError()
try:transmit(validate([data,data]),fail,Fast())
except IOError:pass
assert len(out)==11
stop=threading.Event()
out=[]
def cancel(b):
    out.append(b)
    stop.set()
try:transmit(validate([data,data]),cancel,stop)
except InterruptedError:pass
assert len(out)==1
print('PASS • framing, selection, cancellation, malformed batches, no retry')

# No Bluetooth. Verify partial final chunks, 40 mm reference and long strips.
class Clock(Fast):
    def __init__(self): self.delays=[]
    def wait(self,delay): self.delays.append(delay);return False

for width in (96,319,320,321,2400):
    strip=bytes(range(12))*width
    clock=Clock()
    out=[]
    transmit([strip,strip],out.append,clock)
    chunks=(len(strip)+19)//20
    step=chunks+8
    assert len(out)==2*step and out[:step]==out[step:]
    assert b''.join(out[7:step-1])==strip
    assert all(0<delay<=.006 for delay in clock.delays[7:step-1])
    assert abs(sum(clock.delays[:step])-(7*.12+chunks*.022+3))<1e-6
print("PASS • raster continuity and unchanged between-label timing budget")

for ms in (6,7,8,9):
    clock=Clock()
    out=[]
    transmit([strip],out.append,clock,ms)
    assert all(delay==ms/1000 for delay in clock.delays[7:-1])
    assert abs(sum(clock.delays)-(7*.12+chunks*.022+3))<1e-6
for bad in (None,True,5,10,22,6.5):
    try: transmit([strip],out.append,Clock(),bad)
    except ValueError: pass
    else: raise AssertionError(bad)
print('PASS • packet spacing bounds and unchanged batch budget')
