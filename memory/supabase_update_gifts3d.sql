insert into public.star_items (id,kind,name,price,premium,lim,box,qty) values
  ('gf-heart3','gift','Beating Heart',250,false,null,null,1),
  ('gf-mic3','gift','Gold Mic',500,false,null,null,1),
  ('gf-disco3','gift','Disco Ball',900,false,null,null,1),
  ('gf-gem3','gift','Diamond',1500,false,null,null,1),
  ('gf-rocket3','gift','Rocket',3000,true,null,null,1),
  ('gf-crown3','gift','Crown',5000,true,null,null,1),
  ('gf-car3','gift','Supercar',10000,true,null,null,1),
  ('gf-planet3','gift','Your Planet',20000,true,null,null,1),
  ('gf-castle3','gift','Castle',35000,true,null,null,1)
on conflict (id) do update set name=excluded.name, price=excluded.price, premium=excluded.premium;
