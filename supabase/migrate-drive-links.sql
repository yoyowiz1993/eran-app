-- Eran's demo videos from his Google Drive (28.12.2026).
-- Each exercise gets a link to the video in Drive (folders "סרטוני הדרכה" and "אימון ביתי בגומייה"),
-- so nothing is stored in Supabase Storage. Only the link column changes; uploaded videos (video_path) stay.
-- Safe to run more than once.

-- 1) Videos matched to exercises already in the app (one video can serve several exercises)
update public.exercises e set link = m.link
from (values
  ('לחיצת חזה במוט',                         'https://drive.google.com/file/d/1zVoHg4FmQGIG1-j49BwR09nEaAwTU5Ta/view'), -- בנץ פרס
  ('דדליפט במוט',                            'https://drive.google.com/file/d/1o3v5E_oskIFVGzCBsUo1MpZhlyRHImUV/view'), -- דד ליפט
  ('הרמת רגליים בשכיבה',                     'https://drive.google.com/file/d/1vhanNTmxBeqw8W5NuKm0dbq6kcgYlpjk/view'), -- הנפת רגליים (לבטן)
  ('הרחקת כתפיים במשקולות (הרמות צד)',       'https://drive.google.com/file/d/1a51hi2IazmEyIKEYlTE1y7ncT2f5NS2o/view'), -- הרחקות כתפיים במשקולות
  ('פרפר הפוך במשקולות בהטיה',               'https://drive.google.com/file/d/1lSIkwEZzi9xqirVQFUxliXRXZh9J1JzG/view'), -- הרחקת כתף אופקית
  ('פרפר הפוך במכונה',                       'https://drive.google.com/file/d/15I5w9KKVI-MITI7elSfoNQ7cZPVJmfwQ/view'), -- הרחקת כתף אופקית בישיבה
  ('חתירה במכונה עם תמיכת חזה',              'https://drive.google.com/file/d/1s_t8kpHdv7vN7PJV8oDmrrwbaJTmbX2G/view'), -- חתירה במכונה
  ('חתירה בכבל',                             'https://drive.google.com/file/d/1TlDOzcQ5F4LA-k8udjshvL1ZN1BZ3YCT/view'), -- חתירה בפולי תחתון
  ('כפיפות בטן',                             'https://drive.google.com/file/d/15rYcUFgMbfBEinw9XgoNVNmS4bduevuS/view'), -- כפיפות בטן רגיל
  ('כפיפת ברכיים בשכיבה במכונה',             'https://drive.google.com/file/d/1o0XxuwYmTrn3T06U6shmbI8GIpvCVDL6/view'), -- כפיפת ברכיים במכונה
  ('כפיפת ברכיים בישיבה במכונה',             'https://drive.google.com/file/d/1o0XxuwYmTrn3T06U6shmbI8GIpvCVDL6/view'), -- כפיפת ברכיים במכונה
  ('כפיפה על ספסל סקוט במוט EZ',             'https://drive.google.com/file/d/197T8ZUGNPbhV3alrEvouqFxJocoMlldc/view'), -- כפיפת מרפקים בכיסא כומר
  ('כפיפה על ספסל סקוט במכונה',              'https://drive.google.com/file/d/197T8ZUGNPbhV3alrEvouqFxJocoMlldc/view'), -- כפיפת מרפקים בכיסא כומר
  ('כפיפת מרפקים בשכיבה על ספסל משופע',      'https://drive.google.com/file/d/1yMkoFpUGJ96rg4vffNXKkQ9DkJkCQ3pp/view'), -- כפיפת מרפקים בשיפוע 60/45
  ('סקוואט בולגרי במשקולות',                 'https://drive.google.com/file/d/1jH3k8GzzxuljIIadZXwsmQ10RDn7EKSI/view'), -- לאנץ בולגרי
  ('סקוואט בולגרי משקל גוף',                 'https://drive.google.com/file/d/1jH3k8GzzxuljIIadZXwsmQ10RDn7EKSI/view'), -- לאנץ בולגרי
  ('לחיצת חזה בשיפוע עליון במוט',            'https://drive.google.com/file/d/16mQrUNxeqRkAi0eKawySkvdQVWQfn1qW/view'), -- לחיצת חזה שיפוע חיובי
  ('לחיצת חזה בשיפוע עליון במשקולות',        'https://drive.google.com/file/d/16mQrUNxeqRkAi0eKawySkvdQVWQfn1qW/view'), -- לחיצת חזה שיפוע חיובי
  ('לחיצת כתפיים במכונה',                    'https://drive.google.com/file/d/1RGqpnMbLPc1DcE27spvAYFev-UwtspTY/view'), -- לחיצת כתפיים במכונה
  ('לחיצת כתפיים במשקולות',                  'https://drive.google.com/file/d/1c-wBkL0Udh02V0BneAM7pWxdh8gGs4pk/view'), -- לחיצת כתפיים במשקולות
  ('לחיצת כתפיים בישיבה במשקולות',           'https://drive.google.com/file/d/1c-wBkL0Udh02V0BneAM7pWxdh8gGs4pk/view'), -- לחיצת כתפיים במשקולות
  ('לחיצת רגליים במכונה',                    'https://drive.google.com/file/d/15TlidyVBpyOkkmCyQ7S3NnD5oHqoFDgx/view'), -- לחיצת רגליים במכונה
  ('לחיצת ארנולד',                           'https://drive.google.com/file/d/1NThAa-Z4OvJAYBX8AjJMHM2MSiBBNBgr/view'), -- לחיצת שוורצינגר
  ('פולי עליון',                             'https://drive.google.com/file/d/1TTXjcBO63HtGccuH5Bwrbb_cZYJ0l8Ck/view'), -- משיכה מפולי עליון
  ('מתח',                                    'https://drive.google.com/file/d/1i2qu4rxgPRFIImFHoQ2iRmHozOhK5bl6/view'), -- מתח
  ('סקוואט עם מוט',                          'https://drive.google.com/file/d/1rKH9U3tvSiYupdw4Xjvfudg87nkh98mJ/view'), -- סקוואוט
  ('משיכה בידיים ישרות בכבל',                'https://drive.google.com/file/d/1bKmJAKfhKZdA3BgYJRThHd43KOaTU27M/view'), -- פול אובר בכבל
  ('פייס פול בכבל',                          'https://drive.google.com/file/d/1ejUPvhWfq-cAkCbZzupOZXdSeYqU9zAv/view'), -- פייס פול
  ('פשיטת ברכיים במכונה',                    'https://drive.google.com/file/d/136wFYALxX7hMvoKN9Sj3aVEG5jivWbJF/view'), -- פשיטת ברכיים במכונה
  ('בעיטה לאחור בכבל',                       'https://drive.google.com/file/d/1jxkSZ1odi1N8o4JGKSJhHENltoOiJoLw/view'), -- פשיטת ירך בכבל
  ('פשיטת מרפקים בכבל',                      'https://drive.google.com/file/d/1BbQkBJVJQewh-YEz0EskSjxSqNN_60Vu/view'), -- פשיטת מרפקים בפולי עליון
  ('פשיטת מרפקים בכבל עם חבל',               'https://drive.google.com/file/d/1EG71RiR1uaIoFaAR3FR3AGpsKxce6qnG/view'), -- פשיטת מרפקים פולי עליון
  ('פשיטת מרפקים מעל הראש בכבל',             'https://drive.google.com/file/d/1sxhBl6qHfDa1KRo0Tvz0jAE2LBwLwkqp/view'), -- פשיטת מרפקים בפולי תחתון
  ('פשיטת מרפקים מעל הראש במשקולת',          'https://drive.google.com/file/d/1CRLDz7ofmNHeFJVGyZQfJoiZkrjWCzJO/view'), -- פשיטת מרפקים מאחורי הראש
  ('הרמות עקבים בסמית׳',                     'https://drive.google.com/file/d/1lp6JYzscqJtARFgiIi-BVkvg8QTttIfn/view'), -- תאומים בסמית
  -- exercises added in the live app (not in the seed files)
  ('הרחקות כתפיים',                          'https://drive.google.com/file/d/1a51hi2IazmEyIKEYlTE1y7ncT2f5NS2o/view'), -- הרחקות כתפיים במשקולות
  ('חתירה בפולי תחתון',                      'https://drive.google.com/file/d/1TlDOzcQ5F4LA-k8udjshvL1ZN1BZ3YCT/view'), -- חתירה בפולי תחתון
  ('לחיצת רגליים במכונה (Leg press)',        'https://drive.google.com/file/d/15TlidyVBpyOkkmCyQ7S3NnD5oHqoFDgx/view'), -- לחיצת רגליים במכונה
  ('משיכת פולי עליון',                       'https://drive.google.com/file/d/1TTXjcBO63HtGccuH5Bwrbb_cZYJ0l8Ck/view'), -- משיכה מפולי עליון
  ('פשיטת מרפקים',                           'https://drive.google.com/file/d/1CRLDz7ofmNHeFJVGyZQfJoiZkrjWCzJO/view'), -- פשיטת מרפקים מאחורי הראש (dumbbells)
  -- אימון ביתי בגומייה
  ('הרמות צד בגומייה',                       'https://drive.google.com/file/d/1Enz6EjVqioGdLG86metY0hgwzUHz09L8/view'), -- הרחקות כתפיים בגומייה
  ('חתירה בגומייה',                          'https://drive.google.com/file/d/1QQPWnKuWPSoIC3KXnNpl8e8siJtAzTE0/view'), -- חתירה כנגד גומייה
  ('כפיפת מרפקים בגומייה',                   'https://drive.google.com/file/d/1wq4sKxsnhTOkPXxX5tsPhCUPr6Nfv1p1/view'), -- כפיפות מרפקים כנגד גומייה
  ('לחיצת חזה בגומייה',                      'https://drive.google.com/file/d/18VPa-rYLtZsV3WhivnwQ5gdqYecsOR98/view'), -- לחיצת חזה בגומייה
  ('פולי עליון בגומייה',                     'https://drive.google.com/file/d/1AOHh3MSTAYPmslpzZXt5jVj1zSqHqzAc/view'), -- משיכת גומייה מלמעלה
  ('סקוואט עם גומייה',                       'https://drive.google.com/file/d/1TczWHI1G7R6uyb9OxFACj39PxwUnol12/view'), -- סקוואט (גומייה)
  ('פשיטת מרפקים בגומייה',                   'https://drive.google.com/file/d/1BZs_DXwZAgtXSQJLA7tdapuGYeyBqVCY/view')  -- פשיטת מרפקים כנגד גומייה
) as m(name, link)
where e.name = m.name;

-- 2) Videos with no matching exercise in the app: new exercises (manual pick only, like the big bank)
insert into public.exercises (name,muscle,cue,link,place,eq,pat,lvl,stress,sec,core) values
('לחיצת רגליים בשיפוע','רגליים','גב וישבן צמודים למשענת, לרדת עד 90 מעלות בברך בלי שהישבן יתרומם.','https://drive.google.com/file/d/1BXIvMEwrw7OUbp_pCPXq7T2pZfdueuU8/view','{gym}','machine','squat',1,'{knee}',false,false),
('פרפר בשיפוע עליון','חזה','ספסל ב-30 מעלות, מרפקים מעט כפופים, לפתוח עד מתיחה בחזה ולסגור מעל החזה העליון.','https://drive.google.com/file/d/1MHbKctnBZr8rZxRKapnztBPPfy2ezA9X/view','{gym,home}','dumbbells','push',1,'{shoulder}',false,false),
('חתירה לכתפיים','כתפיים','לפי ההדגמה בסרטון של ערן.','https://drive.google.com/file/d/123jP1jEpzcd2wVOphMjczFMQpF5uzqTo/view','{gym}','cable','shoulders',1,'{shoulder}',false,false)
on conflict (name) do update set link = excluded.link;

-- 3) Check: how many exercises now have a Drive link (50 when applied on 28.12.2026)
select count(*) as exercises_with_drive_link from public.exercises where link like 'https://drive.google.com/%';
