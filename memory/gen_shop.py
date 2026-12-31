"""One catalog for the app, the database and the test mock. Edit C, run this, then patch_p9.py. Re-run the SQL in Supabase after price changes."""
import json
def I(id,k,n,d,p,ic,a,b,**x): return dict(id=id,k=k,n=n,d=d,p=p,ic=ic,a=a,b=b,**x)
C=[
I('fr-ember','frame','Ember Ring','A slow ring of fire around your photo',2500,'flame','#ff7a2d','#ffd23f'),
I('fr-tide','frame','Tide Ring','Cool water light that never stops moving',2500,'waves','#22d3ee','#3b6bff'),
I('fr-orbit','frame','Orbit','Two little moons circle your photo',4500,'orbit','#b48cff','#ffffff'),
I('fr-royal','frame','Royal Gold','Polished gold with a crown on top',9000,'crown','#ffe08a','#b8791a',prem=1),
I('nm-gold','name','Gold Leaf','Your name in warm gold',2000,'type','#ffe9a8','#c98a1b'),
I('nm-holo','name','Hologram','Your name shifts through pearl colors',3500,'sparkle','#9ff5ff','#ff9de6'),
I('nm-flame','name','Hot Type','Your name burns from red to yellow',3500,'flame','#ff3d3d','#ffd23f'),
I('pg-petals','page','Falling Petals','Soft petals drift down your page',3000,'flower-2','#ff9ecb','#ff5c93'),
I('pg-fire','page','Fireflies','Little lights wander your page',3000,'lightbulb','#eaff7a','#7ddc3a'),
I('pg-gold','page','Gold Rain','Gold flecks fall for every visitor',8000,'coins','#ffe08a','#e2a52a',prem=1),
I('bd-night','badge','Night Owl','A badge for late listeners',1200,'moon','#7c8cff','#2a2f7a'),
I('bd-woodz','badge','From the Woodz','Rep where you come from',1200,'tree-pine','#58d68d','#14603a'),
I('bd-backer','badge','Treesh Backer','Shows you helped keep Treesh going',1000,'heart-handshake','#ffb3d1','#c2185b',prem=1),
I('pl-gold','player','Gold Room','The player glows like a lounge at midnight',3000,'disc-3','#f5c451','#7a4512'),
I('pl-reef','player','Reef','Deep sea light behind your music',3000,'disc-3','#1fd6c1','#1c4fd8'),
I('pl-cherry','player','Cherry Soda','Red and pink with a cold fizz',3000,'disc-3','#ff3b6b','#ff9a5c'),
I('th-dusk','theme','Dusk','Orange sky fading into night, all over the app',4000,'sunset','#ff8a4c','#5b2a86'),
I('th-moss','theme','Deep Woodz','Dark green forest light, all over the app',4000,'trees','#3ddc84','#0f3d2a'),
I('th-royal','theme','Velvet','Wine red and gold, all over the app',9000,'gem','#c2185b','#f5c451',prem=1),
I('gf-rose','gift','Rose','A single rose for their page',300,'flower','#ff6b8b','#a3123c'),
I('gf-vinyl','gift','Vinyl','For someone with good taste',800,'disc-3','#c4b5fd','#4c1d95'),
I('gf-cake','gift','Cake','Works on birthdays and Tuesdays',600,'cake-slice','#ffd1a8','#ff7aa8'),
I('gf-crown','gift','Crown','Let everyone know who runs it',2000,'crown','#ffe08a','#d08a10'),
I('gf-gem','gift','Diamond','The biggest thing you can send',6000,'gem','#c9f3ff','#4aa8ff'),
I('bo-hints','boost','Hint Pack','5 free hints in What\u2019s Next?',250,'lightbulb','#ffe08a','#f59e0b',qty=5),
I('bo-streak','boost','Streak Saver','Keeps your daily streak if you miss days',500,'shield-check','#7df0c0','#0e9f6e',qty=1),
I('li-aurora','frame','Aurora Ring','Northern lights around your photo',5000,'sparkles','#5cffb1','#9b5cff',lim=0),
I('li-chrome','name','Liquid Chrome','Your name in mirror silver',5000,'type','#ffffff','#7d8aa5',lim=1),
I('li-comet','page','Comets','Comets cross your page now and then',5000,'rocket','#a8d8ff','#ffffff',lim=2),
I('li-neon','player','Neon Alley','Pink and blue street light in the player',5000,'disc-3','#ff2fd0','#2f7bff',lim=3),
I('mx-ghost','badge','Ghost','Mystery Box only',0,'ghost','#e5e7eb','#6b7280',box='c'),
I('mx-frost','frame','Frostbite','Mystery Box only',0,'snowflake','#e6fbff','#6cc5ff',box='c'),
I('mx-toxic','name','Toxic','Mystery Box only',0,'type','#d4ff3a','#1fae4b',box='c'),
I('mx-bats','page','Moonlit','Mystery Box only',0,'moon-star','#cdd6ff','#7a86ff',box='r'),
I('mx-lava','player','Lava Lamp','Mystery Box only',0,'disc-3','#ff5a1f','#ffb800',box='r'),
I('mx-prism','frame','Prism','Mystery Box only. The rarest ring on Treesh',0,'diamond','#ff5ea8','#5ee7ff',box='e'),
]
P=[dict(id='p1',s=1000,c=99,b=0),dict(id='p5',s=5500,c=499,b=500),dict(id='p10',s=12000,c=999,b=2000),dict(id='p20',s=25000,c=1999,b=5000),dict(id='p50',s=70000,c=4999,b=20000)]
BOX=1500
M='/app/memory/'
json.dump(dict(C=C,P=P,BOX=BOX),open(M+'shop_catalog.json','w'))
q=lambda v:"null" if v is None else "'"+str(v).replace("'","''")+"'"
sql=open(M+'shop_schema.sql',encoding='utf-8').read()
rows=',\n  '.join(f"({q(i['id'])},{q(i['k'])},{q(i['n'])},{i['p']},{str(bool(i.get('prem'))).lower()},{i.get('lim','null')},{q(i.get('box'))},{i.get('qty',1)})" for i in C)
packs=',\n  '.join(f"({q(p['id'])},{p['s']},{p['c']})" for p in P)
sql=sql.replace('/*ITEMS*/',rows).replace('/*PACKS*/',packs).replace('/*BOX*/',str(BOX))
open(M+'supabase_update_shop.sql','w',encoding='utf-8').write(sql)
open('/app/supabase_update_latest.sql','w',encoding='utf-8').write(open(M+'supabase_update_p9zzztw.sql',encoding='utf-8').read()+'\n\n'+sql)
a=open(M+'supabase_all_in_one.sql',encoding='utf-8').read(); k='-- TREESH SHOP START'
open(M+'supabase_all_in_one.sql','w',encoding='utf-8').write(a.split(k)[0].rstrip()+'\n\n'+k+'\n'+sql)
print('shop',len(C),'items')
import subprocess
print(subprocess.run(['python3',M+'gen_letters.py'],capture_output=True,text=True).stdout.strip())
