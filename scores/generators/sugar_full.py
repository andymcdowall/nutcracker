exec(open('/mnt/project-files/nutcracker/scores/generators/sugar.py').read().split('hdr = """')[0])   # cel, pizz, bcl, bass (score bars 5-12)
R='R:2'
celL=[R]*8
# score bars 1-4: the strings' pizzicato introduction alone
introP=['R:.5 E4+B3+G3:.5 R:.5 F#4+C4+A3:.5','R:.5 G4+C#4+A#3:.5 R:.5 D#4+C4+A3:.5']*2
introB=['E3:.5 R:.5 E3:.5 R:.5']*4
# score bars 17-20 (letter A): celesta chords in a falling sequence F#7-B, E7-A minor, D7-G, then the rising arpeggio
A_R=['R:.5 E6+A#5:.25 C#6+F#5:.25 E6+A#5:.5 D#6+B5:.5','R:.5 D6+G#5:.25 B5+E5:.25 D6+G#5:.5 C6+A5:.5',
     'R:.5 C6+F#5:.25 A5+D5:.25 C6+F#5:.5 B5+G5:.5','R:.5 B5:.125 D#6:.125 F#6:.125 B6:.125 E6+B5:.5 R:.5']
A_L=['R:.5 C#5+F#4:.25 E5+A#4:.25 C#5+F#4:.5 F#5+B4:.5','R:.5 B4+E4:.25 D5+G#4:.25 B4+E4:.5 E5+A4:.5',
     'R:.5 A4+D4:.25 C5+F#4:.25 A4+D4:.5 D5+G4:.5','R:.5 B5:.125 G5:.125 E5:.125 B4:.125 G5+E5:.5 R:.5']
bars=[]
for i in range(4): bars.append((R,R,introP[i],R,introB[i]))
for i in range(8): bars.append((cel[i],R,pizz[i],bcl[i],bass[i]))
for i in range(4): bars.append((cel[i],R,pizz[i],bcl[i] if i<3 else R,bass[i]))
for i in range(4): bars.append((A_R[i],A_L[i],R,R,'R:1.5 B2>:.5' if i==3 else R))
hdr='''# Dance of the Sugar Plum Fairy (Danse de la Fee-Dragee), Op. 71 No. 14 Var. 2 / Op. 71a No. 3 - score bars 1-20
# Source: suite score pp. 48-50 (same engraving as the full ballet score pp. 451-453). Read part by part at 500 dpi, Dec 24.
# Every note is written at the pitch it SOUNDS, except the celesta, which sounds an octave above its written notes; the game plays it
# as written so it does not get shrill. The bass clarinet in B flat (treble clef) sounds a ninth lower, converted here.
#   cel  = celesta right hand (bars 5-16 the tune with its lower note in bars 5-8; bars 17-20 its chords)
#   celL = celesta left hand (bars 17-20)
#   pizz = violins I, II and violas pizzicato, the off-beat chords      bcl = the bass clarinet's run and line
#   bass = cellos and basses pizzicato on the beat
# Bars 1-4: the pizzicato introduction (E minor, then G-C#-A# and D#-C-A: bar 2 differs from bar 6). Bars 5-12: the tune.
# Bars 13-16: the tune again, as bars 5-8 (the score repeats them; the bass clarinet's run in bar 16 is left out).
# Bars 17-20 (letter A): the celesta's falling sequence of chords, F#7 to B, E7 to A minor, D7 to G, then the rising B arpeggio,
#   with the cellos' and basses' B on beat 2 of bar 20.
# Left out in bars 17-20: the winds' descending chromatic line (cor anglais, clarinets, bassoons) and the divided violins.
# Not certain: the celesta chord after the arpeggio in bar 20 (E6 B5, a third note may be missing), and the inner celesta notes in
# bars 9-16 (the tune alone is played there). The rest of the dance (bars 21 on, the cadenza and the reprise) is not done yet.
key: E minor
time: 2/4
tempo: Andante non troppo
bpm: 72
bars: score 1-20 (suite pp. 48-50)
voices: cel/bell/.075/-1 celL/bell/.05/-1 pizz/pluck/.05 bcl/triangle/.06 bass/pluck/.11
# bar | cel | celL | pizz | bcl | bass'''
lines=[hdr]+[f'{i+1:<2} | '+' | '.join(b) for i,b in enumerate(bars)]
open('/mnt/project-files/nutcracker/scores/transcribed/sugarplum.txt','w').write('\n'.join(lines)+'\n')
print(len(bars))
