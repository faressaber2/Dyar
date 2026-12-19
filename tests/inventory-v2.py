import re, os, json, subprocess, collections
SRC='app.js'; AI='ai-assistant.js'; SW='sw.js'; HTML='legacy/index.html'; CSS='style.css'
port=''
files=[]
for root,_,fs in os.walk('src'):
    for f in fs:
        if f.endswith(('.ts','.tsx','.css','.html','.json','.js')):
            p=os.path.join(root,f); files.append(p); port+=open(p,encoding='utf-8').read()
def read(p):
    try: return open(p,encoding='utf-8').read()
    except: return ''
app=read(SRC); ai=read(AI); sw=read(SW); html=read(HTML)+read('index.html'); css=read(CSS)
print('== 1) line counts')
for p in [SRC,AI,SW,HTML,CSS,'index.html']:
    n=read(p).count('\n')+1
    print(f'   {p}: {n} lines')
print(f'   src/ files: {len(files)}, total lines: {sum(read(p).count(chr(10))+1 for p in files)}')

print('\n== 2) ids')
ids=set(re.findall(r'\bid="([\w-]+)"', html))|set(re.findall(r"getElementById\(['\"]([\w-]+)", app))
missing=sorted(i for i in ids if i not in port)
print(f'   ids in original: {len(ids)} · missing in src/: {len(missing)}')
print('   ' + (', '.join(missing[:20]) if missing else 'none'))

print('\n== 3) functions')
fns=set(re.findall(r'^function\s+([\w_]+)\s*\(',app,re.M))|set(re.findall(r'^async function\s+([\w_]+)\s*\(',app,re.M))
fns|=set(re.findall(r'^function\s+([\w_]+)\s*\(',ai,re.M))|set(re.findall(r'^async function\s+([\w_]+)\s*\(',ai,re.M))
unmatched=sorted(f for f in fns if f not in port)
def calls(f):
    return len(re.findall(r'\b'+re.escape(f)+r'\s*\(', app+ai+html))-1
dead=[f for f in unmatched if calls(f)==0]
print(f'   functions: {len(fns)} · not found by name: {len(unmatched)} · of those zero-call (dead): {len(dead)}')

print('\n== 4) arabic strings')
code=re.sub(r'/\*[\s\S]*?\*/','',app)
code=re.sub(r'(?m)//.*$','',code)
strs=set(re.findall(r"'([^'\n]*[\u0600-\u06FF][^'\n]*)'",code))|set(re.findall(r'"([^"\n]*[\u0600-\u06FF][^"\n]*)"',code))
miss=[s for s in strs if s not in port]
def chunks(s): return [c for c in re.findall(r'[\u0600-\u06FF][\u0600-\u06FF\s،؛:!؟\.\-\(\)0-9]{3,}',s) if len(c.strip())>=5]
real=[s for s in miss if any(c.strip() not in port for c in chunks(s))]
print(f'   distinct arabic strings: {len(strs)} · absent verbatim: {len(miss)} · with an absent arabic chunk: {len(real)}')

print('\n== 5) emoji')
emo=set(re.findall(r'[\U0001F300-\U0001FAFF\u2600-\u27BF\u2B00-\u2BFF]',app))
emop=set(re.findall(r'[\U0001F300-\U0001FAFF\u2600-\u27BF\u2B00-\u2BFF]',port))
print(f'   distinct emoji: {len(emo)} · absent in src/: {len(emo-emop)} -> {"".join(sorted(emo-emop))}')

print('\n== 6) localStorage keys')
keys=set(re.findall(r"(?:localStorage|sessionStorage)\.(?:setItem|getItem|removeItem)\(\s*['\"]([\w\-\.]+)['\"]",app+ai+html))
keys|=set(re.findall(r"['\"](fares_[\w]+|diyar_[\w]+|diar_[\w]+)['\"]",app+ai))
keysp=set(re.findall(r"['\"](fares_[\w]+|diyar_[\w]+|diar_[\w]+)['\"]",port))
print(f'   keys used by original: {len(keys)} · missing in src/: {len(keys-keysp)} -> {sorted(keys-keysp)}')
print(f'   keys used only by src/: {sorted(keysp-keys)}')

print('\n== 7) firestore collections')
cols=set(re.findall(r"collection\(\s*['\"]([\w_]+)['\"]",app+ai))
colsp=set(re.findall(r"collection\(\s*['\"]([\w_]+)['\"]",port))|set(re.findall(r"fbCol\(\s*['\"]([\w_]+)['\"]",port))|set(re.findall(r"fbSet\(\s*['\"]([\w_]+)['\"]",port))
print(f'   original: {sorted(cols)}')
print(f'   port:     {sorted(colsp)}')
print(f'   missing in port: {sorted(cols-colsp)} · extra in port: {sorted(colsp-cols)}')

print('\n== 8) api routes')
routes=set(re.findall(r"fetch\(\s*['\"](/api/[\w\-]+)",app+ai))|set(re.findall(r"['\"](/api/[\w\-]+)['\"]",port))
apifiles={f'/api/{f[:-3]}' for f in os.listdir('api') if f.endswith('.js')}
print(f'   api/ files: {sorted(apifiles)}')
pat = r"['\"]/api/([\w-]+)"
orig_routes = sorted(set(re.findall(pat, app)))
port_routes = sorted(set(re.findall(pat, port)))
print('   called by original:', orig_routes)
print('   called by port:    ', port_routes)

print('\n== 9) service worker caches')
def cache_lines(txt):
    out=[]
    for ln in txt.split('\n'):
        if 'CACHE' in ln.upper() and ('=' in ln or ':' in ln) and len(ln.strip())<140:
            out.append(ln.strip())
    return out[:6]
print('   original sw.js:')
for l in cache_lines(sw): print('     ', l)
swp = read('public/sw.js') or read('sw.js')
print('   port sw.js:')
for l in cache_lines(swp): print('     ', l)
print('   original sw.js bytes:', len(sw), '· port sw.js bytes:', len(swp))
