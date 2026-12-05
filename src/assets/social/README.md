# ProFence link preview artwork

These are direct PNG exports of the inner artwork frames supplied by the owner in Figma, not screenshots of the surrounding presentation boards. `manifest.json` records all eight node IDs, dimensions, and generated public paths.

Source boards:
- https://www.figma.com/design/5IO9Nx6mE9Do1xyIROFeSp/ProFence?node-id=19-4190
- https://www.figma.com/design/5IO9Nx6mE9Do1xyIROFeSp/ProFence?node-id=19-4312

`npm run build` converts these exports to JPEG without resizing, cropping, rebuilding text, or drawing over the design. Keep the source PNGs so future builds preserve the approved artwork.

The default page metadata advertises the 1200×630 landscape image first and the 1200×1200 square image second, with their own dimensions and alt text. X explicitly uses the landscape image. The six smaller exports remain available in `/og/sizes/` for previews and other placements; Open Graph has no viewport-based srcset, so clients choose the image and may apply their own cropping. Providing a square alternative does not force every client to use it. Article-specific previews remain separate.
