import json
data = json.load(open('src/data/gifts.json','r',encoding='utf-8'))

for g in data:
    gid = g['id']
    if gid == 'for-celebration-15-35-maquina-burbujas':
        old = g.get('bannerThemes', [])
        g['bannerThemes'] = ['juego', 'aire-libre']
        print(f"Máquina burbujas: {old} → {g['bannerThemes']}")
    elif gid == 'for-traveler-under15-vasos-plastico-duro':
        old = g.get('bannerThemes', [])
        g['bannerThemes'] = ['viaje', 'escapada', 'aire-libre', 'fiesta', 'verbena']
        print(f"Vasos plastico: {old} -> {g['bannerThemes']}")

json.dump(data, open('src/data/gifts.json','w',encoding='utf-8'), indent=2, ensure_ascii=False)
print('Done')
