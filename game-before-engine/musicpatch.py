"""Put the shared music module (music.js) into each mission's SOURCE file and give it its piece.
Safe to run again: the block between the MUSIC markers is replaced each run.
Usage: python3 musicpatch.py [file ...]"""
import pathlib, re, sys
here = pathlib.Path(__file__).resolve().parent
src = here.parent
MUS = (here / 'music.js').read_text(encoding='utf-8')
B, E = '/* MUSIC-BEGIN */', '/* MUSIC-END */'
PIECE = {
    'index.html': 'march', 'walls.html': 'sugarplum', 'clock.html': 'chinese', 'party.html': 'flowers',
    'battle.html': 'trepak', 'snow-forest.html': 'snowflakes', 'guerrilla.html': 'arabian',
    'snowforest.html': 'pine', 'finale.html': 'battlescene',
}
# only missions whose own threads have handed them over
DONE = ['index.html', 'walls.html', 'clock.html', 'party.html', 'battle.html', 'snow-forest.html', 'guerrilla.html', 'snowforest.html', 'finale.html']
for f in sys.argv[1:] or DONE:
    p = src / f; s = p.read_text(encoding='utf-8')
    m = re.search(r'\nfunction music\([^)]*\) \{\n', s)
    assert m, f
    if 'NUTM.tick(); return;' not in s:
        s = s[:m.end()] + '  NUTM.tick(); return; // the shared Nutcracker music below takes over\n' + s[m.end():]
    block = B + "\nconst NUT_PIECE = '" + PIECE[f] + "';\n" + MUS + E + '\n'
    if B in s:
        a, b = s.index(B), s.index(E) + len(E) + 1
        s = s[:a] + block + s[b:]
    else:
        i = s.index('function frame(')
        s = s[:i] + block + s[i:]
    p.write_text(s, encoding='utf-8'); print('music', PIECE[f], '->', f)
