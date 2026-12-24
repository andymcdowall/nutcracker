T = '.3333 .3333 .3334'.split()
def fan(n, low=None):
    # bar 1/3 pattern: 8th, 8th rest, triplet 8ths, 8th, 8th rest, 8th, 8th rest
    a = [f'{n}:.5', 'R:.5'] + [f'{n}:{t}' for t in T] + [f'{low or n}:.5', 'R:.5', f'{low or n}:.5', 'R:.5']
    return ' '.join(a)
top = [fan('D5', 'E5'), 'F#5:.5 R:.5 D5:.5 R:.5 E5>:2', fan('D5', 'E5'), 'F#5:.5 R:.5 D5:.5 R:.5 E5>:2']
horn = [fan('B4'), 'B4:.5 R:.5 B4:.5 R:.5 B4>:2', fan('B4'), 'B4:.5 R:.5 B4:.5 R:.5 B4>:2']
low = [fan('G4', 'G4+E4'), 'F#4+D4+B3:.5 R:.5 G4:.5 R:.5 G4+E4>:2', fan('G4', 'G4+E4'), 'F#4+D4+B3:.5 R:.5 G4:.5 R:.5 G4+E4>:2']
R4 = 'R:4'
tune = [R4, R4, R4, 'R:3.75 E4:.25',
        'C5:.5 R:.25 D5:.25 C5:.5 R:.25 B4:.25 A4:.5 R:.25 G4:.25 F#4:.5 R:.25 D4:.25',
        'B4:.5 R:.25 C5:.25 B4:.5 R:.25 A4:.25 G4:.5 R:.25 F#4:.25 E4:.5 R:.25 G4:.25',
        'F#4:.5 R:.25 E4:.25 D#4:.5 R:.25 A4:.25 G4:.5 R:.25 F#4:.25 E4:.5 R:.25 B4:.25',
        'C5:.5 R:.25 B4:.25 A4:.5 R:.25 G4:.25 F#4:.5 R:1.5']
bsn = [R4, R4, R4, R4, 'F#4:3.5 A3:.5', 'D4:3.5 G3:.5', 'C4:1 F#3:.5 R:.5 B3:1 B3:.5 R:.5', 'E4:2.5 F#4:.5 R:1']
bass = [R4, R4, R4, R4, 'A2:.5 G#2:.5 A2:.5 B2:.5 C3:.5 C#3:.5 D3:.5 F#2:.5', 'G2:.5 F#2:.5 G2:.5 A2:.5 A#2:.5 B2:.5 C3:.5 E2:.5',
        'A2:.5 A#2:.5 B2:.5 C3:.5 C#3:.5 D#3:.5 E3:.5 G3:.5', 'A3:.5 B3:.5 C4:.5 C#4:.5 D4:.5 R:.5 D3>:.5 R:.5']
# bar 8 beat 4: the whole band's forte 8th (flutes D6, oboes A5 F#5) leads back to bar 1: put it in the brass voices
top[3 + 4 - 4] = top[3]
top = top + [R4, R4, R4, 'R:3 D6>:.5 R:.5']
horn = horn + [R4, R4, R4, 'R:3 A5>:.5 R:.5']
low = low + [R4, R4, R4, 'R:3 F#5+D5>:.5 R:.5']
hdr = """# March (Marche), Op. 71 No. 2 / Op. 71a No. 2
# Source: suite score pp. 24-25 (clear print; same engraving as the full ballet score pp. 48-51). Read part by part at high zoom, Dec 24.
# Every note is written at the pitch it SOUNDS: clarinets in A sound a minor third lower, horns in F a fifth lower, trumpets in A a
# minor third lower.
# Bars 1-4, the fanfare: only clarinets, horns and trumpets play (strings, flutes, oboes and low brass rest). Three brass voices:
#   top  = Clarinet I with Trumpet I (written F5 F5-F5-F5 G5 G5 | A5 F5 G5 -> sounding D D-D-D E E | F# D E)
#   horn = Horns I and III (written F#5 -> B4), the repeated B the horns hold
#   low  = Clarinet II with Trumpet II (written B flat 4 / A4 -> G4 / F#4) and Horns II and IV (written B4 / A4 -> E4 / D4),
#          plus the bassoon and trombone 8th note on B in bars 2 and 4
#   So the harmony moves: bar 1 G, then E minor on beats 3-4 (tune E over the low horns' E), bar 2 B minor, G, then E minor
#   under the long E. The triplet's three notes all sit on the top line (F5 written) when measured at 500 dpi.
#   The fanfare is marked p; the long notes are marked mf with a fade, which the brass sound plays (accent, then fade).
# Bars 5-8: tune = Violins I and II in unison; bsn = the bassoons' held line; bass = cellos and basses pizzicato.
# Bar 8 ends with the whole wind band's forte 8th (flutes D6, oboes A5 and F#5), which leads back to the fanfare.
key: G major
time: 4/4
tempo: Tempo di marcia viva
bpm: 120
bars: 1-8
voices: top/brass/.05 horn/brass/.04 low/brass/.03 tune/triangle/.08 bsn/triangle/.045 bass/pluck/.12
"""
foot = """# What changed (Dec 24, third pass): the 4th and 5th notes of bars 1 and 3 are E, not D (written G5, in the space above the
# top line). Second pass: the low horns were misread (they play E and D, not F), so the fanfare now moves G, B minor, G,
# E minor as printed instead of sitting on one chord; the fanfare is played by brass-like voices only, with the printed mf and fade on
# the long notes; the pickup E4 into bar 5 belongs to the violins.
# unclear: bar 7's bassoon rhythm and bar 8's bassoon notes (tenor clef, E4 then F#4).
"""
with open('/mnt/project-files/nutcracker/scores/transcribed/march.txt', 'w') as f:
    f.write(hdr)
    for i in range(8):
        f.write(f"{i+1} | {top[i] if i < 4 else top[i]} | {horn[i]} | {low[i]} | {tune[i]} | {bsn[i]} | {bass[i]}\n")
    f.write(foot)
