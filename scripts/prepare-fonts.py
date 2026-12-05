# Run only when updating the source fonts:
# uv run --with 'fonttools[woff]==4.69.1' python scripts/prepare-fonts.py
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont

root = Path(__file__).resolve().parents[1]
output = root / 'src/assets/fonts'
output.mkdir(parents=True, exist_ok=True)
# Latin, Polish, extended Latin, punctuation, currencies, arrows and minus.
unicodes = subset.parse_unicodes(
    'U+0000-024F,U+1E00-1EFF,U+2000-206F,U+20A0-20CF,'
    'U+2100-214F,U+2190-21FF,U+2212,U+FEFF,U+FFFD'
)
for source in sorted((root / 'public/fonts').glob('*.woff2')):
    options = subset.Options()
    options.flavor = 'woff2'
    font = subset.load_font(str(source), options)
    subsetter = subset.Subsetter(options=options)
    subsetter.populate(unicodes=unicodes)
    subsetter.subset(font)
    destination = output / source.name
    subset.save_font(font, str(destination), options)
    with TTFont(destination) as result:
        assert all(ord(c) in result.getBestCmap() for c in 'ąćęłńóśźżĄĆĘŁŃÓŚŹŻ'), source
    print(f'{source.name}: {source.stat().st_size} → {destination.stat().st_size} bytes')
