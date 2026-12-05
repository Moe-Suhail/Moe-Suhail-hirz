# سبحة بأسلوب الهوية: حبات ذهبية متساوية على دائرة، فواصل خضراء، وشرّابة بخطوط رفيعة.
# الناتج: public/art/beads.svg
import math
cx, cy, R, N = 60, 50, 38, 33
out = []
for i in range(N):
    a = math.pi / 2 + i * 2 * math.pi / N
    x, y = cx + R * math.cos(a), cy + R * math.sin(a)
    if i == 0:
        continue
    if i % 11 == 0:
        out.append(f'<circle cx="{x:.2f}" cy="{y:.2f}" r="4.6" fill="url(#s)" stroke="#3f5f4a" stroke-width=".5"/>')
    else:
        out.append(f'<circle cx="{x:.2f}" cy="{y:.2f}" r="3.55" fill="url(#g)" stroke="#a37a35" stroke-width=".45"/>')
bx, by = cx, cy + R
tail = [f'<path d="M{bx},{by} V{by+30}" stroke="#a37a35" stroke-width="1"/>',
        f'<ellipse cx="{bx}" cy="{by+1}" rx="4.2" ry="5.4" fill="url(#s)" stroke="#3f5f4a" stroke-width=".5"/>']
y = by + 11
for k in range(2):
    tail.append(f'<circle cx="{bx}" cy="{y:.2f}" r="3.55" fill="url(#g)" stroke="#a37a35" stroke-width=".45"/>')
    y += 7.6
tail.append(f'<rect x="{bx-3.2}" y="{y-3.2:.2f}" width="6.4" height="12" rx="3.2" fill="url(#s)" stroke="#3f5f4a" stroke-width=".5"/>')
y += 10
tail.append(f'<path d="M{bx-4.2},{y+4:.2f} Q{bx-4},{y-1:.2f} {bx},{y-1:.2f} Q{bx+4},{y-1:.2f} {bx+4.2},{y+4:.2f} Z" fill="url(#g)" stroke="#a37a35" stroke-width=".45"/>')
str_ = []
for j in range(9):
    f = j / 8
    sx = bx - 3.6 + f * 7.2
    ex = bx - 8 + f * 16
    str_.append(f'<path d="M{sx:.2f},{y+4:.2f} C{sx:.2f},{y+12:.2f} {ex:.2f},{y+16:.2f} {ex:.2f},{y+24:.2f}"/>')
svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="14 6 92 150">
<defs>
<radialGradient id="g" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="#fbedc7"/><stop offset=".55" stop-color="#d9b065"/><stop offset="1" stop-color="#b08540"/></radialGradient>
<radialGradient id="s" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="#cfe0cf"/><stop offset=".55" stop-color="#7b9b83"/><stop offset="1" stop-color="#4f6f5a"/></radialGradient>
</defs>
<circle cx="{cx}" cy="{cy}" r="{R}" fill="none" stroke="#a37a35" stroke-width=".6" stroke-opacity=".6"/>
{"".join(out)}{"".join(tail)}
<g fill="none" stroke="#c49a52" stroke-width="1" stroke-linecap="round">{"".join(str_)}</g>
</svg>'''
open('/home/user/moe-suhail-hirz/public/art/beads.svg', 'w').write(svg)
