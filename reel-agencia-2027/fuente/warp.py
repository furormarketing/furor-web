B=60/124;T0=3.7
# (beat, tiempo de escena). Los cortes de escena caen en el pulso
K=[(-T0/B,.0),(0,3.66),(6,6.78),(19,12.95),(28,17.1),(32,19.3),(37,21.6),(48,26.35),(55,29.45),(64,33.5),(64,35.6),(69,38.05),(72,39.75),(72,43.9),(74,44.72),(79,47.2),(84,49.85),(90,52.75),(94,54.7),(98,56.5),(105,59.75),(110,62.08),(140,62.08+30*B)]
KT=[(T0+n*B,s) for n,s in K]
def I(s):
    for (a,x),(b,y) in zip(KT,KT[1:]):
        if b>a and x<=s<=y:return a+(s-x)/(y-x)*(b-a)
    return None
if __name__=='__main__':
    import json;open('warp.js','w').write('window.KT='+json.dumps(KT)+';window.BT=%r;window.T0=%r;'%(B,T0))
