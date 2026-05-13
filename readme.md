# Development

```
npm install
npm run build:wasm
npm run dev
```

This compiles the WASM binaries and then starts a HTTP server.

Note: when using the Dev Container CLI, use `npm run dev -- --host` instead.

# Build/export

Before building, make sure to remove old portable-glapd* files in /static

```
git clean -f -X build cmake-builds static
npm run build
```

The build can be found in the build directory.

# Updating

To update dependencies in package.json:

```
npx npm-check-updates -u
npm install
```
