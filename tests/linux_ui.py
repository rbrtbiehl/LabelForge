"""Isolated UI smoke check. No Bluetooth calls."""
import sys, pathlib
sys.path.insert(0,str(pathlib.Path(__file__).resolve().parents[1]/'linux'))
from studio import Studio,GLib,WK
class Smoke(Studio):
    passed=False
    def do_activate(self):
        super().do_activate()
        self.win.hide()
        self.view.connect('load-changed',self.loaded)
        GLib.timeout_add_seconds(20,self.quit)
    def loaded(self,view,state):
        if state==WK.LoadEvent.FINISHED:
            GLib.timeout_add(1300,self.check)
    def check(self):
        self.view.evaluate_javascript("""(()=>{openTemplates("Ornate");let n=starters.length;if(!document.querySelector(".card"))return "no ornate preview";modal.close();
        convertLayers();addLayer("Icon",{symbol:"cannabis-jar-classic"});const ok=d.layers.length===4 && !!raster(render(0)) && fontsReady && localStorage.draft && native.linux && document.fonts.check('700 32px Rye') && document.fonts.check('32px Icons');
        return JSON.stringify([ok,n,document.querySelector('#measure').textContent]);})()""",-1,None,None,None,self.finish_check,None)
    def finish_check(self,w,r,_):
        try:
            val=w.evaluate_javascript_finish(r).to_string()
            print(val)
            self.passed=val.startswith('[true,1631,')
        finally:self.quit()
if __name__=='__main__':
    GLib.set_prgname('labelforge-check')
    app=Smoke()
    app.set_application_id('org.labelforge.studio.Smoke')
    app.run([])
    assert app.passed
