src=open('/mnt/project-files/nutcracker/scores/generators/arabian_bars1-29_record.txt').read().splitlines()
head=[l for l in src if not (l[:2].strip().isdigit() and '|' in l)]
rows={int(l.split('|')[0]):[c.strip() for c in l.split('|')[1:]] for l in src if l[:2].strip().isdigit() and '|' in l}
O=rows[29][5]; R='R:1.5'; CL1='D4:1.5'; CL2='G3:1.5'
new={
30:['D5:.5 D5:1','Bb4:.5 Bb4:1',CL1,CL2,R,O],
31:['D5:.75 C5:.25 D5:.5','Bb4:.75 A4:.25 Bb4:.5',CL1,CL2,R,O],
32:['C5:.5 Bb4:1','A4:.5 G4:1',CL1,CL2,R,O],
33:['C5:1 D5:.5','A4:1 Bb4:.5',CL1,CL2,R,O],
34:[rows[27][0],rows[27][1],CL1,CL2,R,O],
35:[rows[28][0],rows[28][1],CL1,CL2,R,O],
36:[rows[29][0],rows[29][1],CL1,CL2,R,O],
37:['Bb4:.5 A4:.125 Bb4:.125 A4:.125 Bb4:.125 A4:.1 Bb4:.1 A4:.1 Bb4:.1 A4:.1','G4:.5 F#4:.125 G4:.125 F#4:.125 G4:.125 F#4:.1 G4:.1 F#4:.1 G4:.1 F#4:.1',CL1,CL2,R,O],
38:['G4:1.5','G4:.5 R:1',CL1,CL2,R,O],
39:['G4:.5 R:1',R,CL1,CL2,R,O]}
for k in range(40,48): new[k]=rows[k-35][:]          # bars 40-47 = bars 5-12, the bassoons taking the clarinets' notes
new[40][2]='D4:.5 '+new[40][2].split(' ',1)[0].replace('F4:1','R:.5 F4:.5') if False else new[40][2]
for k,v in new.items(): rows[k]=v
out=[]
for l in head:
    if l.startswith('# Source'):
        out.append('# Source: suite score pp. 65-67 (same engraving as the full ballet score pp. 331-334). Read part by part at 500 dpi, Dec 24.')
    elif l.startswith('bars:'): out.append('bars: 1-47 (suite pp. 65-67)')
    elif l.startswith('# bar |'):
        out.append('''# Bars 30-37 (p. 66, third system): the violins' theme goes on (cresc., then mf), with the quintuplet turn of bar 27 again in
#   bar 34 and a trill-like turn on B flat over F sharp in bar 37; the clarinets keep holding D and G.
# Bars 38-39 (p. 67): the violins' G held, the tambourine's roll. Bars 40-47: the answering figure of bars 5-12 again, now on the
#   bassoons (in the cl1 and cl2 voices, at the same pitch) with the cor anglais; the clarinets' last D and G are cut off in bar 40.
# Not certain: the rhythm of bar 31 (dotted 8th, 16th, 8th) and the turn in bar 37 (eight short notes read as four 32nds and a
#   quintuplet). The tambourine is left out.''')
        out.append(l)
    else: out.append(l)
out+= [f'{k:<2} | '+' | '.join(rows[k]) for k in sorted(rows)]
open('/mnt/project-files/nutcracker/scores/transcribed/arabian.txt','w').write('\n'.join(out)+'\n')
print(len(rows))
