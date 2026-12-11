"""Generira prototype/assets/soko-logo-{dark,light}.svg: SOKO, oba "O" su sretne sokolove oči (gledaju prema K).
Slova (S, O, K) su krivulje iz oko-soko-logo-*.svg (Montserrat Black)."""
import re, pathlib
A = pathlib.Path(__file__).resolve().parent.parent / 'prototype' / 'assets'

def eye(tx, smjer):
    # smjer +1 = pogled udesno, -1 = ulijevo; koordinate stakla O-a (središte 424,366)
    px = 424 + 36 * smjer
    return (f'<g transform="translate({tx} 0)">'
            f'<ellipse cx="424" cy="366" rx="178" ry="196" fill="#F0B64E"/>'
            f'<circle cx="{px}" cy="378" r="76" fill="#182454"/>'
            f'<circle cx="{px - 22 * smjer}" cy="350" r="21" fill="#FFFFFF"/>')

def lid(tx, fill, smjer):
    # gornji kapak spušten prema nosu: odlučan, ali ne ljutit pogled
    lo, hi = (232, 300) if smjer > 0 else (300, 232)
    return (f'<g transform="translate({tx} 0)" clip-path="url(#e1)"><polygon points="244,150 604,150 604,{hi} 244,{lo}" fill="{fill}"/></g>')

for v in ('dark', 'light'):
    s = (A / f'oko-soko-logo-{v}.svg').read_text()
    fill = re.search(r'<g fill="([^"]*)">', s).group(1)
    defs = re.search(r'<defs>.*?</defs>', s).group(0)
    defs = re.sub(r'<clipPath id="e2">.*?</clipPath>', '', defs)
    defs = re.sub(r'<clipPath id="b">.*?</clipPath>', '', defs)
    k = s.index('<path transform="translate(2795.0')
    rest = s[k:]
    sp = rest.index('<path transform="translate(3480.0'); kp = rest.index('<path transform="translate(4356.0')
    kend = rest.index('/>', kp) + 2
    S = rest[:sp]; O = rest[sp:kp]; K = rest[kp:kend]
    O2 = O.replace('translate(3480.0 716)', 'translate(5176.0 716)')
    body = (S + eye(3480, 1) + '</g>' + O + lid(3480, fill, 1) + K + eye(5176, -1) + '</g>' + O2 + lid(5176, fill, -1))
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="2780 -2 3240 736" role="img" aria-label="Soko">'
           f'<title>Soko</title>{defs}<g fill="{fill}">{body}</g></svg>')
    svg = svg.replace('</g></g>', '</g></g>')
    (A / f'soko-logo-{v}.svg').write_text(svg)
