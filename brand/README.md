# Brand

The X mark, Xcontrol's own take on the family's (xhire, xsocial): a chevron and a curve meeting
in the middle, an X whose right half bows into a c, so it is told apart from its siblings even
at 16px. Every stroke is 13 units, its ends cut square and rounded by 0.3 of the stroke.

- **Left**, the family's chevron as it is: bent at 112°, its bend rounded by 1.6 of the stroke
  outside and 0.6 inside.
- **Right**, Xcontrol's own: an arc of radius 36.747 whose ends sit where the family's right
  chevron ends, bowing 21.06 units to its apex, 10 units clear of the chevron as the family's are.
- The box is 70.568 × 75.284: the family's height, narrower by the curve's shorter reach.

The files:

- `black/mark.svg` (#171717, for light backgrounds) and `white/mark.svg` (#ffffff, for dark
  ones): the mark alone. In the UI, use `Mark` and `Logo` (`src/ui/logo.tsx`), never a copy.
- `extension.svg`: the extension's icon, the white mark on a plain ink tile, drawn to
  `icons/<size>.png` (16, 32, 48 and 128px), the files the manifest names. Redraw them after a
  change:

  ```sh
  for size in 16 32 48 128; do
    rsvg-convert -w $size -h $size brand/extension.svg -o icons/$size.png
  done
  ```
