"""Makes the exercise animations with Blender.  pip install bpy pillow
python3 render.py OUT_DIR [test]      frames go from start pose (q=0) to end pose (q=1)."""
import bpy, sys, os, math
from mathutils import Vector as V
OUT=sys.argv[1]; TEST=len(sys.argv)>2; N=int(os.environ.get('N',30))   # VIEW=side|turn|front|low and WRONG=lean|foot|half make films for testing the camera checker
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene
S.render.engine='CYCLES'; S.cycles.device='CPU'; S.cycles.samples=10; S.cycles.use_denoising=True
S.cycles.max_bounces=4; S.render.resolution_x=480; S.render.resolution_y=420; S.render.use_persistent_data=True
S.view_settings.view_transform='Standard'; S.render.image_settings.file_format='PNG'
def lin(h):
    c=[int(h[i:i+2],16)/255 for i in(0,2,4)]; return[(x/12.92 if x<=.04045 else((x+.055)/1.055)**2.4) for x in c]+[1]
def mat(n,h,r=.75):
    m=bpy.data.materials.new(n); m.use_nodes=True; b=next(x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value=lin(h); b.inputs['Roughness'].default_value=r; return m
M={k:mat(k,*v) for k,v in dict(skin=('d59a72',.6),hair=('a7adab',.7),blouse=('cf5f77',.85),pants=('2f3f78',.9),shoe=('3a2a24',.6),
  active=('ffb81a',.65),wood=('8a5a36',.55),dark=('1c2422',.3),lip=('a8423f',.6),floor=('d9c7b0',.9),wall=('eef1ea',.95),rug=('9cc3b4',.95),rug2=('f3f1e6',.95),frame=('3b3340',.4),cab=('7fa79a',.7),cab2=('8fb5a8',.7),top=('efe9dc',.4),petal=('f7c21f',.6),white=('f4f1ea',.5)).items()}
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True
bg=next(x for x in w.node_tree.nodes if x.type=='BACKGROUND'); bg.inputs[0].default_value=lin('f6f4ee'); bg.inputs[1].default_value=.78
def lamp(loc,e,size,aim=(.25,0,.7)):
    d=bpy.data.lights.new('l','AREA'); d.energy=e; d.size=size; o=bpy.data.objects.new('l',d); o.location=loc
    o.rotation_euler=(V(aim)-V(loc)).to_track_quat('-Z','Y').to_euler(); S.collection.objects.link(o)
lamp((1.6,-2.2,2.8),75,1.6); lamp((2.2,1.8,1.8),22,2); lamp((-2.6,-1.6,2.7),85,1.6); REAR=S.objects[-1]
cam=bpy.data.cameras.new('c'); C=bpy.data.objects.new('c',cam); S.collection.objects.link(C); S.camera=C
def look(eye,aim,lens):
    C.location=eye; C.rotation_euler=(V(aim)-V(eye)).to_track_quat('-Z','Y').to_euler(); cam.lens=lens
def box(c,s,m,bev=.012):
    bpy.ops.mesh.primitive_cube_add(size=1,location=c); o=bpy.context.object; o.scale=s; bpy.ops.object.transform_apply(scale=True)
    b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=3; o.data.materials.append(M[m]); return o
# room and chair
bpy.ops.mesh.primitive_plane_add(size=30); bpy.context.object.data.materials.append(M['floor'])
bpy.ops.mesh.primitive_plane_add(size=30,location=(0,1.7,0),rotation=(math.pi/2,0,0)); bpy.context.object.data.materials.append(M['wall'])
box((0,1.68,.05),(30,.03,.1),'rug2')
for rad,m,z in((.98,'rug',.004),(.88,'rug2',.006),(.84,'rug',.008)):
    bpy.ops.mesh.primitive_cylinder_add(vertices=96,radius=rad,depth=.006,location=(.28,0,z)); bpy.context.object.data.materials.append(M[m])
box((-.02,0,.42),(.46,.46,.045),'wood')
for x in(-.22,.18):
    for y in(-.2,.2): box((x,y,.2),(.045,.045,.4),'wood')
for y in(-.2,.2): box((-.235,y,.68),(.04,.045,.56),'wood')
for z in(.62,.76,.9): box((-.235,0,z),(.028,.4,.07),'wood')
TABLE=[box((.95,.3,.43),(.6,1.2,.82),'cab'),box((.94,.3,.86),(.68,1.24,.045),'top')]+[box((.645,y,.45),(.012,.36,.62),'cab2') for y in(-.08,.32,.7)]
bpy.ops.mesh.primitive_plane_add(size=30,location=(1.27,0,0),rotation=(0,-math.pi/2,0)); BACK=bpy.context.object; BACK.data.materials.append(M['wall'])
CHAIR=[o for o in S.objects if o.name.startswith('Cube') and o not in TABLE and o.location.length<20][1:]

DYN=[]
def ball(p,r,m,scale=(1,1,1),rot=0):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=16,radius=r,location=p,rotation=(0,rot,0)); o=bpy.context.object; o.scale=scale
    bpy.ops.object.shade_smooth(); o.data.materials.append(M[m]); DYN.append(o); return o
_ico=None
def blob(segs,m,vox=.011,smooth=10):
    """segs: (point1, radius1, point2, radius2). Merged into one soft shape."""
    global _ico
    if _ico is None:
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3,radius=1); o=bpy.context.object
        _ico=([v.co.copy() for v in o.data.vertices],[tuple(p.vertices) for p in o.data.polygons]); bpy.data.objects.remove(o)
    vs,fs=[],[]
    for a,ra,b,rb in segs:
        a,b=V(a),V(b); n=max(2,int((b-a).length/(min(ra,rb)*.3))+1)
        for i in range(n):
            t=i/(n-1); c=a.lerp(b,t); r=ra+(rb-ra)*t; k=len(vs); vs+=[c+v*r for v in _ico[0]]; fs+=[tuple(j+k for j in f) for f in _ico[1]]
    me=bpy.data.meshes.new('b'); me.from_pydata(vs,[],fs); o=bpy.data.objects.new('b',me); S.collection.objects.link(o); me.materials.append(M[m])
    r=o.modifiers.new('r','REMESH'); r.mode='VOXEL'; r.voxel_size=vox; r.use_smooth_shade=True
    s=o.modifiers.new('s','SMOOTH'); s.iterations=smooth; s.factor=.5; DYN.append(o); return o
def clear():
    for o in DYN:
        d=o.data; bpy.data.objects.remove(o); bpy.data.meshes.remove(d)
    DYN.clear()
def ik(a,b,l1,l2,pole):
    a,b=V(a),V(b); d=b-a; L=min(d.length,(l1+l2)*.999); u=d.normalized(); b=a+u*L
    x=(l1*l1-l2*l2+L*L)/(2*L); h=math.sqrt(max(0,l1*l1-x*x)); p=V(pole); p=(p-u*p.dot(u)).normalized(); return a+u*x+p*h,b
sm=lambda t,a=0,b=1:(lambda z:z*z*(3-2*z))(min(1,max(0,(t-a)/(b-a))))
D=math.radians
TH,SH=.41,.41
def pose(ex,q,side):
    clear(); act=-1 if side=='R' else 1                       # right leg is on -Y, nearest the camera
    hip=V((0,0,.535)); lean=D(1); br=0; hands='thigh'; legs={}
    if ex==0: br=q; hands='belly'
    if ex in(1,2,4): hands='seat'
    if ex==6: lean=D(11)*(1-q)-D(1)*q
    if ex==9: hands='squeeze'
    if ex==10: hands='up'
    if ex==11: br=q; hands='ribs'
    if ex==12: hands='tummy'
    if ex in(7,8): hip=V((.33+(.012*q if ex==7 else 0),0,.92+(.075*q if ex==7 else 0))); lean=D(4); hands='counter'
    if ex==5:
        hip=V((.0+.36*sm(q,.12,.8),0,.535+.385*sm(q,.32,1))); lean=D(1+36*math.sin(math.pi*sm(q,0,1)**.75))
    WR=os.environ.get('WRONG','')
    if WR=='lean': lean=-D(24)*q
    for s in(-1,1):
        H=hip+V((0,s*.088,0)); on=s==act; ft=0
        if ex==5:
            A=V((.33,s*.1,.1)); K,A=ik(H,A,TH,SH,(1,0,0))
        elif ex==7:
            A=V((.33+.012*q,s*.1,.1+.075*q)); K,A=ik(H,A,TH,SH,(1,0,0)); ft=-D(33)*q
        elif ex==8:
            a=D(20)*q if on else 0; d=V((0,s*math.sin(a),-math.cos(a))); K=H+d*TH+V((.012,0,0)); A=H+d*(TH+SH)
        elif ex==3:
            A=V((.41+.012*q,s*.1,.1+.075*q)); K,A=ik(H,A,TH,SH,(.6,0,1)); ft=-D(33)*q
        else:
            a,b=0,0
            if on and ex==1: a,b,ft=D(7),D(50),D(50+18)*1-D(48)*q
            if on and ex==2: a,b,ft=D(4)*q,D(78)*q,D(78+8)*q
            if on and ex==4: a,b,ft=D(21)*q,D(3)*q,0
            if on and WR=='foot': a,b=0,D(50)*q
            K=H+V((math.cos(a)*TH,s*.012,math.sin(a)*TH)); A=K+V((math.sin(b)*SH,0,-math.cos(b)*SH))
        legs[s]=(H,K,A,ft,on and ex in(1,2,4,8) or ex in(3,7))

    up=V((math.sin(lean),0,math.cos(lean))); fw=V((up.z,0,-up.x))
    SX=V((0,act*.105*q,0)) if ex==13 else V((0,0,0))   # side shift: ribs glide sideways, shoulders stay level
    chest=hip+up*.33+SX+fw*(.012+.02*br); neck=hip+up*(.475+.012*br)+SX+(fw*.05*(1-q) if ex==6 else V((0,0,0))); head=neck+up*.155+fw*(.03+(.035*(1-q) if ex==6 else 0))
    if ex==5: head+=V((-.02*math.sin(lean),0,.0))
    # clothes
    bl=[(hip+up*.03+V((0,y,0)),.108,chest+V((0,y*1.1,0)),.106+.014*br) for y in(-.055,.055)]
    bl+=[(chest+V((0,-.1,.09)),.062,chest+V((0,.1,.09)),.062)]
    pt=[(hip+V((0,-.07,.01)),.108,hip+V((0,.07,.01)),.108)]; sk=[(neck-up*.03,.046,neck+up*.07,.043)]
    for s in(-1,1):
        H,K,A,ft,on=legs[s]
        pt+=[(H,.092,K,.066)]; low=[(K+(A-K)*.03,.067,A+(K-A)*.13,.051)]
        if on: blob([(K+(A-K)*.1,.0675,A+(K-A)*.13,.052)],'active',.009,6)
        else: pt+=low; sk+=[(A+(K-A)*.2,.034,A,.034)]
        f=V((math.cos(ft),0,math.sin(ft))); n=V((-math.sin(ft),0,math.cos(ft)))
        blob([(A-n*.045-f*.03,.045,A-n*.052+f*.13,.04),(A-n*.052+f*.05+V((0,-.012,0)),.042,A-n*.052+f*.13+V((0,.012,0)),.04)],'active' if on else 'shoe',.009,6)
        sh=neck+V((0,s*.165,0))-up*.055+V((0,0,.012*br))
        if hands=='belly': W=hip+up*.17+fw*(.15+.03*br)+V((0,s*.055,0)); pole=(-.3,s,-.5)
        elif hands=='squeeze': W=neck-up*.24+fw*(.27-.13*q)+V((0,s*(.2+.13*q),0)); pole=(-1,s*(.35+.25*q),-.55)
        elif hands=='up': t=sm(q); W=H+(K-H)*.62+V((0,s*.012,.098)); W=W.lerp(neck+up*.1+fw*.42+V((0,s*.2,0)),min(1,t*2)).lerp(neck+up*.46+fw*.09+V((0,s*.17,0)),max(0,t*2-1)); pole=(.3,s*1,-.4)
        elif hands=='ribs': W=hip+up*.25+fw*.07+V((0,s*(.165+.018*br),0)); pole=(-.5,s*1,-.15)
        elif hands=='tummy': W=hip+up*.1+fw*(.165-.02*q)+V((0,s*.05,0)); pole=(-.3,s,-.5)
        elif hands=='seat': W=V((.03,s*.262,.475)); pole=(-1,s*.5,0)
        elif hands=='counter': W=V((.66,s*.17,.905)); pole=(-.5,s*.6,-.6)
        else: W=H+(K-H)*.62+V((0,s*.012,.098)); pole=(-.5,s*.7,-.3)
        if ex==5:                                                   # push up from the seat, then rest hands on the counter
            seat=V((.09,s*.262,.475)); W=W.lerp(seat,sm(q,0,.14)).lerp(V((.66,s*.17,.905)),sm(q,.42,.85)); pole=(-1,s*.6,-.2)
        E,W=ik(sh,W,.265,.245,pole)
        hd=(W-E).normalized()
        if hands=='seat': hd=V((.35,0,-.9)).normalized()
        elif hands=='squeeze': hd=(fw*.8+up*.6).normalized()
        elif hands=='up': hd=(up*sm(q)+fw*(1-sm(q))).normalized()
        elif hands=='ribs': hd=V((.8,-s*.5,.1)).normalized()
        elif hands in('belly','tummy'): hd=V((.05,-s,.0)).normalized()
        else: hd=V((.95,-s*.1,-.2)).normalized()
        if hands=='counter': hd=V((1,0,-.05)).normalized()
        if ex==5: hd=hd.lerp(V((1,0,-.05)),q).normalized()
        if ex in(9,10): blob([(sh.lerp(E,.25),.062,sh.lerp(E,.95),.054)],'active',.009,6)
        bl+=[(sh,.058,sh.lerp(E,.92),.05)]
        blob([(sh.lerp(E,.85),.036,E,.036),(E,.036,W,.028),(W,.028,W+hd*.06,.03),(W+hd*.02,.024,W+hd*.05+V((0,-s*.03,.015)),.014)],'skin',.007,5)
    if ex==11:
        for y in(-1,1): blob([(hip+up*.2+V((0,y*(.075+.012*br),0)),.103+.012*br,hip+up*.3+V((0,y*(.075+.012*br),0)),.103+.012*br)],'active',.009,8)
    if ex==12: blob([(hip+up*.07+fw*(.03-.012*q)+V((0,-.045,0)),.116,hip+up*.07+fw*(.03-.012*q)+V((0,.045,0)),.116)],'active',.009,8)
    blob(pt,'pants'); blob(bl,'blouse',.011,16); blob(sk,'skin',.009,4)
    # head
    r=lean*.35+{6:D(12)*(1-q),7:D(3),8:D(3),1:D(7),2:D(3)+D(7)*q,4:D(3)+D(6)*q,3:D(4)+D(6)*q,0:-D(4)*q}.get(ex,0)
    def hp(x,y,z): return head+V((x*math.cos(r)+z*math.sin(r),y,-x*math.sin(r)+z*math.cos(r)))
    ball(head,.108,'skin',(.95,.88,1.08),r); ball(hp(-.022,0,.022),.113,'hair',(.96,.96,1.04),r)
    ball(hp(-.125,0,.05),.052,'hair')
    for a in range(5):
        t=a*math.tau/5; ball(hp(-.095+.017*math.cos(t),-.075,.075+.017*math.sin(t)),.013,'petal')
    ball(hp(-.095,-.084,.075),.009,'lip')
    ball(hp(.106,0,-.012),.016,'skin',(1,.9,1.1))
    for s in(-1,1):
        ball(hp(.0885,s*.036,.018),.0095,'dark',(.6,1,1.15)); ball(hp(.0,s*.094,-.01),.021,'skin',(.8,.5,1.2))
        ball(hp(.083,s*.052,-.03),.017,'lip',(.25,1,.7)).data.materials[0]=M['blush']
    glasses(hp,r)
    pts=[hp(.0935-abs(y)*.32,y,-.054+abs(y)**2*14) for y in(-.028,-.018,-.009,0,.009,.018,.028)]
    for a,b in zip(pts,pts[1:]):
        for t in(0,.5): ball(a.lerp(b,t),.0042,'lip')
def glasses(hp,r):
    for s in(-1,1):
        bpy.ops.mesh.primitive_torus_add(major_radius=.0235,minor_radius=.0026,major_segments=40,minor_segments=10,location=hp(.1015,s*.036,.016),rotation=(0,math.pi/2+r,s*D(14)))
        o=bpy.context.object; bpy.ops.object.shade_smooth(); o.data.materials.append(M['frame']); DYN.append(o)
        a,b=hp(.094,s*.059,.02),hp(.0,s*.099,.012); n=26
        for i in range(n): ball(a.lerp(b,i/(n-1))+V((0,s*.006*math.sin(math.pi*i/(n-1)),0)),.0026,'frame')
    for i in range(7): ball(hp(.107,-.012+.004*i,.02),.0026,'frame')
M['blush']=mat('blush','cf8468',.7)
SEQ=[(0,'R'),(1,'R'),(1,'L'),(2,'R'),(2,'L'),(3,'R'),(4,'R'),(4,'L'),(5,'R'),(6,'R'),(7,'R'),(8,'R'),(8,'L'),(9,'R'),(10,'R'),(11,'R'),(12,'R'),(13,'R'),(13,'L')]
if os.environ.get('ONLY'): SEQ=[x for x in SEQ if str(x[0]) in (os.environ['ONLY'].split(',') if ',' in os.environ['ONLY'] else list(os.environ['ONLY']))]
os.makedirs(OUT,exist_ok=True)
for ex,side in SEQ:
    for o in TABLE: o.hide_render=ex not in(5,7,8)
    BACK.hide_render=ex not in(8,13); BACK.location.x=-3 if ex==13 else 1.27; BACK.rotation_euler.y=math.pi/2 if ex==13 else -math.pi/2; REAR.hide_render=ex!=8
    for o in CHAIR: o.hide_render=ex==7 or ex==8
    if ex in(5,7): look((.95,-4.35,1.3),(.36,0,.8),64)
    elif ex==13: look((4.05,-.7,1.2),(.2,0,.68),70)
    elif ex==10: look((2.75,-3.6,1.45),(.24,0,.84),62)
    elif ex==8: look((-3.6,-1.9,1.45),(.4,.02,.8),64)
    else: look((2.35,-3.1,1.3),(.24,0,.655),70)
    if os.environ.get('VIEW')=='side' and ex!=8: look((.45,-5.4,1.0),(.36,0,.8),64)
    VW={'turn':((3.9,-3.6,1.0),(.3,0,.8)),'front':((5.6,-.5,1.0),(.3,0,.8)),'low':((5.5,-.8,.35),(.3,0,.75))}.get(os.environ.get('VIEW'))   # facing the phone
    if VW:
        look(*VW,64)
        for o in TABLE: o.hide_render=True
    for i in([0,15,29] if ex==5 else [29]) if TEST else range(N):
        f=f"{OUT}/{ex}{side}-{i:02d}.png"
        if os.path.exists(f) and not TEST: continue
        pose(ex,i/(N-1),side); S.render.filepath=f; bpy.ops.render.render(write_still=True)
