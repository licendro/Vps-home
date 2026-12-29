import os, pymysql, lupa.lua54 as L, json, random
R='../'
D=pymysql.connect(unix_socket=os.environ['SOCKET'],user='root',autocommit=True,client_flag=pymysql.constants.CLIENT.FOUND_ROWS*0); c=D.cursor(pymysql.cursors.DictCursor)
c.execute('DROP DATABASE IF EXISTS t'); c.execute('CREATE DATABASE t CHARACTER SET utf8mb4'); c.execute('USE t')
from decimal import Decimal
FIXES=False
def serveur():
    lua=L.LuaRuntime(unpack_returned_tuples=True); g=lua.globals()
    def conv(v): return float(v) if isinstance(v,Decimal) else str(v) if not isinstance(v,(int,float,str,type(None))) else v
    def sql(q,p,m):
        a=[p[i+1] for i in range(q.count('?'))]; n=c.execute(q.replace('%','%%').replace('?','%s'),a)
        if m=='u': return n
        if m=='i': return c.lastrowid
        r=c.fetchall()
        if m=='s': return conv(list(r[0].values())[0]) if r else None
        t=[lua.table_from({k:conv(v) for k,v in x.items()}) for x in r]
        return (t[0] if t else None) if m=='1' else lua.table_from(t)
    def tx(l):
        D.begin()
        for x in l.values(): sql(x['query'],x['values'],'u')
        D.commit(); return True
    g.SQL,g.TX,g.JE=sql,tx,lambda t:json.dumps(list(t.values()))
    for f in ('base.lua','serveur.lua'): lua.execute(open(f).read())
    for f in ('config.lua','server/calcul.lua','server/argent.lua','server/main.lua'):
        lua.execute(open(R+f).read())
        if f=='config.lua' and not FIXES: lua.execute('Config.Machines={}')
    lua.execute("joueurs(1,'gouvernement','p_le_finance_employ') joueurs(2,'chomeur','x') joueurs(3,'police','chef') joueurs(9,'x','x','admin') avancer(10)")
    return lua
l=serveur(); E=l.execute; ev=l.eval; ok=lambda n,v:(print(('ok   ' if v else 'RATÉ ')+n),v)[1]
E("function A(n,...) return appel(cb[n],...) end")
E("for i,g in ipairs{'ligne','pupitre','scanner','ligne','comptoir','sphere'} do A('pose',9,g,{x=i==4 and 15.0 or 0.0,y=0.0,z=0.0,h=0.0}) end")
ok('un joueur ne peut pas poser',ev("A('pose',2,'ligne',{x=0.0,y=0.0,z=0.0,h=0.0})")==False)
ok('un civil ne peut pas imprimer',ev("A('imprimer',2,{}).erreur~=nil"))
CMD="{ligne=1,jeu='%s',rouleaux=%d,parRouleau=100,prix=50,gains={{montant=5000,nombre=1},{montant=250,nombre=6},{montant=100,nombre=30}}}"
ok('trop de gagnants refusé',ev("A('imprimer',1,{ligne=1,jeu='coffre',rouleaux=1,parRouleau=25,prix=50,gains={{montant=10,nombre=26}}}).erreur~=nil"))
ok('impression lancée',ev("A('imprimer',1,%s).ok"%(CMD%('coffre',3)))); ok('ligne inconnue refusée',ev("A('imprimer',1,%s).erreur~=nil"%(CMD%('coffre',1)).replace('ligne=1','ligne=2'))); ok('deuxième impression refusée sur la même ligne',ev("A('imprimer',1,%s).erreur~=nil"%(CMD%('coffre',1))))
E('avancer(50000)'); c.execute('select count(*) n from orion_loterie_tickets'); ok('1 rouleau sorti après 40 s',c.fetchone()['n']==100)
# coupure en plein rouleau, avec un rouleau à moitié coupé
c.execute("insert into orion_loterie_carnets (lot,rouleau,etat) values (1,2,'coupe')"); k=c.lastrowid; c.execute("insert into orion_loterie_tickets (numero,lot,carnet,rang) values ('X',1,%s,1)",(k,))
l=serveur(); E=l.execute; ev=l.eval; E("function A(n,...) return appel(cb[n],...) end avancer(100000)")
c.execute('select count(*) n,count(distinct numero) d,sum(gain is not null) g from orion_loterie_tickets'); r=c.fetchone(); ok(f'reprise après redémarrage : 300 tickets uniques {r}',r['n']==300==r['d'])
ok('aucun gain en base avant le grattage',r['g']==0)
pub=json.dumps({str(k)+str(a):str(b) for k,v in ev('gs.orion_loterie').items() for a,b in v.items()}); ok('état public sans gains restants','restant' not in pub and ev("A('lots',1).lots[1].gains[1].restant")is None)
ok('carnets : trop loin refusé',ev("A('prendre',2).erreur~=nil")); E("pos[2]=vector3(0,11,1)"); ok('carnets pris au bout de la chaîne',ev("A('prendre',2).pris")==3); ok('pas deux fois',ev("A('prendre',2).erreur~=nil"))
E("for s=1,3 do for _=1,5 do A('detacher',2,s,20) end end"); ok('300 tickets détachés, carnets vides retirés',ev("(function() local n=0 for _,o in pairs(sacs[2]) do assert(o.name=='loterie_ticket') n=n+1 end return n end)()")==300)
E("""sacs[1][1]=sacs[2][next(sacs[2])]"""); ok('agent interdit de gratter',ev("A('gratter',1,1).erreur~=nil")); E("sacs[1]={}")
E("""res={} for s in pairs(sacs[2]) do res[#res+1]=s end table.sort(res) function gr(n) local c={} for _,m in ipairs(n) do c[m]=(c[m] or 0)+1 if c[m]==3 then return m end end return 0 end
G={} bon=true for _,s in ipairs(res) do local a=A('gratter',2,s) local b=A('gratter',2,s) for i=1,6 do bon=bon and a.grille[i]==b.grille[i] end local m=gr(a.grille) G[m]=(G[m] or 0)+1 end""")
G=dict(ev('G').items()); ok(f'lot de 300 gratté : exactement les gains commandés {G}',G=={5000:1,250:6,100:30,0:263}); ok('regratter ne change rien',ev('bon'))
c.execute('select sum(restant) r from orion_loterie_gains where lot=1'); ok('plus aucun gain restant',c.fetchone()['r']==0)
# contrôle et paiement
c.execute("select numero from orion_loterie_tickets where gain>0 limit 3"); w=[x['numero'] for x in c.fetchall()]; c.execute("select numero from orion_loterie_tickets where gain=0 limit 1"); w+=[c.fetchone()['numero'],'0001-FAUX']
for i,n in enumerate(w): E(f"sacs[1][{i+1}]={{name='loterie_ticket',slot={i+1},metadata={{numero='{n}',jeu='coffre',label='x'}}}}")
E("pos[2]=vector3(1,0,1) N={'%s'}"%"','".join(w)); ok('paiement sans passage en machine refusé',ev("A('payer',1,N,2).erreur~=nil"))
E("ev={} A('controler',1,{1,2,3,4,5}) avancer(3000)"); ok('résultat absent pendant la lecture',ev("ev[1].a[2].verdict")is None and ev('#ev')==1); E('avancer(60000)')
ok('verdicts : '+ev("(function() local s='' for _,r in ipairs(ev[#ev].a[1]) do s=s..r.verdict..' ' end return s end)()"),ev("(function() local s='' for _,r in ipairs(ev[#ev].a[1]) do s=s..r.verdict..' ' end return s end)()")=='gagnant gagnant gagnant perdant faux ')
c.execute("select sum(gain) s from orion_loterie_tickets where numero in (%s,%s,%s)",w[:3]); du=int(c.fetchone()['s'])
E("copie={} for k,v in pairs(sacs[1]) do copie[k]=v end"); ok('se payer soi-même refusé',ev("A('payer',1,N,1).erreur~=nil"))
E("caisse=10"); ok('compte vide : refusé',ev("A('payer',1,N,2).erreur~=nil")); E("caisse=1000000")
ok(f'payé {du}',ev("A('payer',1,N,2).total")==du and ev('J[2].argent')==du and ev('caisse')==1000000-du)
E("sacs[1]=copie"); ok('tickets dupliqués : pas de double paiement',ev("A('payer',1,N,2).erreur~=nil") and ev('J[2].argent')==du); ok('perdant détruit',ev("A('detruire',1,N).nombre")==1)
# tirage
E("pos[1]=vector3(0,0,1) sacs[2]={}"); ev("A('imprimer',1,%s)"%(CMD%('grand',1)).replace('parRouleau=100','parRouleau=50')); E("avancer(45000) pos[2]=vector3(0,11,1) A('prendre',2) A('detacher',2,1,20)")
c.execute("select sum(gain is not null) s from orion_loterie_tickets where lot=2"); ok('tirage : rien en base avant',c.fetchone()['s']==0)
ok('tirage lancé',ev("A('tirage',1,2).ok")); E('avancer(100000)'); ok('pas de second tirage',ev("A('tirage',1,2).erreur~=nil")); ok('vente fermée après tirage',ev("A('detacher',2,1,1).erreur~=nil"))
c.execute("select gain,count(*) n,min(etat) e from orion_loterie_tickets where lot=2 and etat<>'neuf' group by gain order by gain desc"); r=c.fetchall(); ok(f'gagnants seulement parmi les 20 vendus {[(x["gain"],x["n"]) for x in r]}',r[0]['gain']==5000 and r[0]['n']==1 and sum(x['n'] for x in r)==20)
E("A('bloquer',1,1,true) sacs[1]={copie[2]} sacs[1][1].slot=1 ev={} A('controler',1,{1}) avancer(9000)"); ok('lot volé bloqué',ev("ev[#ev].a[1][1].verdict")=='bloque')
# équité : le gros lot tombe partout avec la même chance
E("""math.randomseed(5) H={0,0,0,0} for _=1,20000 do local g={{montant=9,restant=1}} for i=1,20 do if Calcul.tirer(g,21-i,math.random)==9 then g[1].restant=0 H[(i-1)//5+1]=H[(i-1)//5+1]+1 end end end"""); H=list(ev('H').values()); ok(f'chance égale au début et à la fin du lot {H}',sum(H)==20000 and max(H)-min(H)<400)
E("cmd.loterie_retirer(9)"); ok('machine retirée',len(list(ev('gs.orion_loterie_machines').values()))==5)

# trois lignes à la fois, comptoir, sphère : installation d'origine (Config.Machines)
FIXES=True; c.execute('DROP DATABASE t'); c.execute('CREATE DATABASE t CHARACTER SET utf8mb4'); c.execute('USE t')
l=serveur(); E=l.execute; ev=l.eval
E("""function A(n,...) return appel(cb[n],...) end
function lieu(s,id,dy) for _,m in ipairs(Config.Machines) do if m.id==id then local a=math.rad(m.h) pos[s]=vector3(m.x-math.sin(a)*(dy or 0),m.y+math.cos(a)*(dy or 0),m.z+1) end end end
lieu(1,-4)""")
for i,j in ((-1,'coffre'),(-2,'vespucci'),(-3,'grand')): ok(f'ligne {-i} lancée ({j})',ev("A('imprimer',1,%s).ok"%(CMD%(j,2)).replace('ligne=1',f'ligne={i}')))
E('avancer(100)'); ok('les trois lignes tournent',ev("(function() local n=0 for _,v in pairs(gs.orion_loterie) do if v.marche then n=n+1 end end return n end)()")==3)
E('avancer(50000)'); l=serveur(); E=l.execute; ev=l.eval; ok('reprise des trois lignes après redémarrage',ev("(function() avancer(6000) local n=0 for _,v in pairs(gs.orion_loterie) do if v.marche then n=n+1 end end return n end)()")==3)
E("""function A(n,...) return appel(cb[n],...) end
function lieu(s,id,dy) for _,m in ipairs(Config.Machines) do if m.id==id then local a=math.rad(m.h) pos[s]=vector3(m.x-math.sin(a)*(dy or 0),m.y+math.cos(a)*(dy or 0),m.z+1) end end end avancer(120000)""")
c.execute('select lot,count(*) n from orion_loterie_tickets group by lot'); r=c.fetchall(); ok(f'600 tickets sur trois lots {[x["n"] for x in r]}',[x['n'] for x in r]==[200]*3)
E("lieu(1,-1,11.3)"); ok('ligne 1 : seulement ses deux carnets',ev("A('prendre',1).pris")==2 and ev("(function() for _,o in pairs(sacs[1]) do if o.metadata.lot~=1 then return false end end return true end)()"))
E("lieu(1,-3,11.3)"); ok('ligne 3 : ses carnets à elle',ev("A('prendre',1).pris")==2); ok('compteurs par ligne',[ev(f"gs.orion_loterie['{i}'].sortie") for i in (-1,-2,-3)]==[0,2,0])
E("lieu(1,-8) lieu(2,-8)"); ok('rayon vide avant dépôt',ev("#A('rayon',2).rayon")==0); ok('un joueur ne remplit pas le rayon',ev("A('garnir',2).erreur~=nil")); ok('agent : 4 carnets mis en vente',ev("A('garnir',1).mis")==4); ok('rayon : 2 jeux',ev("#A('rayon',2).rayon")==2)
ok('pas assez d’argent',ev("A('acheter',2,1,3,'money').erreur~=nil")); E("J[2].argent=1000 J[2].banque=5000 av=caisse")
ok('achat de 3 tickets en espèces',ev("A('acheter',2,1,3,'money').faits")==3 and ev('J[2].argent')==850 and ev('caisse-av')==150)
ok('achat par carte',ev("A('acheter',2,3,10,'bank').faits")==10 and ev('J[2].banque')==4500); ok('quantités absurdes refusées',ev("A('acheter',2,1,-5,'money').erreur~=nil and A('acheter',2,1,11,'money').erreur~=nil and A('acheter',2,1,1.5,'money').erreur~=nil and A('acheter',2,1,1,'black_money').erreur~=nil"))
ok('un agent ne peut pas acheter',ev("(function() J[1].argent=9999 return A('acheter',1,1,1,'money').erreur~=nil end)()")); ok('jeu non déposé : pas en vente',ev("A('acheter',2,2,1,'money').erreur~=nil"))
E("MAXI=14 J[2].argent=1000"); ok('inventaire plein : seulement ce qui rentre est payé',ev("A('acheter',2,1,5,'money').faits")==1 and ev('J[2].argent')==950); E("MAXI=1e9 pos[2]=vector3(0,0,0)"); ok('achat à distance refusé',ev("A('acheter',2,1,1,'money').erreur~=nil"))
E("lieu(1,-7) ev={}"); ok('tirage lancé depuis la sphère',ev("A('tirage',1,3).ok")); E('avancer(200000)')
b=[dict(x['a'][1].items()) if x['a'][1] else None for x in ev('ev').values() if x['n']=='orion_loterie:boule']; print('     événements boule :',len(b))
n=[x for x in ev('ev').values()]; c.execute("select numero from orion_loterie_tickets where lot=3 and gain=5000 and etat<>'neuf'"); g=c.fetchone()['numero']
ok('le gros lot est un ticket vendu',g is not None); ok('sphère refermée à la fin',b[-1] is None); ok('dernier numéro affiché = gros lot',b[-2]['numero']==g and b[-2]['chiffres']==g[5:].replace('-',''))
