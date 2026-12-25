"""Write the looping versions (NAME.loop.txt) from the faithful transcriptions (NAME.txt).
Each loop file is the faithful file with the changes below and a "# Loop:" note saying what changed. Re-run this after editing a
faithful file, then run build_music.py. Usage: python3 make_loops.py"""
import pathlib, re
tdir = pathlib.Path(__file__).resolve().parent / 'transcribed'
SAME = 'Loop: no notes changed. The last bar already leads back to the first (it ends on the chord that resolves into bar 1).'
# name: (note, {bar number: {voice name: new column}} or None, bars to keep (first, last) or None)
PLAN = {
 'overture': (SAME, None, None),
 'march': (SAME, None, None), 'sugarplum': ('Loop: no notes changed. The flutes and bassoons run down C B A G at the end of bar 36, which leads into the E minor of bar 1.', None, None),
 'trepak': ('Loop: no notes changed. The last chord leads back to the opening G chord of bar 1.', None, None),
 'arabian': ('Loop: starts at bar 5, where the clarinets and cor anglais come in, so the four bars of ostinato alone are not heard '
             'every time round (the game starts the piece there too). It ends on bar 47, the held D that comes before the theme.', None, (5, 47)),
 'chinese': ('Loop: no notes changed. The last chord is not held (its fermata) before the bassoons start bar 1 again.', None, None),
 'flowers': ('Loop: no notes changed. The second ending closes on A, the chord that leads into the horns\' D major in bar 1.', None, None),
 'snowflakes': (SAME, None, None), 'broken': ('Loop: no notes changed. The strings\' turn on C in F major (bar 22) goes straight back to the flute\'s D flat lullaby.', None, None), 'battlescene': ('Loop: no notes changed. The fanfare\'s held D leads back to the oboes\' alarm on B.', None, None), 'pine': ('Loop: no notes changed. The ff E7 chord of bar 24 leads back to bar 1 (in the score it leads on to the climax in A minor).', None, None),
 'pasdedeux': (SAME, None, None),
 'reedflutes': ('Loop: no notes changed. Bar 34 ends on the A chord, which leads back to the D of bar 1.', None, None),
}
for name, (note, edits, keep) in PLAN.items():
    src = (tdir / f'{name}.txt').read_text(encoding='utf-8').splitlines()
    out, voices, n = [], None, 0
    for line in src:
        s = line.strip()
        if s.startswith('voices:'): voices = [v.split('/')[0] for v in s[7:].split()]
        if '|' in s and not s.startswith('#'):
            parts = [p.strip() for p in s.split('|')]
            no = int(parts[0]); cols = parts[1:]
            if keep and not (keep[0] <= no <= keep[1]): continue
            if edits and no in edits:
                for vn, col in edits[no].items(): cols[voices.index(vn)] = col
            n += 1
            out.append(f'{n:<2} | ' + ' | '.join(cols)); continue
        if s.startswith('bars:') and keep: line = f'bars: {keep[1] - keep[0] + 1} (score bars {keep[0]}-{keep[1]})'
        out.append(line)
    i = next(k for k, l in enumerate(out) if l.startswith('# Source'))
    out.insert(i + 1, '# ' + note)
    out[0] = out[0] + ' - looping version for the game'
    (tdir / f'{name}.loop.txt').write_text('\n'.join(out) + '\n', encoding='utf-8')
    print('wrote', name + '.loop.txt', n, 'bars')
