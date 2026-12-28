"""BlueZ BLE transport. Discovery and connection never send print data."""
import base64
import re
import time

AD, DEV, SVC, CHAR = ('org.bluez.' + key + '1' for key in
                      ('Adapter','Device','GattService','GattCharacteristic'))
INIT = [bytes.fromhex(x) for x in
        '1f1138 1f11111f11121f11091f1113 1f1109 1f11191f1111 1f1119 1f1107'.split()]
FEED = bytes.fromhex('1b640d1b640d')


def validate(jobs):
    if not isinstance(jobs,list) or not 1 <= len(jobs) <= 50:
        raise ValueError('Choose 1–50 labels')
    result = []
    for job in jobs:
        data = base64.b64decode(job,validate=True)
        if len(data)%12 or not 96 <= len(data)//12 <= 2400 or not any(data):
            raise ValueError('Invalid or blank label')
        result.append(data)
    return result


# Keep the raster stream moving. Move the remaining pacing budget after
# feed so a second label cannot start sooner just because writes are faster.
RASTER_PAUSE = .006
POST_FEED_RESERVE = .022 - RASTER_PAUSE

def pacing(ms):
    if type(ms) is not int or ms not in (6, 7, 8, 9):
        raise ValueError("Invalid P12 packet delay")
    return ms / 1000

def transmit(labels,write,stop,delay_ms=6):
    pause = pacing(delay_ms)
    for data in labels:
        header = bytes.fromhex('1b401d7630000c00') + (len(data)//12).to_bytes(2,'little')
        def packet(chunk,delay):
            if stop.is_set():
                raise InterruptedError('Stopped')
            write(chunk)
            if stop.wait(delay):
                raise InterruptedError('Stopped')
        for chunk in INIT+[header]:
            packet(chunk,.12)
        for offset in range(0,len(data),20):
            packet(data[offset:offset+20],pause)
        packet(FEED,3 + ((len(data)+19)//20)*(.022-pause))


def candidates(objects):
    found = {}
    for path,info in objects.items():
        d = info.get(DEV,{})
        name = str(d.get('Name') or d.get('Alias',''))
        if not re.search(r'(?<![A-Za-z0-9])P12(?![0-9])',name,re.I):
            continue
        if not (d.get('Connected') or d.get('Paired') or 'RSSI' in d):
            continue
        addr = str(d['Address'])
        score = (bool(d.get('Connected')),bool(d.get('Paired')),int(d.get('RSSI',-128)))
        if addr not in found or score > found[addr][0]:
            found[addr] = (score,path,name)
    return {path:f"{name} · {addr} · {('connected' if score[0] else 'paired' if score[1] else 'nearby')}"
            for addr,(score,path,name) in found.items()}


class Printer:
    def __init__(self):
        self.device = self.target = self.notify_path = None

    def interface(self,path,kind):
        return self.dbus.Interface(self.bus.get_object('org.bluez',path),kind)

    def discover(self):
        import dbus
        self.close()
        self.dbus = dbus
        self.bus = dbus.SystemBus(private=True)
        self.objects = self.interface('/','org.freedesktop.DBus.ObjectManager').GetManagedObjects
        live = []
        errors = []
        try:
            for p,v in self.objects().items():
                if v.get(AD,{}).get('Powered'):
                    a = self.interface(p,AD)
                    try:
                        a.StartDiscovery()
                        live.append(a)
                    except dbus.DBusException as e:
                        errors.append(str(e))
            if live:
                time.sleep(6)
            result = candidates(self.objects())
            if not result and not live:
                raise RuntimeError(' '.join(errors) or 'Enable Bluetooth in system settings')
            return result
        finally:
            for a in live:
                try:
                    a.StopDiscovery()
                except dbus.DBusException:
                    pass

    def open(self,path):
        dev = self.interface(path,DEV)
        if not self.objects()[path][DEV].get('Connected'):
            dev.Connect(timeout=25)
            self.device = dev
        for _ in range(30):
            objects = self.objects()
            if objects.get(path,{}).get(DEV,{}).get('ServicesResolved'):
                break
            time.sleep(.4)
        for key,entry in objects.items():
            c=entry.get(CHAR,{})
            if c.get("UUID")=="0000ff03-0000-1000-8000-00805f9b34fb" and objects.get(c.get("Service"),{}).get(SVC,{}).get("Device")==path and "notify" in c.get("Flags",[]):
                self.notify_path=key
        for key,entry in objects.items():
            c = entry.get(CHAR,{})
            s = objects.get(c.get('Service'),{}).get(SVC,{})
            if s.get('Device') != path or s.get('UUID') != '0000ff00-0000-1000-8000-00805f9b34fb':
                continue
            if c.get('UUID') == '0000ff02-0000-1000-8000-00805f9b34fb':
                flags = c['Flags']
                if 'write-without-response' in flags or 'write' in flags:
                    self.mode = 'command' if 'write-without-response' in flags else 'request'
                    self.target = self.interface(key,CHAR)
                    return
        raise RuntimeError('No writable BLE FF00 / FF02 endpoint')

    def read_status(self):
        if not self.target or not self.notify_path:
            return []
        from dbus.mainloop.glib import DBusGMainLoop
        bus=self.dbus.SystemBus(private=True,mainloop=DBusGMainLoop())
        packets=[]
        def changed(interface,changes,invalid):
            if interface==CHAR and "Value" in changes:
                packets.append(list(bytes(changes["Value"])[:256]))
        try:
            bus.add_signal_receiver(changed,signal_name="PropertiesChanged",bus_name="org.bluez",
                dbus_interface="org.freedesktop.DBus.Properties",path=self.notify_path)
            channel=self.dbus.Interface(bus.get_object("org.bluez",self.notify_path),CHAR)
            channel.StartNotify(timeout=4)
            try:
                for query in ("1f1108","1f1111","1f1112"):
                    self.write(bytes.fromhex(query))
                    time.sleep(.25)
                time.sleep(.6)
            finally:
                channel.StopNotify(timeout=4)
        finally:
            bus.close()
        return packets[:16]

    def write(self,chunk):
        self.target.WriteValue(self.dbus.ByteArray(chunk),
            self.dbus.Dictionary({'type':self.dbus.String(self.mode)},signature='sv'),timeout=8)

    def close(self):
        self.notify_path=self.target=None
        if self.device:
            try:
                self.device.Disconnect(timeout=5)
            except self.dbus.DBusException:
                pass
            self.device = None
        if getattr(self,'bus',None):
            self.bus.close()
            self.bus = None
