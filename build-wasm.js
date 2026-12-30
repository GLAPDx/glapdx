import { execSync } from 'child_process';
import fs from 'fs';

// This script takes care of building portable-glapd.
// portable-glapd is built using Emscripten.

// Optional: Helpers to mimic __dirname if you need to navigate folders
// const __filename = fileURLToPath(import.meta.url);
// const __dirname = dirname(__filename);

try {
    const sourceDir = 'external/portable-glapd';
    const buildDir = 'cmake-builds/portable-glapd';

    // 1. Derive a version tag for the output basename to avoid browser caching issues.
    // Prefer the git commit ID, but fall back to a timestamp when the source was
    // exported outside of git (e.g. from a tarball).
    let versionTag;
    try {
        const commitHash = execSync('git rev-parse --short HEAD', {
            cwd: sourceDir,
            stdio: ['ignore', 'pipe', 'ignore']
        })
            .toString()
            .trim();
        const isDirty =
            execSync('git status --porcelain', { cwd: sourceDir, stdio: ['ignore', 'pipe', 'ignore'] })
                .toString()
                .trim().length > 0;
        versionTag = `${commitHash}${isDirty ? '-dirty' : ''}`;
        console.log(`Building WASM (Commit: ${commitHash}, Dirty: ${isDirty})`);
    } catch {
        versionTag = `nogit-${Date.now()}`;
        console.log(`Building WASM (no git info available, using ${versionTag})`);
    }

    // Include the Emscripten version, too: The JS and WASM files only work together when they come
    // from the same build, so switching compilers must not reuse the names of already cached files.
    const emscriptenVersion = execSync('emcc -dumpversion', { stdio: ['ignore', 'pipe', 'inherit'] })
        .toString()
        .trim();
    console.log(`Using Emscripten ${emscriptenVersion}`);

    const outputBasename = `portable-glapd-${versionTag}-em${emscriptenVersion}`;

    // 2. Prepare Build Directory
    if (!fs.existsSync(buildDir)) fs.mkdirSync(buildDir, { recursive: true });

    // 3. Build using Emscripten/CMake
    // We pass the git info as definitions (-D) to CMake
    const cmakeCmd =
        `emcmake cmake -S ${sourceDir} -B ${buildDir} -GNinja -DCMAKE_BUILD_TYPE=Release ` +
        `-DPORTABLE_GLAPD_INSTALL_BASENAME="${outputBasename}"`;

    execSync(cmakeCmd, { stdio: 'inherit' });
    execSync(`cmake --build ${buildDir}`, { stdio: 'inherit' });
    execSync(`cmake --install ${buildDir} --prefix static`, { stdio: 'inherit' });

    // 4. Render loader JS template
    const loaderTemplatePath = 'templates/worker.template.js';
    const loaderOutputPath = 'static/worker.js';
    let loaderTemplate = fs.readFileSync(loaderTemplatePath, 'utf8');
    const loaderOutput = loaderTemplate.replace(/PORTABLE_GLAPD_JS_FILENAME/g, `'${outputBasename}.js'`);
    fs.writeFileSync(loaderOutputPath, loaderOutput);

    console.log('Build successful!');
} catch (error) {
    console.error('Build failed:', error.message);
    process.exit(1);
}
