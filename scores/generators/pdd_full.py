src=open('/mnt/project-files/nutcracker/scores/generators/pdd_bars1-4_record.txt').read().splitlines()
isbar=lambda l: l[:2].strip().isdigit() and '|' in l and not l.startswith('#')
head=[l for l in src if not isbar(l)]
rows={int(l.split('|')[0]):[c.strip() for c in l.split('|')[1:]] for l in src if isbar(l)}
Em='E3+G3+B3+E4'; Am='E3+A3+C4+E4'
rows[5]=['E4:1 E4:.5 D4:.5 C4:.5 B3:1 A3:.25 G3:.25','A2+E3+A3+C4:1 A2+E3+A3+C4:1 B2+F#3+A3+D#4:1 B2+F#3+A3+D#4:1',
         'A3+C4+E4:.5 R:1.5 B3+D#4+F#3:.5 R:1.5','A1+A2:.5 R:1.5 B1+B2:.5 R:1.5']
rows[6]=['E3:1.5 R:.5 R:1 A3:.5 G3:.5',f'{Em}:1 {Em}:1 {Am}:1 {Am}:1','G3+B3+E4:.5 R:1.5 A3+C4+E4:.5 R:1.5','E2:.5 R:1.5 E2:.5 R:1.5']
rows[7]=['E3:.75 F#3:.25 E3:1 R:1 A3:.5 G3:.5',f'{Em}:1 {Em}:1 {Am}:1 {Am}:1','G3+B3+E4:.5 R:1.5 A3+C4+E4:.5 R:1.5','E2:.5 R:1.5 E2:.5 R:1.5']
rows[8]=['E3:.75 F#3:.25 E3:2.5 G3:.1667 B3:.1667 E4:.1666',f'{Em}:1 {Em}:1 B2+E3+G3+B3:1 B2+E3+G3+B3:1','G3+B3+E4:.5 R:1.5 G3+B3+E4:.5 R:1.5','E2:.5 R:1.5 B1:.5 R:1.5']
out=[]
for l in head:
    if l.startswith('bars:'): out.append('bars: 8 (printed pp. 419-420, bars 2-9)')
    elif l.startswith('# Source'): out.append(l.replace('bars 2-5','bars 2-9 (p. 419 bars 2-6 and p. 420 bars 1-3)'))
    elif l.startswith('# Not certain'):
        out.append('''# Bars 5-8: bar 5 (ff) is the falling scale again from E (E, E D, C B, A G) over A minor to B7 (basses divisi A, then B);
#   bars 6-8 (mf) are the cellos' answer over an E pedal: E, then A G, E (dotted) F sharp E, A G, E F sharp E and a rising
#   triplet G B E, with the upper strings plucking E minor and A minor (over E) on beats 1 and 3.
# Not certain in bars 5-8: the violas' notes and the beat-3 chord of bar 8 (taken as E minor over B), the harp chords (follow
#   the strings). The second phrase (cellos ff from B, then letter A) is not done yet.''')
        out.append(l)
    else: out.append(l)
out+= [f'{k:<2} | '+' | '.join(rows[k]) for k in sorted(rows)]
open('/mnt/project-files/nutcracker/scores/transcribed/pasdedeux.txt','w').write('\n'.join(out)+'\n')
