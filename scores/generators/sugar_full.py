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

# ---- bars 21-36 (suite pp. 50-53): the middle section up to letter B ----
t3=lambda *ns: ' '.join(f'{n}:{d}' for n,d in zip(ns,['.1667','.1667','.1666']*8))     # triplet 16ths, 3 to half a beat
s64=lambda *ns: ' '.join(f'{n}:.0625' for n in ns)
s3=lambda *ns: ' '.join(f'{n}:{d}' for n,d in zip(ns,['.0833','.0833','.0834']))        # triplet 32nds, 3 to a quarter beat
def pairs(chs, tail_rest):        # celesta 16ths alternating left hand, right hand (chs = list of (L,R))
    L=' '.join(f'{l}:.25 R:.25' for l,r in chs); Rr=' '.join(f'R:.25 {r}:.25' for l,r in chs)
    return L, Rr
CS='E4+G4+C#5','E5+G5+C#6'; DS='F#4+A4+D#5','F#5+A5+D#6'; CS2='G4+C#5+E5','G5+C#6+E6'; DS2='A4+D#5+F#5','A5+D#6+F#6'
EM='B4+E5+G5','B5+E6+G6'; BM='F#4+B4+D#5','F#5+B5+D#6'
L21,R21=pairs([CS,DS,CS2,DS2],0)
L22=f'{EM[0]}:.25 R:.25 {CS2[0]}:.25 R:.25 {BM[0]}:.25 R:.75'; R22=f'R:.25 {EM[1]}:.25 R:.25 {CS2[1]}:.25 R:.25 {BM[1]}:.25 R:.5'
L29=f'{CS[0]}:.25 R:.25 {DS[0]}:.25 R:.25 {CS2[0]}:.25 R:.75'; R29=f'R:.25 {CS[1]}:.25 R:.25 {DS[1]}:.25 R:.25 {CS2[1]}:.25 R:.5'
L30=f'{DS[0]}:.25 R:.25 {CS2[0]}:.25 R:.25 {DS2[0]}:.25 R:.75'; R30=f'R:.25 {DS[1]}:.25 R:.25 {CS2[1]}:.25 R:.25 {DS2[1]}:.25 R:.5'
L31=f'{CS2[0]}:.25 R:.25 {DS2[0]}:.25 R:.25 {EM[0]}:.25 R:.5 {EM[0]}:.25'; R31=f'R:.25 {CS2[1]}:.25 R:.25 {DS2[1]}:.25 R:.25 {EM[1]}:.25 R:.25 {EM[1]}:.25'
AM='C5+E5+A5','A5+C6+E6'; BB='B4+D#5+F#5','B5+D#6+F#6'
L32=f'{AM[0]}:.25 {AM[0]}:.25 R:.25 {AM[0]}:.25 {BB[0]}:.5 '+s64('D4','F#4','A4','C5')+' R:.25'
R32=f'{AM[1]}:.25 {AM[1]}:.25 R:.25 {AM[1]}:.25 {BB[1]}:.5 R:.25 '+s64('D5','F#5','A5','C6')
def arps(chords):                 # each arpeggio: 4 64ths in the left hand, then 4 in the right hand (half a beat)
    L=' '.join(s64(*l)+' R:.25' for l,r in chords); Rr=' '.join('R:.25 '+s64(*r) for l,r in chords); return L,Rr
DSD=(('D#4','F#4','A4','C5'),('D#5','F#5','A5','C6')); D7=(('D4','F#4','A4','C5'),('D5','F#5','A5','C6'))
FAC=(('F4','A4','C5','E5'),('F5','A5','C6','E6')); B7=(('F#4','A4','B4','D#5'),('F#5','A5','B5','D#6'))
D7b=(('A4','C5','D5','F#5'),('A5','C6','D6','F#6'))
L33,R33=arps([DSD,D7,DSD,FAC]); L34,R34=arps([B7,FAC,B7,D7b])
# bars 35-36 have an 8va line over the right hand: written an octave higher here
Btri=s3('B4','D#5','F#5')+' R:.25', 'R:.25 '+s3('B5','D#6','F#6')
a2=arps([(('A4','C5','D5','F#5'),('A5','C6','D6','F#6'))]); a4=arps([(('D5','F#5','A5','C6'),('D6','F#6','A6','C7'))])
L35=' '.join([Btri[0],a2[0],Btri[0],a4[0]]); R35=' '.join([Btri[1],a2[1],Btri[1],a4[1]])
B7h=(('D#5','F#5','A5','B5'),('D#6','F#6','A6','B6')); D7h=(('D5','F#5','A5','C6'),('D6','F#6','A6','C7'))
L36,R36=arps([B7h,D7h,B7h]); L36+=' R:.5'; R36+=' R:.5'
BB4='B2+B3+B4+B5'
ww={21:'C#4+E3+G3:.5 D#4+F#3+A3:.5 E4+G3+C#4:.5 F#4+A3+D#4:.5',22:'G4+B3+E4:.5 E4+G3+C#4:.5 D#4+F#3+B3:.5 R:.5',
    29:'C#4+E3+G3:.5 D#4+F#3+A3:.5 E4+G3+C#4:.5 R:.5',30:'D#4+F#3+A3:.5 E4+G3+C#4:.5 F#4+A3+D#4:.5 R:.5',
    31:'E4+G3+C#4:.5 F#4+A3+D#4:.5 G4+B3+E4:.5 R:.25 G4+B3+E4:.25',32:'A4+C4+E4:.5 R:.25 A4+C4+E4:.25 B4+D#4+F#4:.5 R:.5',
    36:'R:1.5 C5+C4:.125 B4+B3:.125 A4+A3:.125 G4+G3:.125'}
ww[25]=ww[21]; ww[26]=ww[22]
ca={23:'R:.5 D#4:.5 E4:.5 B3:.25 R:.25',24:'R:.5 C#4:.5 D4:.5 B3:.5'}; ca[27]=ca[23]; ca[28]=ca[24]
vla={22:'R:1.5 '+t3('B3','C#4','B3'),23:t3('A3','G3','G3','G3','G3','G3','G3','G3','G3','G3','C4','A3'),
     24:t3('A3','G3','G3','G3','G3','G3')+' R:1',28:t3('A3','G3','G3','G3','G3','G3','G3','G3','G3')+' R:.5'}
vla[26]=vla[22]; vla[27]=vla[23]
st={21:f'{BB4}:2',22:f'{BB4}:1.5 R:.5',24:f'R:1.5 {BB4}>:.5',28:f'R:1.5 {BB4}>:.5',32:f'{BB4}:.5 {BB4}>:.5 {BB4}:.5 R:.5'}
for k in (29,30,31): st[k]=f'{BB4}:1.5 {BB4}>:.5'
st[25]=st[21]; st[26]=st[22]
sfb={24:'R:1.5 B2:.5',28:'R:1.5 B2:.5',29:'R:1.5 B2:.5',30:'R:1.5 B2:.5',31:'R:1.5 B2:.5',32:'R:.5 B2:.5 R:1'}
sfc={k:'R:1.5 B1>:.5' for k in (24,28,29,30,31)}; sfc[32]='R:.5 B1>:.5 R:1'
celR={21:R21,22:R22,25:R21,26:R22,29:R29,30:R30,31:R31,32:R32,33:R33,34:R34,35:R35,36:R36}
celLL={21:L21,22:L22,25:L21,26:L22,29:L29,30:L30,31:L31,32:L32,33:L33,34:L34,35:L35,36:L36}
bars=[b+(R,R,R,R) for b in bars]
for k in range(21,37):
    bars.append((celR.get(k,R),celLL.get(k,R),R,sfb.get(k,R),sfc.get(k,R),st.get(k,R),vla.get(k,R),ww.get(k,R),ca.get(k,R)))

hdr='''# Dance of the Sugar Plum Fairy (Danse de la Fee-Dragee), Op. 71 No. 14 Var. 2 / Op. 71a No. 3 - score bars 1-36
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
# bars 9-16 (the tune alone is played there).
# Bars 21-36 (suite pp. 50-53), the middle section, all at sounding pitch (clarinets in A sound a minor third lower, the cor
#   anglais a fifth lower, the bass clarinet a ninth lower; converted). Every part was read with the staff measured next to it.
#   str = violins, violas and cellos holding B in octaves (B2 to B5), with the short accented B's of the whole orchestra
#   vla = the violas' quick repeated notes in triplet 16ths      ww = Clarinets I-II and Bassoon I in three-part chords
#   ca  = cor anglais      bcl = bass clarinet (its B in the accented chords)      bass = double basses
#   Bars 21-22: the celesta's 16th chords, hand against hand, climbing C sharp diminished / D sharp diminished, with the winds
#   on the same chords, over the held B; bar 22 falls back E minor, C sharp diminished, B. Bars 23-24: the cor anglais answers
#   (D sharp E B, then C sharp D B) over the violas, ending on the orchestra's accented B. Bars 25-28 repeat bars 21-24 (checked
#   part by part; the violins and violas swap who holds which B, which sounds the same). Bars 29-32: the same chords climb a
#   step each bar with the accented B on every bar, to A minor and B in bar 32 and the celesta's D7 run (ff). Bars 33-36: the
#   celesta's cadenza, two-octave arpeggios in 64th notes swinging between chords a half step apart (D sharp diminished and D7,
#   then B7 and F-A-C-E), then B and D7 with an 8va line in bars 35-36; the flutes and bassoons lead into letter B (bar 37).
# Left out in bars 21-36: the horns' soft syncopated notes and some doublings of the accented B's. The flutes' and bassoons'
#   run at the end of bar 36 is played as four 32nds (the printed beaming may mean 64ths after a rest).
# Not certain in bars 21-36: the violas' last triplet notes in bars 23 and 27 (read C, A), the right hand's fourth note in the
#   second arpeggio of bar 35 (read F sharp; it may be G), and the 8va line's reach (read as covering only the right hand).
# The reprise (letter B on) is not done yet; this file stops at bar 36, before letter B.
key: E minor
time: 2/4
tempo: Andante non troppo
bpm: 72
bars: score 1-36 (suite pp. 48-53)
voices: cel/bell/.075/-1 celL/bell/.05/-1 pizz/pluck/.05 bcl/triangle/.06 bass/pluck/.11 str/sine/.03 vla/triangle/.035 ww/sine/.03 ca/triangle/.06
# bar | cel | celL | pizz | bcl | bass | str | vla | ww | ca'''
lines=[hdr]+[f'{i+1:<2} | '+' | '.join(b) for i,b in enumerate(bars)]
open('/mnt/project-files/nutcracker/scores/transcribed/sugarplum.txt','w').write('\n'.join(lines)+'\n')
print(len(bars))
