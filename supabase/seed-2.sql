-- Starter additions (16.12.2026): home/outdoor exercises without equipment, vegan proteins.
insert into public.exercises (name,muscle,cue,link,place,eq,pat,lvl,stress,sec) values
('חתירה הפוכה מתחת לשולחן','גב','גוף ישר מהעקבים לכתפיים, למשוך את החזה אל קצה השולחן.','','{home}','none','pull',1,'{}',false),
('מתח אוסטרלי במוט נמוך','גב','גוף ישר, למשוך את החזה למוט ולקרב שכמות.','','{gym,outdoor}','bar','pull',1,'{}',false),
('שכיבות סמיכה צרות','יד אחורית','ידיים מתחת לכתפיים, מרפקים צמודים לגוף.','','{gym,home,outdoor}','none','arms',1,'{}',false),
('הרמות צד עם בקבוקי מים','כתפיים','מרפקים מעט כפופים, להרים עד גובה הכתפיים.','','{home}','none','shoulders',1,'{}',false),
('Y-T-W בשכיבה על הבטן','כתפיים','להרים ידיים בצורת Y, T ו-W ולהחזיק שנייה בכל אות.','','{gym,home,outdoor}','none','shoulders',1,'{}',false),
('ישיבה על הקיר (שניות)','רגליים','גב צמוד לקיר, ברכיים ב-90 מעלות מעל הקרסוליים.','','{gym,home,outdoor}','none','squat',1,'{}',true),
('גשר עכוז ברגל אחת','ישבן','אגן ישר, לדחוף דרך העקב של רגל התמיכה.','','{gym,home,outdoor}','none','hinge',2,'{}',false)
on conflict (name) do nothing;
insert into public.foods (name,cat,kcal,p,c,f,meals,tags,un,unp,ug) values
('אבקת חלבון טבעונית','protein',370,75,10,5,'bs','{}','סקופ אבקת חלבון טבעונית','סקופים אבקת חלבון טבעונית',30),
('טמפה','protein',192,19,9,11,'ld','{soy}','','',0),
('אדממה','protein',121,12,9,5,'lds','{soy}','','',0),
('עדשים מבושלות','protein',116,9,20,0.4,'ld','{}','','',0),
('סייטן','protein',140,25,6,2,'ld','{gluten}','','',0)
on conflict (name) do nothing;
select (select count(*) from public.exercises) as exercises, (select count(*) from public.foods) as foods;
