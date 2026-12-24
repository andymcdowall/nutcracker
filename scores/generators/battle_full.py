src=open('/mnt/project-files/nutcracker/scores/generators/battle_bars1-8_record.txt').read().splitlines()
isbar=lambda l: l[:2].strip().isdigit() and '|' in l and not l.startswith('#')
head=[l for l in src if not isbar(l)]
A=[[c.strip() for c in l.split('|')[1:]] for l in src if isbar(l)]
ab=' '.join(['E4+G4:.5 C5+E5:.5']*4)
fig='R:.5 B4:.25 B4:.25 B4:.5 B4:.25 B4:.25 B4:.5 D5:.5 C5:.5 D5:.5'
Al=[[fig,ab,'B3:4','E2:1 E2:1 E2:1 E2:1'],['B4:3 A4:1',ab,'G3:4','E2:1 E2:1 E2:1 E2:1']]*2
g=lambda c:' '.join([f'{c}:.5 {c}:.25 {c}:.25']*4)
turn='B2:.25 C3:.25 B2:.25 C3:.25 B2:.5 R:.5 D3:.25 E3:.25 D3:.25 E3:.25 D3:.5 R:.5'
fan='D5:.5 A4:.5 D5:.25 D5:.25 D5:.5 D5:.5 A4:.5 D5:1'; fanU='A5:.5 E5:.5 A5:.25 A5:.25 A5:.5 A5:.5 E5:.5 A5:1'
pk='R:3 R:.25 D5:.25 D5:.25 D5:.25'
B=[[pk,'R:4','R:4',g('F2+A2')],[fan,fanU,turn,g('F2+A2')],['D5:.5 R:3.5','A5:.5 R:3.5','R:4',g('F2+A3')],[fan,fanU,turn,g('F2+A2')]]
bars=Al+A+B
out=[]
for l in head:
    if l.startswith('bars:'): out.append('bars: 16 (p. 172 both systems, the letter A bars played twice, then p. 174 "La bataille" bars 1-4)')
    elif l.startswith('# Source'): out.append('# Source: full ballet score printed pp. 172 and 174 (Pochissimo piu mosso, quarter = 152). Not in the suite score.')
    elif l.startswith('# What changed'):
        out.append('''# Bars 1-4 (p. 172, first system, "the rabbits beat the alarm"): the oboes' drumming figure on B (16th rest, B B, B, B B,
#   B D C D), then a held B and A, over the violins' after-beats (E G, then C E) and the bassoons; the clarinets' and the
#   bassoons' moving 16ths in bars 2 and 4 are left out. Bars 5-12: letter A (below), played twice as before.
# Bars 13-16 (p. 174, "La bataille"): the gallop starts in the cellos and basses (8th and two 16ths, on A and F: D minor),
#   the oboes' fanfare D A, D D D, D A D with a fifth above (A E), and the bassoons' turns B C, D E. Not certain: the
#   bassoons' C (no sharp seen), the cellos and basses' octave in bar 15, the drumming figure's rhythm in bars 1 and 3.
#   The tutti of p. 173 (piccolo and flutes' runs) and the rest of the battle are not done yet.''')
        out.append(l)
    else: out.append(l)
out+= [f'{i+1:<2} | '+' | '.join(b) for i,b in enumerate(bars)]
open('/mnt/project-files/nutcracker/scores/transcribed/battlescene.txt','w').write('\n'.join(out)+'\n')
