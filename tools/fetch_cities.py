from common import *
C='Timișoara|Bucharest|Cluj-Napoca|London|Paris|Berlin|Rome|Madrid|Athens|Warsaw|Stockholm|Reykjavík|Istanbul|Moscow|Cairo|Lagos|Nairobi|Johannesburg|Cape Town|Dakar|Antananarivo|Dubai|Tehran|Mumbai|Delhi|Beijing|Tokyo|Seoul|Bangkok|Singapore|Jakarta|Sydney|Perth|Auckland|New York City|Los Angeles|Denver|Mexico City|Bogotá|São Paulo|Buenos Aires|Honolulu'.split('|')
r=get('https://en.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&prop=coordinates&colimit=50&redirects=1&titles='+urllib.parse.quote('|'.join(C)))
json.dump({p['title']:[p['coordinates'][0]['lon'],p['coordinates'][0]['lat']] for p in r['query']['pages'] if p.get('coordinates')},open(CACHE+'/cities.json','w'))
