# Color Pro Studio

A browser app that generates random color palettes and exports them as an image, a text file, or CSS variables. Built with plain HTML, CSS, and JavaScript, with no dependencies.

**Live app:** https://katherine-vasquez.github.io/proyectom1_katherinevasquez/

![Color Pro Studio with an eight-color palette](./screenshots/palette.png)

## Features

- Generate palettes of 6, 8, or 9 colors
- Lock the colors you like and regenerate the rest
- Switch between HEX and HSL
- Click a color to copy its code, or copy the full palette
- Download the palette as PNG, TXT, or CSS variables
- Your last 8 palettes are saved in the browser, where you can reuse, favorite, or delete them
- Layout adapts to mobile screens

## Run it locally

```bash
git clone https://github.com/katherine-vasquez/proyectom1_katherinevasquez.git
cd proyectom1_katherinevasquez
```

Then open `index.html` in your browser. There is nothing to install.

## How it works

- Colors are generated as random HSL values and converted to HEX in JavaScript.
- The current palette, the chosen format, and the history are stored in `localStorage`, so they are still there after a reload.
- The PNG export draws the palette on a `<canvas>`.

## Project structure

```
index.html   Page structure
style.css    Layout, animations, and responsive styles
script.js    Palette generation, history, and exports
```

## Author

Katherine Vásquez · [GitHub](https://github.com/katherine-vasquez)
