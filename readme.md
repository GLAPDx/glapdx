# GLAPDx

[GLAPDx](https://glapdx.com) is a tool for designing LAMP (Loop-mediated isothermal amplification) primer sets.
It finds primers that amplify a set of target genomes while avoiding amplification of background genomes.
GLAPDx is an independent service built upon [GLAPD](https://cgm.sjtu.edu.cn/GLAPD/).
We are not officially affiliated with or endorsed by the GLAPD project.

GLAPDx runs entirely in your browser.
The frontend is built using Svelte.
The core algorithms are written in C/C++ and compiled to WASM using Emscripten.

## Development

To build and run the project locally, use these commands:

```
npm install
npm run build:wasm
npm run dev
```

This compiles the WASM binaries and then starts an HTTP server.

Note: when using the Dev Container CLI, use `npm run dev -- --host` instead.

## Build/Export

Before building for release, make sure to remove old `portable-glapd*` files in `/static`.

```
git clean -f -X build cmake-builds static
npm run build
```

The build can be found in the `build` directory.

## Updating Dependencies

To update dependencies in `package.json`:

```
npx npm-check-updates -u
npm install
```
