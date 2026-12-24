"""Copy finished level pages into the game folder and add the menu hook.
The level threads' own files are only read, never changed. Run again after a level changes.
Usage: python3 build.py            (all levels)
       python3 build.py clara stand (only those game files)"""
import pathlib, sys
here = pathlib.Path(__file__).resolve().parent
src = here.parent
LEVELS = {  # game name: (source file in nutcracker/, text swaps for the copy)
    'parlor': ('index.html', []),
    'walls': ('walls.html', []),
    'clock': ('clock.html', []),
    'party': ('party.html', []),
    'battle': ('battle.html', []),
    'guerrilla': ('guerrilla.html', []),
    'clara': ('snow-forest.html', []),
    'finale': ('finale.html', []),
    # both snow levels save their best score under the same key; give the copy its own
    'stand': ('snowforest.html', [("'nutcracker-snow-best'", "'nutcracker-stand-best'")]),
}
TAG = '<script src="hook.js"></script>\n'
for name in sys.argv[1:] or LEVELS:
    s, swaps = LEVELS[name]
    html = (src / s).read_text(encoding='utf-8')
    for a, b in swaps:
        assert a in html, (name, a)
        html = html.replace(a, b)
    i = html.rfind('</body>')
    assert i > 0, s
    (here / (name + '.html')).write_text(html[:i] + TAG + html[i:], encoding='utf-8')
    print(f'{s} -> game/{name}.html')
