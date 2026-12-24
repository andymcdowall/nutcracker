src=open('/mnt/project-files/nutcracker/scores/generators/broken_bars1-8_record.txt').read().splitlines()
isbar=lambda l: l[:2].strip().isdigit() and '|' in l and not l.startswith('#')
head=[l for l in src if not isbar(l)]
rows={int(l.split('|')[0]):[c.strip() for c in l.split('|')[1:]] for l in src if isbar(l)}
rk=rows[1][1]; cl=rows[1][2]; bs=rows[1][3]
T={9:'F6:.5 F6:.5 Eb6:1',10:'Db6:.75 Bb5:.25 R:.5 Ab5:.5',11:'F6:.5 F6:.5 Eb6:.75 Db6:.25',
   12:'Db6:1 Db6:.25 C6:.25 Bb5:.25 Ab5:.25',13:'F6:.5 F6:.5 Eb6:.75 Db6:.25',14:'Db6:.75 Bb5:.25 R:.5 Ab5:.5',
   15:'F6:.3333 F6:.3333 F6:.3334 Eb6:.5 Eb6:.1667 F6:.1667 Eb6:.1666',16:'Db6:.75 Bb5:.25 Ab5:.75 F5:.25'}
for k,t in T.items(): rows[k]=[t,rk,cl,bs]
rows[16]=[T[16],'R:.25 Ab4:.25 G4:.25 Ab4:.25 Db5:.5 R:.5','F5+Db5:1 F5+Db5:.5 R:.5','F4+Db4:1 F4+Db4:.5 R:.5']
rkF='R:.25 C4:.25 B3:.25 C4:.25 R:.25 C4:.25 B3:.25 C4:.25'; v2='F4+A4:1 E4+Bb4:1'; va='A3+C4:1 C3+G3:1'
import re
NAMES=['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B']; IDX={'C':0,'C#':1,'Db':1,'D':2,'D#':3,'Eb':3,'E':4,'F':5,'F#':6,'Gb':6,'G':7,'G#':8,'Ab':8,'A':9,'A#':10,'Bb':10,'B':11}
def tr(col,d):
    def one(t):
        n,du=t.split(':'); 
        if n=='R': return t
        m=re.match(r'([A-G][b#]?)(-?\d)',n); v=IDX[m.group(1)]+12*int(m.group(2))+d
        return f'{NAMES[v%12]}{v//12}:{du}'
    return ' '.join(one(t) for t in col.split())
FIX={20:'C5:1 C5:.5 B4:.1667 C5:.1667 D5:.1666',24:'C5:1 C5:.5 B4:.1667 C5:.1667 D5:.1666'}
for k in range(1,17):                 # the strings' return: the flute's bars 1-16 a major third higher and an octave lower
    t=FIX.get(k+16) or tr(rows[k][0],-8).replace('A#','Bb')
    last=(k==16)
    rows[k+16]=[t, 'R:.25 C4:.25 B3:.25 C4:.25 F4:.5 R:.5' if last else rkF, 'F4+A4:1 F4+A4:.5 R:.5' if last else v2, 'A3+C4:1 A3+C4:.5 R:.5' if last else va]
out=[]
for l in head:
    if l.startswith('bars:'): out.append('bars: 32 (pp. 128-131)')
    elif l.startswith('# What changed'):
        out.append('''# Bars 9-16 (p. 128 second system bars 4-6, p. 129 first system): the flute climbs to F6 (F F E flat, then D flat B flat ... A flat)
#   over the same rocking; bar 16 ends on D flat before Fritz's drums and trumpets break in (Piu mosso, left out here).
# Bars 17-32 (pp. 130-131, Tempo I): the lullaby comes back on the strings a major third higher (and an octave lower), in F:
#   Violins I (divisi) play the flute's bars 1-16 transposed (C-D with its turns, then A A G, F D C ...: checked note by note on
#   p. 130 and by eye on p. 131) over their own rocking C B C (rock voice), Violins II hold F A to E B flat (clar voice),
#   violas below (bsn voice). Bars 17-18 (two bars on p. 130's first system) were checked by eye only.
# Not certain: bar 12's 16ths (read as D flat C B flat A flat), the last 16th of bars 13 and 15, and the violas' notes in bars
#   17-22 (taken as A C, then C G).''')
        out.append(l)
    else: out.append(l)
out+= [f'{k:<2} | '+' | '.join(rows[k]) for k in sorted(rows)]
open('/mnt/project-files/nutcracker/scores/transcribed/broken.txt','w').write('\n'.join(out)+'\n')
print(len(rows))
