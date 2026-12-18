# Mobile captions - 42

18.12.2026. At widths up to 700 px, action scenes and captions occupy separate regions. The fixed 194 px caption sits below the canvas with a 12 px gap. Marketing chapter copy is hidden during mobile actions; the introduction and desktop composition remain available.

The renderer and camera projection use the actual canvas region instead of stretching a full-screen image. Models, materials, textures, animation paths, action timing, render quality and gesture handling are unchanged. Returning to the introduction restores the full-screen canvas and original camera offset.

Validated all 15 action captions at 390 x 844 and 320 x 568 in Chrome: no canvas/caption overlap, no text overflow. Inspected water pouring, tamping, installation, cup placement, pump, basket cutaway and final scene. Checked normal-page scrolling 1 -> 2 -> 1 -> 0, full-screen restoration, and desktop layout at 1280 x 720. No console errors observed. All 123 automated tests passed. These are browser viewport checks, not physical-phone testing.

First-load performance is outside this change.
