# Brand

The X mark: two chevrons meeting in the middle, each a 13-unit stroke bent at 112°, rounded to
match the UI: its ends by 0.3 of the stroke, its bend by 1.6 outside and 0.6 inside.

- `black/mark.svg` (#171717, for light backgrounds) and `white/mark.svg` (#ffffff, for dark
  ones): the mark alone. In the UI, use `Mark` and `Logo` (`src/ui/logo.tsx`), never a copy.
- `extension.svg`: the extension's icon, the white mark on a plain ink tile, drawn to
  `icons/<size>.png` (16, 32, 48 and 128px), the files the manifest names.
