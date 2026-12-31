# one source for the safety rules: writes them into the app (JS) and the database (SQL)
ADULT=r"\b(f+u+c*k+\w*|motherf\w*|mf+er\w*|wtf|stfu|sh+i+t+(?!ake)\w*|bullsh\w*|b+i+t+c+h+\w*|n+i+g+g+(?:a|as|az|er|ers|uh)|f+a+g+(?:g+o+t\w*|s)?|c+u+n+t+\w*|puss(?:y|ies)|dick(?:s|head\w*)?|cock(?:s|suck\w*)?|whore\w*|slut\w*|ass(?:hole\w*|es)?|jackass\w*|dumbass\w*|bastard\w*|damn\w*|god\s?dam\w*|hoes?|thots?|twats?|wank\w*|pricks?|piss\w*|retard\w*|porn\w*|xxx+|nudes?|nudity|nsfw|sex(?:y|ual\w*|ting|t|ts)?|boob\w*|tits?|titt(?:y|ies)|(?:blow|hand|rim)\s?jobs?|dildo\w*|orgasm\w*|masturbat\w*|(?:jerk|jack)(?:ing)?\s?off|cum(?:s|ming|shot\w*)?|horny|erotic\w*|hentai|milfs?|penis\w*|vagina\w*|clit\w*|anal|anus|bdsm|onlyfans|rap(?:e|ed|ing|ist|ists)|kys|kill\s?your\s?self)\b"
MASK=r"\b(f[*#@$%!._-]+(?:c?k)?\w*|s[h]?[*#@$%!]+t\w*|b[i]?[*#@$%!]+(?:t?ch)\w*|n[*#@$%!]+(?:gg)?(?:a|er)s?|a[*#$%]{2,}\w*|p[*#$%]+ssy|d[*#$%]+ck)"
LINK=r"(?:https?|hxxps?|ftp)\s*:|www\s*\.|mailto:|javascript:|\]\s*\(|\b[a-z0-9-]+\.(?:com|net|org|io|co|gg|ly|app|dev|xyz|info|biz|tv|ai|uk|edu|gov|link|site|online|shop|store|club|live|page|cc|ru|cn|de|fr|ca)\b|\b[a-z0-9-]+\.[a-z]{2,6}/|\b[a-z0-9-]+\s*(?:\(dot\)|\[dot\]|\sdot\s)\s*(?:com|net|org|gg|io|co|app|me)\b"
HTML=r"<\s*[/!?]?\s*[a-z]|&(?:#[0-9]+|#x[0-9a-f]+|[a-z]+);"
q=lambda r:'$re$'+r.replace(r'\b',r'\y')+'$re$'
js=lambda r:'/'+r.replace('/',r'\/')+'/'
M='/app/memory/'
s=open(M+'p9letters.src.js',encoding='utf-8').read()
for k,v in dict(ADULT=ADULT,MASK=MASK,LINK=LINK,HTML=HTML).items(): s=s.replace('__%s__'%k,js(v))
open(M+'p9letters.js','w',encoding='utf-8').write(s)
s=open(M+'letters.src.sql',encoding='utf-8').read()
for k,v in dict(ADULT=ADULT,MASK=MASK,LINK=LINK,HTML=HTML).items(): s=s.replace('__%s__'%k,q(v))
open(M+'supabase_update_letters.sql','w',encoding='utf-8').write(s)
A=M+'supabase_all_in_one.sql'; a=open(A,encoding='utf-8').read(); mark='-- ===== LETTERS =====\n'; open(A,'w',encoding='utf-8').write(a.split(mark)[0].rstrip()+'\n\n'+mark+s.rstrip()+'\n\n'+open(M+'supabase_update_icon_apply.sql',encoding='utf-8').read())
