COMPUTER MUSEUM — virtual 3D collection (three.js)

Open index.html in Chrome / Edge / Safari (double click, no server needed).
Internet is needed for fonts and photos of the real exhibits.

Where things are:
  index.html                 page layout and styles (grid + exhibit room)
  app.js                     page logic: grid, room, navigation, panel
  lib/catalog.js             texts: names, years, descriptions, specs, photo links
  lib/exhibits/<id>.js       one file per exhibit — the procedural 3D model (shapes, colors, textures)
  lib/phones/                phones used inside the "mobile-phones" exhibit
  lib/kit/                   shared building blocks: materials, keyboards, screens, laptops, pedestals
  lib/room.js                scene: light, floor, camera, rendering
  lib/quality.js             low / medium / high quality presets
  img/thumbs/                grid previews
  vendor/three.js            three.js r160 library (do not edit)
  runtime.js                 small loader that lets the page work without a server

Tip: you can edit colors or sizes in lib/exhibits/<id>.js and reload the page to see the result.
Deep link to one exhibit: index.html#imac-g3
