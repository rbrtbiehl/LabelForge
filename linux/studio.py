import base64, json, sys, threading
from pathlib import Path
import gi
gi.require_version('Gtk','3.0')
gi.require_version('WebKit2','4.1')
from gi.repository import Gtk, GLib, WebKit2 as WK
import local_ai, updates
from p12 import Printer, transmit, validate

HOME = (Path(__file__).resolve().parents[1]/'assets/index.html').as_uri()
BRIDGE = """
const post=(action,...args)=>window.webkit.messageHandlers.forge.postMessage(JSON.stringify([action,...args]));
window.Forge={linux:true,installUpdate:v=>post("installUpdate",v),updates:id=>post('updates',id),releases:()=>post('releases'),ai:(id,data)=>post('ai',id,data),connect:()=>post('connect'),stop:()=>post('stop'),
 print:data=>post('print',data),save:(data,png)=>post('save',data,png)};
"""

class Studio(Gtk.Application):
    def __init__(self):
        super().__init__(application_id='org.labelforge.studio')
        self.printer = Printer()
        self.cancel = threading.Event()
        self.pending = self.sending = False
        self.log = []
        self.installing = False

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
        self.run_task(lambda:self.printer.open(key),lambda _:self.status(devices[key]+' • BLE ready'))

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
        elif action=='ai':
            def reply(*values):
                script='aiReply(...'+json.dumps(values)+')'
                GLib.idle_add(self.view.evaluate_javascript,script,-1,None,None,None,None,None)
            local_ai.query(*args,reply)
        elif action=='stop':
            self.cancel.set()
        elif action=='save':
            self.save(*args)
        elif self.pending:
            if action=='print':
                self.status('Bluetooth busy • request ignored')
            return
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
                labels = validate(json.loads(args[0]))
            except ValueError as e:
                self.status(str(e))
                return
            self.cancel.clear()
            self.sending = True
            self.status(f'Sending {len(labels)} label(s)…')
            self.run_task(lambda:transmit(labels,self.printer.write,self.cancel),
                          lambda _:self.status('Sent via Bluetooth • check printed tape'))

    def save(self,data,png):
        dlg = Gtk.FileChooserDialog(title='Export',transient_for=self.win,action=Gtk.FileChooserAction.SAVE)
        dlg.add_buttons('Cancel',Gtk.ResponseType.CANCEL,'Save',Gtk.ResponseType.OK)
        dlg.set_do_overwrite_confirmation(True)
        dlg.set_current_name('Label.png' if png else 'LabelForge.json')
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
