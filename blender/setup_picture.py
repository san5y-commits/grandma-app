"""The picture that shows where to put the phone.  python3 setup_picture.py OUT.png"""
import sys, os
out=sys.argv[1]; sys.argv=[sys.argv[0],"/tmp/none"]; os.environ["ONLY"]="x"
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"render.py")).read())
for o in TABLE: o.hide_render=True
BACK.hide_render=True; REAR.hide_render=True
M["ph"]=mat("ph","20242c",.3); M["scr"]=mat("scr","35c27e",.4)
pose(2,.75,"R")
y=-1.75; box((.3,y,.27),(.36,.36,.04),"wood")
for a in(-.13,.13):
    for b in(-.13,.13): box((.3+a,y+b,.13),(.035,.035,.26),"wood")
box((.3,y+.02,.5),(.2,.03,.4),"ph",.02); box((.3,y+.037,.5),(.17,.006,.35),"scr",.01)
box((.3,y-.1,.33),(.16,.14,.1),"wood")
for i in range(9): box((.3,-1.45+i*.13,.013),(.05,.07,.006),"active",.002)
S.cycles.samples=40; look((3.6,-3.3,2.7),(.26,-.78,.42),50); S.render.filepath=out; bpy.ops.render.render(write_still=True)
