# Portfolio – Niklas Haschke

An interactive 3D portfolio for structural engineering and computational design work, built with React and Three.js.

Visitors move between four sections from the footer:

- **Home**: a distorting sculpture that reacts to the mouse.
- **Work**: 3D models of past building projects arranged in a ring. Filter them by employer, click a model to zoom in, and see its details on a card. The **Projects** view lists every project.
- **Expertise**: a laptop scene with the areas of expertise.
- **About**: background and contact.

## Tech stack

| Area               | Library                                                                      |
| ------------------ | ---------------------------------------------------------------------------- |
| Build / dev server | [Vite](https://vitejs.dev)                                                   |
| UI                 | React 19                                                                     |
| 3D rendering       | three.js, @react-three/fiber, @react-three/drei, @react-three/postprocessing |
| Animation          | @react-spring/web, @react-spring/three                                       |
| Hosting            | Vercel                                                                       |

## Getting started

Requires Node.js 18 or newer.

```bash
npm install
npm run dev      # dev server, also reachable on the local network
npm run build    # production build into dist/
npm run deploy   # deploy to Vercel (needs the Vercel CLI to be logged in)
```

## Project structure

```
public/
  GLTFs/          3D models: RichardsLab.glb (home), Models.glb (projects + torus), Laptop.glb
  pictos/         one image per project, named after its key in Projects.js
  pictures/       images for the Expertise section
src/
  index.html      page shell
  index.js        React entry point
  App.js          section state; picks the 3D scene and overlay to show
  Projects.js     project data (name, year, architect, structure, company, ...)
  ModelCard.js    info card for the selected project model
  Footer.js       section navigation
  Logo.js         logo, links back to Home
  styles.css      global styles
  Scenes/         one 3D scene per section (Home, Work, Expertise)
  Overlays/       HTML/SVG layer above the canvas, one per section
  Models/         components that wrap GLTF meshes (Model, Torus, Sculpture)
```

Vite uses `src/` as its root and `public/` for static files. A small plugin in `vite.config.js` compiles `.js` files as JSX.

## Adding a project

1. Add an entry to `src/Projects.js`. Its key must match the mesh name inside `public/GLTFs/Models.glb`.
2. Set `company` to one of the job codes defined in `src/Overlays/WorkOverlay.js` (`WS`, `BG`, `SP`, `TR`), so the employer filter works.
3. Add `public/pictos/<Key>.png`.

In `Models.glb`, a mesh's material is chosen by the name of its top-level parent: names containing `concrete`, `steel` or `timber` get the matching material.
