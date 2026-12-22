# Fossil ranges and their citations from Wikipedia infoboxes: an independent screen for the database ranges, not a final source.
from common import *
import re
S=species(); out={}
for i in range(0,150,50):
    b=S[i:i+50]; r=get('https://en.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&redirects=1&prop=revisions&rvprop=content|ids&rvslots=main&rvsection=0&titles='+urllib.parse.quote('|'.join(s['wiki'] for s in b)))['query']
    red={x['from']:x['to'] for x in r.get('redirects',[])}; P={p['title']:p for p in r['pages']}
    for s in b:
        p=P.get(red.get(s['wiki'],s['wiki']))
        if not p or 'revisions' not in p: out[s['id']]=None; continue
        t=p['revisions'][0]['slots']['main']['content']; m=re.search(r'\|\s*(?:fossil_range|temporal_range)\s*=\s*(.*?)(?=\n\s*\||\n\}\})',t,re.S)
        out[s['id']]={'title':p['title'],'rev':p['revisions'][0]['revid'],'range':m[1].strip()[:1500] if m else None}
save('raw/wikipedia_ranges.json',out)
for k,v in out.items():
    x=v and v['range']; print(k,'|',re.sub(r'<ref.*?(</ref>|/>)','[ref]',x,flags=re.S)[:170].replace('\n',' ') if x else None)
