"""Compare packets on a desktop JVM. No device APIs or Bluetooth."""
from pathlib import Path
import subprocess,sys,tempfile
sys.path.insert(0,'linux')
from p12 import transmit,RASTER_PAUSE
class Mock:
    def wait(self,delay):return False
    def is_set(self):return False
with tempfile.TemporaryDirectory() as tmp:
    subprocess.run(['javac','-d',tmp,'P12Wire.java','tests/PacketCheck.java'],check=True)
    assert RASTER_PAUSE==.006
    for width in (96,319,320,321,480,2400):
        data=bytes((i*7)%256 for i in range(width*12))
        frames=[]
        transmit([data],frames.append,Mock())
        result=subprocess.check_output(['java','-cp',tmp,'org.labelforge.studio.PacketCheck'],input=data)
        assert result==b''.join(bytes([len(f)])+f for f in frames+[b'']),width
print("PASS • Android and Linux packet parity at six widths, invalid raster rejection")
