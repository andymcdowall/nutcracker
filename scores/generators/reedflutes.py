q=lambda *ns: ' '.join(f'{n}:.25' for n in ns)
R='R:2'
fl12={3:q('D5+A4','C#5+G4','D5+A4','C#5+G4')+' D5+A4:.5 C#5+G4:.5',
      4:'E5+A4:.5 D5+A4:.125 F#5+D5:.125 A5+F#5:.125 D6+A5:.125 F#6+D6:1',
      5:q('G6+D6','F#6+C#6','G6+D6','F#6+C#6','E6+C#6','D6+A5','A5+F#5','F#5+D5'),
      6:'D5+Bb4>:1 D6+B5:1',
      7:q('B5+G5','B4+G4','B4+G4','B4+G4')+' B4+G#4:.5 A4+F#4:.5',
      8:q('B5+G5','B4+G4','B4+G4','B4+G4')+' B4+G4:.5 A4+F#4:.5',
      9:q('D6+Bb5','D5+Bb4','D5+Bb4','D5+Bb4','D5+B4','C#5+B4','E5+B4','D5+B4'),
      10:q('D5+G4','C#5+G4','B4+G4','A4+G4')+' G6+E6>:.5 E6+C#6:.125 C#6+A5:.125 G5+E5:.125 E5+C#5:.125'}
fl3={3:q('F#4','E4','F#4','E4')+' F#4:.5 E4:.5',4:'G4:.5 F#4:.125 A4:.125 D5:.125 F#5:.125 A5:1',
     5:q('B5','A5','B5','A5','G5','F#5','D5','A4'),6:'G4>:1 G5:1',
     7:q('E5','E4','E4','E4')+' E#4:.5 F#4:.5',8:q('C#5','C#4','C#4','C#4')+' D4:.5 D4:.5',
     9:q('E5','E4','E4','E4','E4','E4','E4','E4'),10:q('E4','E4','C#4','C#4')+' C#6>:.5 G5:.125 E5:.125 C#5:.125 G4:.125',
     16:q('G5','G4','G4','G4')+' F##4:.5 A4:.5',17:q('B5','B4','B4','B4','B4','C#5','B4','C#5'),
     18:q('C#5','D5','C#5','D5','C#5','D5','C#5','D5')}
for k in (11,12,13,14): fl12[k]=fl12[k-8]; fl3[k]=fl3[k-8]
fl12[15]=fl12[7]; fl3[15]=fl3[7]
e=lambda a,b,c,d: f'{a}:.5 {b}:.5 {c}:.5 {d}:.5'
off=lambda a,b: f'R:.5 {a}:.5 R:.5 {b}:.5'
on=lambda a,b: f'{a}:.5 R:.5 {b}:.5 R:.5'
vc={**{k:e('D3','A2','A2','A2') for k in (1,2,3,4,5,11,12,13)},6:e('E3','E3','A2','A2'),14:e('E3','E3','A2','A2'),
    7:e('C#3','C#3','D3','D3'),15:e('C#3','C#3','D3','D3'),8:e('E3','E3','F#3','F#3'),16:e('E3','E3','F#3','F#3'),
    9:e('G3','G3','G#3','G#3'),10:'A3:.5 A3:.5 R:1',17:e('G3','G3','A3','A3'),18:e('B3','B3','A3','A3')}
cb={**{k:on('D2','A1') for k in (1,2,3,4,5,11,12,13)},6:on('E2','A1'),14:on('E2','A1'),7:on('C#2','D2'),15:on('C#2','D2'),
    8:on('E2','F#2'),16:on('E2','F#2'),9:on('G2','G#2'),10:'A2:.5 R:1.5',17:on('G2','A2'),18:on('B2','A2')}
vla={**{k:off('A3','A3') for k in (1,2,3,4,5,11,12,13)},6:off('E4','A3'),14:off('E4','A3'),7:off('C#4','D4'),15:off('C#4','D4'),
     8:off('E4','F#4'),16:off('E4','F#4'),9:off('G4','G#4'),10:'R:.5 A4:.5 R:1',17:off('G4','A4'),18:off('B4','A4')}

t=lambda *ns: ' '.join(f'{n}:.125' for n in ns)
# --- letter A (bars 19-24): Flutes and the cor anglais tune, bass clarinet at the end; strings rest
fl3.update({19:q(*['C#5']*8),20:q(*['E5']*4,*['C#5']*4),21:q(*['C#4']*6,'E4','E4'),
  22:q('C#4','C#4','D4','D4','E4','E4','E4','E4'),23:q(*['E4']*8),24:q('C#4','C#4','E4','E4','C#4','C#4','D4','E4')})
ba=q('B4+G4','A4+G4')
fl12.update({19:q('B5+E5','A5+E5','B5+E5','A5+E5','B5+E5','A5+E5','B5+G5','A5+G5'),20:' '.join([q('B5+G5','A5+G5')]*4),
  21:' '.join([ba]*4),22:' '.join([ba]*4),23:' '.join([ba]*4),24:' '.join([ba]*3)+' '+q('B4+G4','C#5+G4')})
ca={19:'G4:1.5 E4:.5',20:'B#3:.5 C#4:.5 F#4:.75 E4:.25',21:'E4:1.5 C#4:.5',22:'A3:.5 B3:.5 D4:.75 C#4:.25',23:'C#4:2',24:'A3:1 E3:.5 R:.5'}
bcl={23:'R:1.5 A3:.5',24:'E3:.5 C#3:.5 A2:.5 R:.5'}
# --- bars 25-26 (p. 80): chromatic flutes over the A chord, then string runs down
for k in (25,26):
    fl3[k]=q('C#4','D4','D#4','E4','C#4','D4','D#4','E4'); fl12[k]=' '.join([q('A4+G4','B4+G4','B#4+G4','C#5+G4')]*2)
v1={25:'R:1 A4+A5:.5 R:.5',26:t('E5','D5','C#5','B4','A4','G4','F#4','E4')+' R:1'}
v2={25:'R:1 E4+C#5+E5:.5 R:.5',26:' '.join([t('E4','D4','C#4','B3')+' A3:.25 R:.25']*2)}
vla.update({25:'R:1 C#4:.5 R:.5',26:'R:.5 '+t('A3','G3','F#3','E3')+' R:.5 '+t('A3','G3','F#3','E3')})
vc.update({25:'R:1 E3+A3:.5 R:.5',26:'R:1 '+t('E3','D3','C#3','B2','A2','G2','F#2','E2')})
cb.update({25:'R:1 A2:.5 R:.5',26:'R:2'})
for k in range(19,25): vla[k]=vc[k]=cb[k]=R
# --- bars 27-34 (p. 80): the tune returns; Flutes as bars 3-10 (checked), new parts for the violins, viola and horns
for k in range(27,35): fl3[k]=fl3[k-24]; fl12[k]=fl12[k-24]
v1.update({27:'R:1 '+q('A3','B3','A3','B3'),28:'C#4:.5 D4:1 '+t('D4','F#4','A4','D5'),29:q('D5','F#5','D5','F#5','C#5','D5','A4','A4'),
  30:q('D4','G4','Bb4','D5','E4','A4','C#5','E5'),31:'B4:.5 R:.5 '+q('B3','B3','D4','F#4'),32:'B4:.5 R:.5 '+q('D4','D4','F#4','A4'),
  33:'D5:.5 R:1.5',34:'R:1 C#4:.5 '+t('C#4','E4','A4','C#5')})
v2.update({27:'R:1 '+q('D4','D4','E4','E4'),28:'A3:.5 A3:1 '+t('A3','D4','F#4','A4'),29:q('B4','D5','B4','D5','A4','A4','E4','F#4'),
  30:q('Bb3','D4','G4','Bb4','C#4','E4','A4','C#5'),31:'G4:.5 R:.5 '+q('G#3','G#3','A3','D4'),32:'G4:.5 R:.5 '+q('B3','B3','D4','F#4'),
  33:'E4:.5 R:.5 B3:1',34:'A3:.5 R:.5 A3:.5 '+t('A3','C#4','E4','A4')})
vla.update({27:'D3:.25 R:.75 '+q('F#3','F#3','G3','G3'),28:'E3:.5 F#3:1 '+t('F#3','A3','D4','F#4'),29:q('G4','A4','G4','A4','E4','F#4','C#4','D4'),
  30:q('G3','Bb3','D4','G4','A3','C#4','E4','G4'),31:'E4:.5 R:.5 '+q('E#3','E#3','F#3','A3'),32:'C#4:.5 R:.5 '+q('G3','G3','A3','D4'),
  33:'Bb4:.5 R:.5 E3:1',34:'E3:.5 R:.5 E3:.5 '+t('E3','A3','C#4','E4')})
vc.update({27:e('D2','A3','A2','A3'),28:e('D3','A3','A2','A3'),29:e('D3','A3','A2','A3'),30:e('E3','D4','A2','A3'),
  31:e('C#3','C#4','D3','D4'),32:e('E3','E4','F#3','F#4'),33:e('G3','G4','G#3','G#4'),34:'A3:.5 A4:.5 R:1'})
cb.update({27:e('D2','A2','A1','A2'),28:e('D2','A2','A1','A2'),29:e('D2','A2','A1','A2'),30:e('E2','D3','A1','A2'),
  31:e('C#2','C#3','D2','D3'),32:e('E2','E3','F#2','F#3'),33:e('G2','G3','G#2','G#3'),34:'A2:.5 A3:.5 R:1'})
hn={34:'R:1 A3+A4:1'}

hdr='''# Dance of the Reed Flutes (Danse des mirlitons), Op. 71 No. 12d / Op. 71a No. 4
# Source: suite score pp. 78-80 (same engraving as the full ballet score). Read part by part at 500 dpi, Dec 24.
# Sounding pitch throughout: the cor anglais (in F) is written a fifth higher, the bass clarinet (in B flat) a ninth higher,
#   the horns (in F) a fifth higher and the double basses an octave higher; all converted.
#   fl3  = Flute III, which carries the tune (F sharp E F sharp E ..., the run up to A, B A B A G F sharp D A, the G)
#   fl12 = Flutes I and II, the two notes above it      ca = cor anglais      bcl = bass clarinet      hn = Horns I-II
#   v1, v2 = first and second violins      vla = violas      vc = cellos      cb = double basses
# Form: bars 1-2 the plucked strings alone; bars 3-10 the tune; bars 11-18 the tune again, turning at bar 16 (the cellos and
#   basses climb C sharp D E F sharp G A B A) toward letter A. Bars 11-14 are read as the same notes as bars 3-6 (the tune and the
#   strings were checked; Flutes I and II were not checked bar by bar there). Letter A (bars 19-24): the cor anglais sings over
#   the flutes' quick repeated chords, the strings resting. Bars 25-26: the flutes creep up by half steps over a plucked A chord,
#   then the violins, violas and cellos run down. Bars 27-34: the tune returns; the flutes play exactly bars 3-10 again (checked
#   on p. 80), now with bowed violins and violas answering and the cellos and basses plucking octaves. Letter B (bar 35) would
#   start the tune again; this transcription stops at bar 34, which ends on the A chord that leads back to bar 1.
# The violas are bowed from bar 26 on but stay on the plucked voice here, so that the piece keeps to ten voices.
# Left out: Bassoon I's long held notes in bars 7-10, and Flutes I and II in bars 16-18 (their chords could not be read with
#   certainty, so only the tune plays above the strings there). Grace notes are left out. The horns' chord in bar 34 is tied into
#   bar 35 in the score; here it stops at the bar line.
# Not certain: the second half of bar 9 in Flutes I and II (also in bar 33), bar 17's last four 16ths (an accidental on the B may
#   be missing), the violas' first note in bar 7, the last two chords of Flutes I and II in bar 19, the cellos' first note in bar
#   27 (read as the low D), the cellos' second note in bar 30 (read as D, it may be E), the violas' first note in bar 33 (read as
#   B flat), and the tempo (Moderato assai; played at quarter = 66).
key: D major
time: 2/4
tempo: Moderato assai
bpm: 66
bars: 1-34 (suite pp. 78-80)
voices: fl3/triangle/.08 fl12/sine/.035 ca/triangle/.075 bcl/sine/.05 hn/brass/.03 v1/sine/.04 v2/sine/.03 vla/pluck/.05 vc/pluck/.09 cb/pluck/.1
# bar | fl3 | fl12 | ca | bcl | hn | v1 | v2 | vla | vc | cb'''
lines=[hdr]+[f'{k:<2} | '+' | '.join([fl3.get(k,R),fl12.get(k,R),ca.get(k,R),bcl.get(k,R),hn.get(k,R),v1.get(k,R),v2.get(k,R),vla[k],vc[k],cb[k]]) for k in range(1,35)]
open('/mnt/project-files/nutcracker/scores/transcribed/reedflutes.txt','w').write('\n'.join(lines)+'\n')
