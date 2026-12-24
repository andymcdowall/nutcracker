odd=lambda a,b,c,d: f'R:.5 {a}:.25 {b}:.25 {a}:.5 R:.5 R:.5 {c}:.25 {d}:.25'   # figure on beat 1.5, next figure starts on 3.5
even=lambda c,a,b: f'{c}:.5 R:.5 R:.5 {a}:.25 {b}:.25 {a}:.5 R:.5'             # its 8th on the downbeat, figure on 2.5
cb='R:1 E2:1 R:1'
bars=[
 (odd('G5','E5','F#5','D#5'),'G3+B3+E4:2 A3+C4+F#4:1','E3:2 E3:1',cb),
 (even('F#5','E5','C5'),'A3+C4+F#4:1 A3+C4+E4:2','E3:1 E3:2',cb),
 (odd('E5','B4','C5','A#4'),'F#3+B3+E4:2 G3+A#3+C4:1','E3:2 E3:1',cb),
 (even('C5','B4','G4'),'G3+A#3+C4:1 A3+B3:2','E3:1 E3:2',cb),
 (odd('G4','E4','G4','E4'),'E3+G3+B3:3','D3:2 C#3:1',cb),
 (even('G4','G4','E4'),'E3+G3+B3:1 E3+G3+A#3:2','C#3:1 C3:2',cb),
 (odd('G4','E4','G4','E4'),'F#3+A3+B3:2 G3+C#4+E4:1','B2:2 A#2:1',cb),
 ('G4:2 E4:.5 R:.5','G3+C#4+E4:1 F#3+A3+B3:2','A#2:1 B2:2',cb)]
hdr='''# Waltz of the Snowflakes (Valse des flocons de neige), Op. 71 No. 9
# Source: full ballet score (Broude reprint) printed pp. 220 (pdf p. 221), from the flutes' entry after rehearsal letter A
# (12th bar after A) to the held G. Not in the suite score. Read at 600 dpi, Dec 24.
#   fl  = Flutes I and II in unison ("sempre a 2"): the snowflake figure, two 16ths and an 8th (16th down a third or fourth, then
#         back), one figure every two beats, so it runs across the 3/4 bar lines: odd bars have figures on beats 1.5 and 3.5,
#         even bars an 8th on the downbeat and a figure on 2.5. The line falls G, F#, E, E, C, B, G ... and ends on a held G (f).
#   str = the strings' held chords, which change every two beats with the flute (violins I and II, violas)
#   vc  = cellos: E pedal, then the falling line D C# C B A# B in half notes and tied quarters
#   cb  = double basses pizzicato, low E on beat 2 of every bar
# Corrected from the earlier version: the rhythm (it had the second figure of each bar a beat early), the opening G-E-G (not
# A-E-A), the F#-D# figure (not F#-C#), C-A# (not C#-A#), B-G (not B-E), G-E (not G-D), and bar 8 (G half, then
# E 8th). The cellos' moving line already starts in bar 5 (the earlier version held E for 8 bars).
# Not certain: the inner string chords (this scan is a reprint; the hollow half notes were read by eye), most of all the chords of
# bars 5-8 over the moving bass.
key: E minor
time: 3/4
tempo: Tempo di valse, ma con moto
bpm: 160
bars: 8 (A+12 to A+19)
voices: fl/sine/.1 str/sine/.035 vc/triangle/.06 cb/pluck/.08
# bar | fl | str | vc | cb'''
lines=[hdr]+[f'{i+1:<2} | '+' | '.join(b) for i,b in enumerate(bars)]
open('/mnt/project-files/nutcracker/scores/transcribed/snowflakes.txt','w').write('\n'.join(lines)+'\n')
