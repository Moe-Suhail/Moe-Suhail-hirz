# وردة هندسية بخطوط ذهبية رفيعة: public/art/rosette.svg
import math
C = 100
def star(n, r1, r2, rot=0):
    pts = []
    for i in range(2 * n):
        r = r1 if i % 2 == 0 else r2
        a = math.pi * i / n + rot
        pts.append(f"{C + r*math.cos(a):.2f},{C + r*math.sin(a):.2f}")
    return "M" + " L".join(pts) + "Z"
def poly(n, r, rot=0):
    return "M" + " L".join(f"{C + r*math.cos(2*math.pi*i/n+rot):.2f},{C + r*math.sin(2*math.pi*i/n+rot):.2f}" for i in range(n)) + "Z"
parts = []
parts.append(f'<circle cx="{C}" cy="{C}" r="96" stroke-opacity=".55"/>')
parts.append(f'<circle cx="{C}" cy="{C}" r="90" stroke-opacity=".35"/>')
parts.append(f'<path d="{star(16, 88, 70)}"/>')
parts.append(f'<path d="{star(16, 88, 70, math.pi/16)}" stroke-opacity=".45"/>')
parts.append(f'<path d="{star(8, 66, 38)}"/>')
parts.append(f'<path d="{star(8, 66, 38, math.pi/8)}" stroke-opacity=".55"/>')
parts.append(f'<path d="{poly(8, 40, math.pi/8)}" stroke-opacity=".6"/>')
parts.append(f'<path d="{star(8, 30, 17)}"/>')
parts.append(f'<circle cx="{C}" cy="{C}" r="9"/>')
# petals between rings
for i in range(16):
    a = 2*math.pi*i/16 + math.pi/16
    x, y = C + 79*math.cos(a), C + 79*math.sin(a)
    parts.append(f'<circle cx="{x:.2f}" cy="{y:.2f}" r="2.2" fill="#c9a45c" stroke="none" fill-opacity=".7"/>')
svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><g fill="none" stroke="#c9a45c" stroke-width="1.4" stroke-linejoin="round">{"".join(parts)}</g></svg>'
open('/home/user/moe-suhail-hirz/public/art/rosette.svg', 'w').write(svg)
