src=open('/mnt/project-files/nutcracker/scores/generators/flowers.py').read()
exec(src.split("hdr='''")[0])          # A: bars 1-16 from letter A, as checked: (hn, hnlo, pz, cl, st, bs)
R3='R:3'
A=[b+(R3,) for b in bars]               # add fl voice
ab=lambda c:f'R:1 {c}:1 {c}:1'
# letter B (pp. 91-92): violins I tune (cl voice), violins II / violas / cellos (st), horns' after-beats (hnlo), basses (bs),
# flutes' ff flourish in bars 4, 8, 12 (fl). Tune: half note then a quarter, one per bar, three bars then a bar for the flutes.
V1=['E5:2 C#5:1','D5:2 B4:1','C#5:2 G4:1',R3,'G5:2 D5:1','F#5:2 C#5:1','E5:2 A4:1',R3,'E5:2 C#5:1','D5:2 B4:1','C#5:2 G4:1',R3]
ST=['C#5+E4+C#4:2 A4+C#4+A3:1','B4+D4+B3:2 D4+B3+D3:1','A4+C#4+B3:2 E4+G3+E3:1',R3,
    'D5+G4+D4:2 G4+D4+G3:1','C#5+F#4+C#4:2 C#4+E3:1','C#5+E4+C#4:2 F#4+A3+F#3:1',R3,
    'C#5+E4+C#4:2 A4+C#4+A3:1','B4+D4+B3:2 D4+B3+D3:1','A4+C#4+B3:2 E4+G3+E3:1',R3]
HN=[ab('F#3+A3+F#4+A4'),ab('F#3+A3+F#4+A4'),ab('E3+G3+E4+G4'),ab('E3+G3+E4+G4'),ab('D3+G3+D4+G4'),ab('G3+A3+G4+A4'),
    ab('F#3+A3+F#4+A4'),ab('D3+A3+D4+A4'),ab('F#3+A3+F#4+A4'),ab('F#3+A3+F#4+A4'),ab('E3+G3+E4+G4'),ab('E3+G3+E4+G4')]
BS=['D2:1 R:2','A1:1 R:2','E2:1 R:2','A1:3','B1:1 R:2','A1:1 R:2','D2:1 R:2','A1:3','D2:1 R:2','A1:1 R:2','E2:1 R:2','A1:3']
q=lambda a,b:' '.join(f'{x}:.2' for x in (a,b,a,b,a))
FL={3:q('C#6','D6')+' C6:1 C#6:.5 R:.5', 7:q('D6','E6')+' C#6:1 D6:.5 R:.5', 11:q('C#6','D6')+' C6:1 C#6:.5 R:.5'}
FL={k:v.replace(' C6:1',' C6:.5 R:.5').replace(' C#6:1',' C#6:.5 R:.5') for k,v in FL.items()}
B=[(R3,HN[i],R3,V1[i],ST[i],BS[i],FL.get(i,R3)) for i in range(12)]
# first ending (4 bars): over the basses' rising A# B C C#, then the strings' run back to the horns' tune
E1=[(R3,ab('D3+G3+D4+G4'),R3,'G5:2 D5:1','D5+A4+D4:2 D4+G4+G3:1','A#1:1 R:2',R3),
    (R3,ab('D#3+G3+D#4+G4'),R3,'G5:2 D#5:1','D#5+A4+D#4:2 D4+G4+G3:1','B1:1 R:2',R3),
    (R3,ab('E3+G3+E4+G4'),R3,'G5:2 E5:1','E5+A4+E4:2 E4+G4+G3:1','C2:1 R:2',R3),
    (R3,'E3+G3+E4+G4:.5 R:2.5',R3,'A5:.5 A4:.5 B4:.5 C#5:.5 D5:.5 E5:.5','E5+A4+G4+E3:.5 G4:.5 A4:.5 B4:.5 C#5:.5 D5:.5','C#2:.5 R:2.5',R3)]
# second ending (4 bars): D/F#, F major, E (the cadence), A
E2=[(R3,ab('A3+A4'),R3,'B5:2 A5:1','A5+C#5+D4:2 B4+A4+B3:1','F#1:1 R:2',R3),
    (R3,ab('A3+A4'),R3,'B5:2 A5:1','A5+C5+D4:2 C5+A4+C4:1','F1:1 R:2',R3),
    (R3,'A3+A4:.5 R:1.5 B3+B4:.5 R:.5',R3,'E6:.5 R:.5 E5:.5 F5:.5 G5:.5 G#5:.5','C#5+A4:.5 R:.5 E4:.5 F4:.5 G4:.5 G#4:.5','E1:.5 R:1.5 E1:.5 R:.5',R3),
    (R3,'A3+A4:.5 R:2.5',R3,'A5:.5 R:2.5','A4+C#5+E5:.5 R:2.5','A1:.5 R:2.5',R3)]
allb=A+B+E1+A+B+E2
hdr=src.split("hdr='''")[1].split("'''")[0]
hdr=hdr.replace('# Source: suite score p. 90 (rehearsal letter A, the main waltz theme; same engraving as the full ballet score). Read part by part\n# at 500 dpi, Dec 24.',
'''# Source: suite score pp. 90-92 (letter A, the main waltz theme, and letter B; same engraving as the full ballet score). Read
# part by part at 500 dpi, Dec 24. The score repeats A and B (repeat signs, first and second endings); both times are written out:
# bars 1-16 = A, 17-28 = B, 29-32 = first ending, 33-48 = A again, 49-60 = B again, 61-64 = second ending.''')
hdr=hdr.replace('bars: 1-16 (from letter A, suite p. 90)','bars: 64 (letter A and B with the printed repeat, suite pp. 90-92)')
hdr=hdr.replace('voices: hn/brass/.045 hnlo/brass/.025 pz/pluck/.05 cl/triangle/.085 st/sine/.03 bs/triangle/.07',
                'voices: hn/brass/.045 hnlo/brass/.025 pz/pluck/.05 cl/triangle/.085 st/sine/.03 bs/triangle/.07 fl/sine/.05')
hdr=hdr.replace('# bar | hn | hnlo | pz | cl | st | bs','''# Letter B (bars 17-32): cl = violins I, the broad tune E-C#, D-B, C#-G (half note, quarter), G-D, F#-C#, E-A; st = violins II,
#   violas and cellos under it; hnlo = the horns' after-beats (F# A, then G E, ...); bs = the basses on the downbeat (D A E A,
#   B A D A); fl = the flutes' ff flourish in every fourth bar (a five-note turn C#-D, then B#, C#; over D/A it is D-E, C#, D).
# First ending: the basses rise A# B C C# under the violins' held G (G minor over B flat, B augmented, C, A7) and the strings run
#   up into the horns' tune. Second ending: D over F#, F major, the E chord with the violins' run E F G G#, and A.
# Left out in B: the oboes', clarinets' and bassoons' 8ths in the flourish bars, the trombones' held notes. Not certain: the
#   violas' and cellos' half notes (hollow heads, read by eye), the flourish's fifth note in bars 20 and 28, the second ending's
#   inner parts and the strings' falling 8ths in its last bar (left out).
# bar | hn | hnlo | pz | cl | st | bs | fl''')
lines=[hdr.rstrip()]+[f'{i+1:<2} | '+' | '.join(b) for i,b in enumerate(allb)]
open('/mnt/project-files/nutcracker/scores/transcribed/flowers.txt','w').write('\n'.join(lines)+'\n')
print(len(allb))
