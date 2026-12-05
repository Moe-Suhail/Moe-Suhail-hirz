# يرسم السبحة المستخدمة في بطاقة الرئيسية: public/art/beads.svg
import math
cx, cy, R = 60, 52, 44
tilt = math.radians(-18)
N = 33
beads = []
for i in range(N):
    t = math.radians(90) + i * 2 * math.pi / N  # i=0 at bottom
    x0, y0 = R * math.cos(t), R * 0.6 * math.sin(t)
    x = cx + x0 * math.cos(tilt) - y0 * math.sin(tilt)
    y = cy + x0 * math.sin(tilt) + y0 * math.cos(tilt)
    depth = math.sin(t)  # 1 front (bottom), -1 back (top)
    r = 4.6 + 0.7 * depth
    sep = i % 11 == 0 and i != 0
    beads.append((depth, x, y, r, sep, i == 0))
beads.sort()
out = []
for depth, x, y, r, sep, head in beads:
    if head:
        continue
    fill = "url(#bs)" if sep else ("url(#bf)" if depth > -0.2 else "url(#bb)")
    if sep:
        out.append(f'<ellipse cx="{x:.2f}" cy="{y:.2f}" rx="{r*0.75:.2f}" ry="{r*1.1:.2f}" fill="{fill}" transform="rotate({math.degrees(tilt)+90:.0f} {x:.2f} {y:.2f})"/>')
    else:
        out.append(f'<circle cx="{x:.2f}" cy="{y:.2f}" r="{r:.2f}" fill="{fill}"/>')
# bottom point
hb = [b for b in beads if b[5]][0]
hx, hy = hb[1], hb[2]
tail = []
tail.append(f'<ellipse cx="{hx:.2f}" cy="{hy+3:.2f}" rx="4.6" ry="6.4" fill="url(#bs)"/>')
y = hy + 12
for k in range(3):
    tail.append(f'<circle cx="{hx-0.6*k:.2f}" cy="{y:.2f}" r="4.4" fill="url(#bf)"/>')
    y += 8.4
# imam bead (long)
tail.append(f'<rect x="{hx-3.6-1.8:.2f}" y="{y-3:.2f}" width="7.2" height="14" rx="3.6" fill="url(#bs)"/>')
y += 12
# cap
tail.append(f'<path d="M{hx-6.4:.2f},{y+5:.2f} Q{hx-6:.2f},{y-1:.2f} {hx-1.8:.2f},{y-1:.2f} Q{hx+2.6:.2f},{y-1:.2f} {hx+2.8:.2f},{y+5:.2f} Z" fill="url(#bs)"/>')
# strands
strands = []
for j in range(13):
    f = j / 12
    sx = hx - 6 + f * 8.8
    ex = hx - 11 + f * 18 + math.sin(j * 1.7) * 0.8
    ey = y + 30 + math.cos(j * 2.3) * 1.6
    strands.append(f'<path d="M{sx:.2f},{y+5:.2f} Q{(sx+ex)/2 + (f-0.5)*1.5:.2f},{y+18:.2f} {ex:.2f},{ey:.2f}" />')
svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="8 16 104 160">
<defs>
<radialGradient id="bf" cx=".34" cy=".3" r=".8"><stop offset="0" stop-color="#fff3cf"/><stop offset=".35" stop-color="#e2bb6c"/><stop offset=".8" stop-color="#a7772e"/><stop offset="1" stop-color="#7d5620"/></radialGradient>
<radialGradient id="bb" cx=".34" cy=".3" r=".8"><stop offset="0" stop-color="#e8cf96"/><stop offset=".45" stop-color="#bf9447"/><stop offset="1" stop-color="#6f4b1b"/></radialGradient>
<radialGradient id="bs" cx=".35" cy=".25" r=".85"><stop offset="0" stop-color="#e9f0e6"/><stop offset=".4" stop-color="#7f9e86"/><stop offset="1" stop-color="#3d5c48"/></radialGradient>
<linearGradient id="tz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5e7f68"/><stop offset="1" stop-color="#3f5f4a"/></linearGradient>
<filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="1.2" stdDeviation="1.1" flood-color="#5a4320" flood-opacity=".28"/></filter>
</defs>
<g filter="url(#sh)">
{"".join(out)}
{"".join(tail)}
<g fill="none" stroke="url(#tz)" stroke-width="1.15" stroke-linecap="round">{"".join(strands)}</g>
</g>
</svg>'''
open('/home/user/moe-suhail-hirz/public/art/beads.svg', 'w').write(svg)
print('ok')
