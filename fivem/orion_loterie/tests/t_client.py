import glob,os, lupa.lua54 as L
R='../'; l=L.LuaRuntime(unpack_returned_tuples=True); g=l.globals(); E=l.execute; ev=l.eval
ok=lambda n,v:print(('ok   ' if v else 'RATÉ ')+n)
import json; tb=lambda t:{k:tb(v) for k,v in t.items()} if L.lua_type(t)=='table' else t
g.JE=lambda t:json.dumps(tb(t))
g.MODELES=l.table_from({os.path.basename(f)[:-4]:True for f in glob.glob(R+'stream/*.ydr')})
for f in ('base.lua','client.lua'): E(open(f).read())
E(open(R+'config.lua').read()); l.compile(open(R+'client/touche.lua').read())
for f in ('client/machines.lua','client/main.lua'): E(open(R+f).read())
E("""ms={{id=1,genre='ligne',x=0.0,y=0.0,z=0.0,h=0.0},{id=2,genre='pupitre',x=2.0,y=0.0,z=0.0,h=90.0},{id=3,genre='scanner',x=2.0,y=3.0,z=0.0,h=90.0}} GlobalState.orion_loterie_machines=ms
function etat(m,r,t,s) local v={marche=m,jeu='coffre',nom='x',rouleau=r,rouleaux=2,parRouleau=100,sortie=s,tour=t} GlobalState.orion_loterie=v sbh.orion_loterie(nil,nil,v) end avancer(3000)""")
ok('18 machines fixes (6 + 10 tapis + pupitre + lecteur)',ev("compte('orl_derou')+compte('orl_tapis')+compte('orl_presse')+compte('orl_sech')+compte('orl_pell')+compte('orl_mass')+compte('orl_sortie')+compte('orl_pupitre')+compte('orl_lecteur')")==18)
ok('au repos : tapis vide',ev("compte('^orl_f_',true)==compte('orl_f_vide',true)") and ev("compte('^orl_f_',true)")>30)
E("etat(true,1,1,0) avancer(9000)"); f=lambda:[o['m'] for o in ev('bande()').values()]
n=f(); ok('après 9 s : la bande blanche entre puis avance ('+str(n.count('orl_f_blanc'))+' feuilles)',n[0]=='orl_f_blanc' and n[-1]=='orl_f_vide' and 7<=n.count('orl_f_blanc')<=10)
E("avancer(30000) y0={} for _,o in ipairs(bande()) do y0[#y0+1]=o.p.y end avancer(1000)"); E("etat(true,2,2,1) avancer(9000)"); n=f(); u=[]
for m in n:
    if m not in u: u.append(m)
ok(f'ordre sur la ligne : {u}',u==['orl_f_blanc','orl_f_coffre_a','orl_f_coffre_b','orl_f_coffre_c'] and n==sorted(n,key=u.index))
E("ecart=0 local b=bande() for i=2,#b do ecart=math.max(ecart,math.abs(b[i].p.y-b[i-1].p.y-0.5)) end"); ok('feuilles jointives',ev('ecart')<1e-6)
E("local a=bande()[10] A=a.p.y avancer(480)"); ok('sons presse et lame',ev('sons.presse')>5 and ev('sons.lame')>5)
ok('cylindres : 5 couleurs + 5 acier, bobine, nappe, carnet',ev("compte('orl_cyl_',true)")==10 and ev("compte('orl_nappe',true)")==1 and ev("compte('orl_c_coffre',true)")==1)
ok('réserve : plus de bobine en attente au dernier rouleau',ev("compte('orl_bobine',true)")==1)
E("n0=cree avancer(30000)"); print('     objets créés',ev('cree'),'dont pendant 30 s de marche',ev('cree-n0'))
E("etat(false,nil,2,2) avancer(20000)"); n=f(); ok('fin : la queue de bande finit de passer',n[0]=='orl_f_vide' and n[-1]=='orl_f_coffre_c'); E("avancer(30000)"); ok('puis tapis vide, 2 carnets',set(f())=={'orl_f_vide'} and ev("compte('orl_c_coffre',true)")==2)
ok('2 écrans ouverts',ev('duis')==2 and ev('tex')==2)
E("nev['orion_loterie:scan'](3,{jeu='lingot',numero='1',duree=4500}) avancer(2200)"); ok('ticket et barre rouge visibles dans la machine',ev("compte('orl_t_lingot',true)")==1 and ev("compte('orl_rayon',true)")==1); E("nev['orion_loterie:scan'](3,{verdict='gagnant',gain=5,numero='1',jeu='lingot'}) avancer(100)"); ok('gain à l’écran, son',ev("compte('orl_t_lingot',true)")==0 and ev('sons.gagne')==1)
E("moi=vector3(500,0,0) avancer(3000)"); ok('loin : tout est supprimé',ev("next(O)")is None and ev('duis')==0 and ev('tex')==0)
E("moi=vector3(0,0,1) avancer(3000) sbh.orion_loterie_machines(nil,nil,{}) avancer(100)"); ok('machines retirées : tout est supprimé',ev("next(O)")is None and ev('next(pts)')is None)
print('natives non simulées appelées :',sorted(ev('inconnus').keys()))
