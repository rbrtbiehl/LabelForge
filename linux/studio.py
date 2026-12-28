import base64, json, sys, threading
from pathlib import Path
import gi
gi.require_version('Gtk','3.0')
gi.require_version('WebKit2','4.1')
from gi.repository import Gtk, GLib, WebKit2 as WK
import local_ai, updates, companion
from p12 import Printer, transmit, validate, pacing

HOME = (Path(__file__).resolve().parents[1]/'assets/index.html').as_uri()
BRIDGE = """
const post=(action,...args)=>window.webkit.messageHandlers.forge.postMessage(JSON.stringify([action,...args]));
window.Forge={linux:true,camera:()=>post('camera'),recognize:(...args)=>post('recognize',...args),beta:id=>post('beta',id),paired:(...args)=>post("paired",...args),reconnect:()=>post("reconnect"),probe:()=>post("probe"),installUpdate:v=>post("installUpdate",v),updates:id=>post('updates',id),releases:()=>post('releases'),ai:(id,data)=>post('ai',id,data),connect:()=>post('connect'),stop:()=>post('stop'),
 systemPrint:(data,mm,dots)=>post("system",data,mm,dots),exportFile:(data,fmt)=>post("export",data,fmt),printPaced:(data,ms)=>post('print',data,ms),print:data=>post('print',data),save:(data,png)=>post('save',data,png)};
"""

class Studio(Gtk.Application):
    def __init__(self):
        super().__init__(application_id='org.labelforge.studio')
        self.printer = Printer()
        self.cancel = threading.Event()
        self.pending = self.sending = False
        self.log = []
        self.installing = False
        self.last=Path(GLib.get_user_config_dir())/"labelforge"/"last-ble"

    def do_activate(self):
        if self.get_active_window():
            self.win.present()
            return
        self.win = Gtk.ApplicationWindow(application=self,title='LabelForge')
        self.win.set_default_size(1160,790)
        manager = WK.UserContentManager()
        manager.connect('script-message-received::forge',self.message)
        manager.register_script_message_handler('forge')
        manager.add_script(WK.UserScript.new(BRIDGE,WK.UserContentInjectedFrames.TOP_FRAME,
                           WK.UserScriptInjectionTime.START,None,None))
        self.view = WK.WebView.new_with_user_content_manager(manager)
        self.view.connect('decide-policy',self.policy)
        self.win.connect('delete-event',self.shutdown)
        self.win.add(self.view)
        self.view.load_uri(HOME)
        self.win.show_all()

    def policy(self,view,decision,kind):
        if kind in (WK.PolicyDecisionType.NAVIGATION_ACTION,WK.PolicyDecisionType.NEW_WINDOW_ACTION):
            if decision.get_navigation_action().get_request().get_uri()!=HOME:
                decision.ignore()
                return True
        return False

    def shutdown(self,*args):
        if self.pending:
            self.cancel.set()
            self.status('Wait for Bluetooth to stop before closing')
            return True
        self.printer.close()
        return False

    def status(self,text):
        self.log = (self.log+[text])[-25:]
        args = [text,bool(self.printer.target is not None),self.sending,'\n'.join(self.log)]
        self.view.evaluate_javascript('stateBLE(...'+json.dumps(args)+')',-1,None,None,None,None,None)

    def run_task(self,task,done):
        self.pending = True
        def work():
            try:
                result = task()
            except Exception as e:
                self.printer.close()
                GLib.idle_add(self.finish,None,None,str(e))
            else:
                GLib.idle_add(self.finish,done,result,None)
        threading.Thread(target=work,daemon=True).start()

    def finish(self,done,result,error):
        sent = self.sending
        self.pending = self.sending = False
        if error is not None:
            self.status(error + (' • Check tape. No retry.' if sent else ''))
        else:
            done(result)

    def choose(self,devices):
        if not devices:
            self.status('No P12 found. Check power and disconnect other apps.')
            return
        dlg = Gtk.Dialog(title='Choose your P12',transient_for=self.win,modal=True)
        dlg.add_button('Cancel',Gtk.ResponseType.CANCEL)
        for n,name in enumerate(devices.values(),1):
            dlg.add_button(name,n)
        dlg.show_all()
        choice = dlg.run()
        dlg.destroy()
        if choice <= 0:
            self.status('Disconnected')
            return
        key = list(devices)[choice-1]
        self.status('Connecting…')
        def opened(_):
            try:
                self.last.parent.mkdir(parents=True,exist_ok=True,mode=0o700)
                self.last.write_text(str(key))
            except OSError:
                pass
            self.status(devices[key]+' • BLE ready')
        self.run_task(lambda:self.printer.open(key),opened)
    def reconnect(self,devices):
        try:
            key=self.last.read_text()
        except OSError:
            return
        if key in devices:
            self.run_task(lambda:self.printer.open(key),lambda _:self.status("Reconnected • BLE ready"))
        else:
            self.status("Previous P12 unavailable • connect manually")
    def report(self,packets):
        self.status("Status check complete" if packets else "No BLE status available")
        for packet in packets:
            self.view.evaluate_javascript('deviceReport('+json.dumps(packet)+')',-1,None,None,None,None,None)


    def message(self,manager,result):
        if self.view.get_uri()!=HOME:
            return
        action,*args = json.loads(result.get_js_value().to_string())
        if action=='updates':
            def check():
                js='updateResult(...'+json.dumps([args[0],updates.latest()])+')'
                GLib.idle_add(self.view.evaluate_javascript,js,-1,None,None,None,None,None)
            threading.Thread(target=check,daemon=True).start()
        elif action=='installUpdate' and not self.installing:
            self.installing=True
            def ready(uri):
                self.installing=False
                message='Could not verify the update. Check GitHub Releases.'
                if self.pending:
                    message='Finish the printer operation and try again.'
                elif uri:
                    try:
                        Gtk.show_uri_on_window(self.win,uri,0)
                        message='Confirm in the package installer, then reopen LabelForge.'
                    except GLib.Error:
                        message='No package installer found. Download the .deb from Releases.'
                self.view.evaluate_javascript('installerResult('+json.dumps(message)+')',-1,None,None,None,None,None)
            def download():
                try:
                    uri=updates.download(args[0])
                except Exception:
                    uri=None
                GLib.idle_add(ready,uri)
            threading.Thread(target=download,daemon=True).start()
        elif action=='releases':
            try:
                Gtk.show_uri_on_window(self.win,updates.RELEASES,0)
            except GLib.Error:
                self.status('No browser available')
        elif action=='beta':
            def beta():
                js='betaResult(...'+json.dumps([args[0],updates.beta()])+')'
                GLib.idle_add(self.view.evaluate_javascript,js,-1,None,None,None,None,None)
            threading.Thread(target=beta,daemon=True).start()
        elif action=='camera':
            def camera():
                import subprocess
                try:
                    data=subprocess.run(['ffmpeg','-nostdin','-loglevel','error','-f','v4l2','-i','/dev/video0','-frames:v','1','-f','mjpeg','pipe:1'],stdout=subprocess.PIPE,stderr=subprocess.DEVNULL,check=True,timeout=12).stdout
                    js='cameraResult('+json.dumps(base64.b64encode(data).decode())+')'
                except Exception:js='notice("Camera unavailable. Import a photo instead.")'
                GLib.idle_add(self.view.evaluate_javascript,js,-1,None,None,None,None,None)
            threading.Thread(target=camera,daemon=True).start()
        elif action=='recognize' and args[1] in ('ocr','scan'):
            def recognize():
                try:values=[args[0],companion.dispatch(args[1],args[2],None),'']
                except Exception:values=[args[0],'','Check Tesseract, Pillow and libzbar installation.']
                GLib.idle_add(self.view.evaluate_javascript,'pairedReply(...'+json.dumps(values)+')',-1,None,None,None,None,None)
            threading.Thread(target=recognize,daemon=True).start()
        elif action=='paired':
            def paired_reply(*values):
                script='pairedReply(...'+json.dumps(values)+')'
                GLib.idle_add(self.view.evaluate_javascript,script,-1,None,None,None,None,None)
            companion.query(*args,paired_reply)
        elif action=='ai':
            def reply(*values):
                script='aiReply(...'+json.dumps(values)+')'
                GLib.idle_add(self.view.evaluate_javascript,script,-1,None,None,None,None,None)
            local_ai.query(*args,reply)
        elif action=='stop':
            self.cancel.set()
        elif action=='export' and args[1] in ('pdf','svg','zpl','bin'):
            self.save(args[0],False,args[1])
        elif action=='save':
            self.save(*args)
        elif self.pending:
            if action=='print':
                self.status('Bluetooth busy • request ignored')
            return
        elif action=='system':
            self.system_dialog(*args)
        elif action=='probe' and self.printer.target is not None:
            self.status("Checking printer…")
            self.run_task(self.printer.read_status,self.report)
        elif action=='reconnect' and self.last.exists() and self.printer.target is None:
            self.status("Looking for previous printer…")
            self.run_task(self.printer.discover,self.reconnect)
        elif action=='connect':
            if self.printer.target is not None:
                self.run_task(self.printer.close,lambda _:self.status('Disconnected'))
            else:
                self.status('Looking for P12 devices…')
                self.run_task(self.printer.discover,self.choose)
        elif action=='print':
            if self.printer.target is None:
                self.status('Connect a P12 first')
                return
            try:
                ms = args[1] if len(args)>1 else 6
                pacing(ms)
                labels = validate(json.loads(args[0]))
            except ValueError as e:
                self.status(str(e))
                return
            self.cancel.clear()
            self.sending = True
            self.status(f'Sending {len(labels)} label(s)…')
            self.run_task(lambda:transmit(labels,self.printer.write,self.cancel,ms),
                          lambda _:self.status('Sent via Bluetooth • check printed tape'))

    def system_dialog(self,data,mm,dots):
        import io
        try:
            import cairo
            gi.require_foreign("cairo")
            if mm not in (6,9,12,14,15,18,24,30,40,50) or not 96<=dots<=2400:
                raise ValueError("Invalid media dimensions")
            image=cairo.ImageSurface.create_from_png(io.BytesIO(base64.b64decode(data,validate=True)))
            if image.get_width()!=dots or image.get_height()!=96:
                raise ValueError("Preview dimensions changed")
            length=mm*dots/96
            paper=Gtk.PaperSize.new_custom("labelforge","LabelForge",length,mm,Gtk.Unit.MM)
            setup=Gtk.PageSetup()
            setup.set_paper_size(paper)
            for side in ("top","bottom","left","right"):
                getattr(setup,"set_"+side+"_margin")(0,Gtk.Unit.MM)
            op=Gtk.PrintOperation()
            op.set_default_page_setup(setup)
            op.set_unit(Gtk.Unit.MM)
            op.set_n_pages(1)
            def draw(operation,context,page):
                cr=context.get_cairo_context()
                cr.scale(mm/96,mm/96)
                cr.set_source_surface(image,0,0)
                cr.get_source().set_filter(cairo.FILTER_NEAREST)
                cr.paint()
            op.connect("draw-page",draw)
            op.run(Gtk.PrintOperationAction.PRINT_DIALOG,self.win)
        except Exception as error:
            self.status("System printer unavailable. Export PDF. "+str(error))

    def save(self,data,png,fmt=None):
        dlg = Gtk.FileChooserDialog(title='Export',transient_for=self.win,action=Gtk.FileChooserAction.SAVE)
        dlg.add_buttons('Cancel',Gtk.ResponseType.CANCEL,'Save',Gtk.ResponseType.OK)
        dlg.set_do_overwrite_confirmation(True)
        dlg.set_current_name('Label.'+fmt if fmt else 'Label.png' if png else 'LabelForge.json')
        try:
            if dlg.run()==Gtk.ResponseType.OK:
                Path(dlg.get_filename()).write_bytes(base64.b64decode(data,validate=True))
                self.status('File saved')
        except (ValueError,OSError) as e:
            self.status(str(e))
        finally:
            dlg.destroy()

if __name__=='__main__':
    GLib.set_prgname('labelforge')
    sys.exit(Studio().run(sys.argv))
