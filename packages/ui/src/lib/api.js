export async function fetchFiles() {
    const res = await fetch('/api/files');
    if (!res.ok)
        throw new Error('Failed to fetch files');
    const data = await res.json();
    return data.files;
}
export async function fetchFileContent(path) {
    const res = await fetch(`/api/file?path=${encodeURIComponent(path)}`);
    if (!res.ok)
        throw new Error('Failed to read file');
    const data = await res.json();
    return data.content;
}
export async function saveFileContent(path, content) {
    const res = await fetch('/api/file', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path, content })
    });
    if (!res.ok)
        throw new Error('Failed to save file');
}
export async function executeRequest(request, env) {
    const res = await fetch('/api/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ request, env })
    });
    if (!res.ok)
        throw new Error('Failed to execute request');
    return await res.json();
}
//# sourceMappingURL=api.js.map