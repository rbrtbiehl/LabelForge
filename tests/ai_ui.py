"""Exercise the real local model and GTK message bridge without Bluetooth."""
from linux_ui import Studio,GLib,WK
class AI(Studio):
    passed=False
    def do_activate(self):
        super().do_activate()
        self.win.hide()
        self.view.connect('load-changed',self.loaded)
        GLib.timeout_add_seconds(145,self.quit)
    def loaded(self,view,state):
        if state==WK.LoadEvent.FINISHED:
            self.view.evaluate_javascript("aiMenu()",-1,None,None,None,None,None)
            GLib.timeout_add(500,self.check)
    def check(self):
        self.view.evaluate_javascript("""(()=>{
          if($("#aiPreview"))return JSON.stringify([proposal,d.headline,!!$("#send")]);
          if($("#models")?.value&&!$("#make").disabled&&!$("#idea").value){
            $("#idea").value='Vintage cannabis jar label for Blue Dream with leaf art and room for net weight';
            generate();
          }
          return $("#aiStatus")?.textContent||'error';
        })()""",-1,None,None,None,self.finish_check,None)
        return True
    def finish_check(self,w,r,_):
        val=w.evaluate_javascript_finish(r).to_string()
        if val.startswith('['):
            print(val)
            self.passed=val.endswith(',"TRAIL MIX",false]')
            self.quit()
        elif not val.endswith('…'):
            print(val);self.quit()
GLib.set_prgname('labelforge-aicheck')
app=AI()
app.set_application_id('org.labelforge.studio.AiSmoke')
app.run([])
assert app.passed
