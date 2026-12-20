# KlarKit

KlarKit er et website til færdige Roblox UI-kits og ikoner. Du vælger et kit, tilpasser navn, tema og farve, og kopierer Luau-koden ind i Roblox Studio. Ikonerne kan hentes som PNG, SVG eller ét samlet sprite sheet.

## Kør lokalt

```bash
npm install
npm run dev
```

Åbn [http://127.0.0.1:5173](http://127.0.0.1:5173).

## Brug i Roblox Studio

1. Kopiér Luau fra et kit.
2. Opret et LocalScript under `StarterPlayer > StarterPlayerScripts`.
3. Indsæt koden og tryk Play.
4. Upload PNG-ikoner i Asset Manager, og brug dem i `ImageLabel` eller `ImageButton`.

Knapperne i de færdige kits printer deres navn i Output. Skift de linjer ud med din egen spillogik.
