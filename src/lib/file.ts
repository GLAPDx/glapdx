declare global {
    interface Window {
        showSaveFilePicker?: (options?: { suggestedName?: string }) => Promise<FileSystemFileHandle>;
    }
}

function mimeType(filename: string): string {
    if (filename.endsWith('.zip')) return 'application/zip';
    return 'text/plain';
}

// works in any context
function saveFileUsingLink(filename: string, content: BlobPart) {
    const blob = new Blob([content], { type: mimeType(filename) });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = filename;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
}

// requires a secure context (HTTPS or localhost)
async function saveFileUsingFilePicker(filename: string, content: BlobPart) {
    try {
        const handle = await window.showSaveFilePicker!({ suggestedName: filename });
        const writable = await handle.createWritable();
        await writable.write(content);
        await writable.close();
    } catch (err) {
        if ((err as DOMException).name !== 'AbortError') {
            console.error('Save failed:', err);
        }
    }
}

export async function saveFile(filename: string, content: BlobPart): Promise<void> {
    if (window.showSaveFilePicker) await saveFileUsingFilePicker(filename, content);
    else saveFileUsingLink(filename, content);
}
