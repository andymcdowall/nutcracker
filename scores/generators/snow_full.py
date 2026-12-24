src=open('/mnt/project-files/nutcracker/scores/generators/snow.py').read()
exec(src.split("hdr='''")[0])            # bars 1-8 (A+12 to A+19), as checked: (fl, str, vc, cb)
R='R:3'
A=[(fl,s,v,c,R,R) for fl,s,v,c in bars]
o=lambda *ns: ' '.join(f'{n}+{n[:-1]}{int(n[-1])-1}:.5' for n in ns)     # winds' 8ths, flutes with the bassoons an octave below
units=[('D5:.5 R:.5 '+o('D4','E4','D4','E4'), 'B5+F#5+B4+B3:.5 R:1.5 A5+F#5+A4+B3:.5 R:.5'),
       (o('F#4','G4','E4','F#4','E4','F#4'),   'D6+A5+D5+D4:.5 R:1.5 C6+A5+C5+D4:.5 R:.5'),
       (o('G4','A4','F#4','G4','F#4','G4'),    'B5+D5+B4+G3:.5 R:1.5 D6+B5+D5+E4:.5 R:.5'),
       (o('A#4','B4','A#4','B4','F#5','E5'),   'F#5+D5+F#4+G3:.5 R:1.5 G5+B4+G4+E3:.5 R:.5')]
W=[(f,R,R,'R:1 D2:1 D2:1',p,R) for _ in range(4) for f,p in units]
W.append(('D5:.5 R:2.5',R,R,'D2:.5 R:2.5','D6+A5+D5+D4:.5 R:2.5',R))
mel=[('A3','G3'),('F#3','G3'),('F#3','E3'),('D#3','F#3'),('A3','G3'),('F#3','G3'),('F#3','E3')]
pz=['E4:.5 R:.5 F#4:.5 R:.5 E4:.5 R:.5','A4:.5 R:.5 E5:.5 R:.5 E4:.5 R:.5','A4:.5 R:.5 B4:.5 R:.5 A4:.5 R:.5',
    'B4:.5 R:.5 B5:.5 R:.5 B4:.5 R:.5','E4:.5 R:.5 F#4:.5 R:.5 E4:.5 R:.5','A4:.5 R:.5 E5:.5 R:.5 E4:.5 R:.5',
    'A4+C5:.5 R:.5 B4:.5 R:.5 A4+C5:.5 R:.5','B4:.5 R:2.5']
ce=' '.join(['C3+E3:.5']*6)
ost=[ce,ce,ce,' '.join(['B2+F#3:.5']*4+['B2+D#3:.5']*2),ce,ce,ce,'B2+F#3:.5 R:2.5']
C=[]
for i in range(8):
    if i<7: v=f'{mel[i][0]}:2 {mel[i][1]}:1'; c=f'{mel[i][0]}:1 R:1 {mel[i][1]}:1'; f=R
    else: v='D#3:.5 R:2.5'; c='D#3:.5 R:2.5'; f='B3:.25 D#4:.25 F#4:.25 B4:.25 D#5:.25 F#5:.25 B5:.5 R:1'
    C.append((f,R,v,c,pz[i],ost[i]))
allb=A+W+C+C+[(fl,s_,v,c,R,R) for fl,s_,v,c in bars]
hdr=src.split("hdr='''")[1].split("'''")[0]
hdr=hdr.replace('# Source: full ballet score (Broude reprint) printed pp. 220 (pdf p. 221), from the flutes\' entry after rehearsal letter A\n# (12th bar after A) to the held G. Not in the suite score. Read at 600 dpi, Dec 24.',
'''# Source: full ballet score (Broude reprint), printed pp. 220-226 (pdf pp. 221-227). Not in the suite score. Read at 600 dpi, Dec 24.
# Form here: bars 1-8 = A+12 to A+19 (the flutes' snowflake figure); bars 9-24 = the woodwinds' running 8ths (printed pp. 222-223:
# flutes, clarinets in A, bass clarinet and bassoons, the 4-bar phrase played four times over a D pedal, with the strings and
# harps plucking a chord on beats 1 and 3); bar 25 = the D chord that ends it; bars 26-41 = letter C (pp. 224-226), played
# twice as printed: a low espressivo tune A G, F# G, F# E, D# F# over the violas' E and cellos' C in running 8ths (C-E-F#,
# a chord that resolves to B major in bar 4), violins plucking, and the basses doubling the tune pizzicato.
# Bars 42-49 (letter D, p. 227): the snowflake figure comes back, now in the violins (G E G, F sharp ..., F sharp E C E,
#   E B E, C A ...: checked against bars 1-8), so bars 1-8 are repeated; the flutes' new triplet figure above it is left out.''')
hdr=hdr.replace('bars: 8 (A+12 to A+19)','bars: 49 (A+12 to A+19, pp. 222-226, then letter D on p. 227)')
hdr=hdr.replace('voices: fl/sine/.1 str/sine/.035 vc/triangle/.06 cb/pluck/.08','voices: fl/sine/.1 str/sine/.035 vc/triangle/.06 cb/pluck/.08 pz/pluck/.045 ost/triangle/.035')
hdr=hdr.replace('# bar | fl | str | vc | cb','''#   bars 9-25: fl = the woodwinds' 8ths (flutes with the bassoons an octave lower); pz = the pizzicato chords; cb = D on beats 2-3
#   bars 26-41: vc = the espressivo tune; cb = the basses' pizzicato on beats 1 and 3; pz = violins pizzicato; ost = violas
#   (E) and cellos (C, then B in bar 4) in 8ths; fl = the harps' rising B major arpeggio in the 8th bar of the phrase.
# Left out in bars 26-41: the flutes' and clarinets' grace-note figures and a held wind note. Not certain: the violin chords
# in letter C (only the top line is played), the harps' arpeggio notes in bar 33 and 41, and bar 33 and 41's 8ths.
# bar | fl | str | vc | cb | pz | ost''')
lines=[hdr.rstrip()]+[f'{i+1:<2} | '+' | '.join(b) for i,b in enumerate(allb)]
open('/mnt/project-files/nutcracker/scores/transcribed/snowflakes.txt','w').write('\n'.join(lines)+'\n')
print(len(allb))
