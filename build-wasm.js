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

    // 1. Extract Git info
    // We set the filename based on the Git commit ID to avoid caching issues.
    const commitHash = execSync('git rev-parse --short HEAD', { cwd: sourceDir }).toString().trim();
    const isDirty = execSync('git status --porcelain', { cwd: sourceDir }).toString().trim().length > 0;

    console.log(`Building WASM (Commit: ${commitHash}, Dirty: ${isDirty})`);

    const outputBasename = `portable-glapd-${commitHash}${isDirty ? '-dirty' : ''}`;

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
