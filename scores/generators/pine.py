def arp(ns):
    d = ['.0833', '.0833', '.0834', '.125', '.125', '.125', '.375']
    return ' '.join(f'{n}:{x}' for n, x in zip(ns, d))
C = 'C3 E3 G3 C4 E4 G4 C5'.split(); DmC = 'C3 F3 A3 D4 F4 A4 D5'.split(); C2 = 'C3 G3 C4 E4 G4 C5 E5'.split()
Dm = 'F3 A3 D4 F4 A4 D5 F5'.split(); DmC2 = 'C3 F3 A3 F4 A4 D5 F5'.split(); FmC = 'C3 F3 Ab3 C4 F4 Ab4 C5'.split()
F = 'C3 F3 A3 C4 F4 A4 C5'.split(); Dm2 = 'D3 F3 A3 D4 F4 A4 D5'.split(); G7 = 'G2 D3 G3 B3 D4 F4 G4'.split()
harp = [[C, DmC, C2], [DmC, Dm, Dm], [DmC, C2, DmC2], [C, C, FmC], [C, C, FmC], [C, C, FmC], [C, F, Dm2], [G7, G7, G7]]
tune = ['C4:1 D4:1 E4:1', 'D4:3', 'D4:1 E4:1 F4:1', 'E4:1.5 E4:.5 F4:.5 D4:.5', 'E4:1.5 E4:.5 F4:.5 D4:.5', 'E4:1.5 E4:.5 F4:.5 D4:.5',
        'E4:.5 G4:.5 A3:.5 D4:.5 E4:.5 F4:.5', 'E4:1 D4:2']
vln1 = ['E4:1 D4:1 C4:1', 'D4:3', 'F4:1 E4:1 D4:1', 'E4:2 Ab3:1', 'E4:2 Ab3:1', 'E4:2 Ab3:1', 'E4:.5 C4:.5 D4:2', 'C4:2 D4:1']
inner = ['C4+G3:1 A3+F3:1 G3+E3:1', 'A3+F3:3', 'D4+A3:1 C4+G3:1 A3+F3:1', 'C4+G3:2 C4+F3:1', 'C4+G3:2 C4+F3:1', 'C4+G3:2 C4+F3:1',
         'C4+A3:1 C4+G3:2', 'C4+F3:2 B3+F3:1']
bass = ['C2+C3:.5 C2+C3:.5 C2+C3:1 C2+C3:1'] * 6 + ['C2+C3:.5 G2+G3:.5 F2+F3:1 D2+D3:1', 'G2+G3:.5 G1+G2:.5 R:.5 G1+G2:.5 G2+G3:.5 G1+G2:.5']
hdr = """# Journey through the snowy pine forest, Op. 71 No. 8 (Scène), Act 1 Tableau II: "Une forêt de sapins en hiver"
# Source: full ballet score printed pp. 197-200 (Andante, quarter = 72), the 8-bar phrase from p. 198 bar 1 to p. 200 bar 2. Not in the suite.
# Every note is written at the pitch it SOUNDS. Read part by part at high zoom, Dec 24.
# Voices:
#   tune  = the "cantabile" winds in unison: cor anglais (in F), clarinets (in B flat), horns I-IV (in F), converted to concert pitch
#           (horns and cor anglais sound a fifth lower, clarinets a tone lower). The three agree in every bar read.
#   vln   = Violins I, the falling counter-line against the rising tune (E D C | D, then E with an A flat in bars 4-6)
#   inner = Violins II and violas together
#   harp  = Harps I and II: one rising arpeggio per beat (a 32nd-note triplet in the bass, then four 32nds up), notes as printed
#           on p. 198; bars 4-8 follow the same pattern on the chords the strings and harps spell there
#   bass  = cellos and double basses pizzicato (basses an octave lower)
key: C major
time: 3/4
tempo: Andante, quarter = 72
bpm: 72
bars: pp. 198-200, the 8-bar phrase
voices: tune/triangle/.085/1 vln/sine/.05 inner/sine/.04 harp/harp/.03 bass/pluck/.1
"""
foot = """# What changed (Dec 24): the old version took the violins' falling counter-line for the tune and repeated it; the tune is the rising
# wind line (horns and clarinets read at concert pitch). Now the counter-line, the inner strings, the harp arpeggios and the moving
# bass of bars 7-8 (C G F D, then a G pedal) are all played as written.
# unclear: bar 3's second violin and viola notes; bar 7's wind 8ths (A3 could be B3); the harp chords of bars 4-8 (only p. 198's
# arpeggios were read note by note; the rest follow the chords that the strings play: C, then F minor on beat 3, then C F D minor, G7).
"""
with open('/mnt/project-files/nutcracker/scores/transcribed/pine.txt', 'w') as f:
    f.write(hdr)
    for i in range(8):
        f.write(f"{i+1} | {tune[i]} | {vln1[i]} | {inner[i]} | {' '.join(arp(c) for c in harp[i])} | {bass[i]}\n")
    f.write(foot)
