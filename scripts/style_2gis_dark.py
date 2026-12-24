"""Recolor the existing Keys hotel map without changing layers, icons or zoom levels."""
import json
from pathlib import Path

directory = Path(__file__).resolve().parents[1] / 'app/public/maps'
style = json.loads((directory / 'keys-light.json').read_text(encoding='utf-8'))
result = style['result']
palette = {
    'land': '#172234', 'block': '#1E2B41', 'water': '#103657', 'green': '#1B393A',
    'building': '#2B3B53', 'outline': '#384961', 'road': '#455775',
    'roadEdge': '#27364F', 'text': '#C4D2E7', 'secondary': '#AABDD8',
}
colors = {value: palette[name] for name, value in result['metadata']['palette'].items()}


def recolor(layers):
    for layer in layers:
        recolor(layer.get('layers', []))
        paint = layer.get('style', {})
        for key in ('color', 'strokeColor', 'textColor', 'textHaloColor', 'textStrokeColor'):
            value = paint.get(key)
            if isinstance(value, str) and value in colors:
                paint[key] = palette['land'] if key in ('textHaloColor', 'textStrokeColor') else colors[value]


recolor(result['layers'])
result['background']['color'] = palette['land']
result['metadata']['palette'] = palette
result['name'] = 'Ключи — тёмная карта'
(directory / 'keys-dark.json').write_text(json.dumps(style, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')
