R3='R:3'
ab=lambda c:f'R:1 {c}:1 {c}:1'   # after-beats
hn={1:'A3:1 D4:1 F#4:1',2:'G4:2 G4:.75 F#4:.25',3:'F#4:3',4:'F#4:3',5:'A3:1 D4:1 F#4:1',6:'G4:1 F#4:1.75 E4:.25',7:'A4:2 D4:1'}
lo={1:'D3+F#3:1 F#3+A3:1 A3+D4:1',2:'Bb3+C#4+E4:2.75 A3+D4:.25',3:'A3+D4:3',4:'A3+D4:3',5:'D3+F#3:1 F#3+A3:1 A3+D4:1',
    6:'Bb3+C#4+E4:1 G3+C#4:2',7:'F#3+A3+D4:2 F#3+A3:1'}
pz={i:'D3:1 D3+F#3+A3:1 D3+F#3+A3:1' for i in (1,3,4,5,7)}
pz[2]=pz[6]='D3:1 D3+E3+G3+Bb3:1 D3+E3+G3+Bb3:1'
cl={8:'R:1 D4:.5 E4:.5 F#4:.5 G#4:.5',9:'A4:.5 B4:.5 G#4:.5 B4:.5 A4:.5 R:.5',10:'R:1 G4:.5 G#4:.5 A4:.5 B4:.5',
    11:'C#5:.5 D5:.5 C5:.5 D5:.5 C#5:.5 R:.5',12:'R:1 C5:.5 C#5:.5 D#5:.5 F5:.5',13:'F#5:.5 G#5:.5 A5:.5 F5:.5 G#5:.5 F#5:.5',
    14:'A5:.5 F5:.5 G#5:.5 F#5:.5 A5:.5 F#5:.5',15:'A5:.5 F#5:.5 A5:.5 F#5:.5 A5:.5 F5:.5',16:'F#5:.5 R:2.5'}
st={8:ab('F#3+A3+C#4'),9:ab('F#3+A3+C#4'),10:ab('F3+B3+C#4'),11:ab('F#3+A3+C#4'),12:ab('D#3+G#3+C4'),13:'R:1 F#3+A3+C#4:2',
    14:'R:1 F#3+A3+B3:2',15:'R:1 F3+G#3+B3:1 F3+G#3+C#4:1',16:'F#3+A3+C#4:.5 R:.5 A4:.5 B4:.25 C#5:.25 D5:.5 E5:.5'}
bs={i:'D2:1 R:2' for i in range(1,8)}
bs.update({8:'D3:3',9:'C#3:3',10:'B2:3',11:'A2:3',12:'G#2:3',13:'F#2:2 E2:1',14:'E2:1 D2:2',15:'C#2:3',16:'F#2:.5 R:2.5'})
bars=[(hn.get(i,R3),lo.get(i,R3),pz.get(i,R3),cl.get(i,R3),st.get(i,R3),bs[i]) for i in range(1,17)]
hdr='''# Waltz of the Flowers (Valse des fleurs), Op. 71 No. 13 / Op. 71a No. 8
# Source: suite score p. 90 (rehearsal letter A, the main waltz theme; same engraving as the full ballet score). Read part by part
# at 500 dpi, Dec 24. All notes at sounding pitch: horns in F sound a fifth lower, clarinets in A a minor third lower, double
# basses an octave lower. (E sharp is written F and B sharp C below, as the generator spells by pitch.)
#   hn   = Horn I, the tune of bars 1-7        hnlo = Horns II-IV under it (the horn quartet's chords)
#   pz   = violas and cellos, bars 1-7: the cellos' D on the beat, then the after-beat chords (D major; bars 2 and 6 the diminished
#          chord with B flat, G and E)
#   cl   = Clarinet I, the tune of bars 8-16    st = violins and violas, the after-beat chords of bars 8-15 and the run in bar 16
#   bs   = double basses with the cellos: low D on the beat (bars 1-7), then the falling bass line D C# B A G# F# E D C# F#
# Corrected from the earlier version: horn tune bar 1 is A D F# (it had C for D), bars 3-4 hold F# over D major (they had E over
# A7); clarinet bar 14 starts on A and has G# third (was F#, A), bar 15 starts A F# (was F# F#).
# Not certain: horns II-IV in bar 6 beats 2-3, the after-beat chords of bars 12-15 (read from faint heads, spelled to fit the bass),
# and the rhythm of the violins' run in bar 16.
key: D major
time: 3/4
tempo: Tempo di valse
bpm: 168
bars: 1-16 (from letter A, suite p. 90)
voices: hn/brass/.045 hnlo/brass/.025 pz/pluck/.05 cl/triangle/.085 st/sine/.03 bs/triangle/.07
# bar | hn | hnlo | pz | cl | st | bs'''
lines=[hdr]+[f'{i+1:<2} | '+' | '.join(b) for i,b in enumerate(bars)]
open('/mnt/project-files/nutcracker/scores/transcribed/flowers.txt','w').write('\n'.join(lines)+'\n')
