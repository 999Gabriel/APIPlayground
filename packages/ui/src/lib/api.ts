export interface ApiFile {
    path: string;
    name: string;
    type: 'file' | 'dir';
    children?: ApiFile[];
}

export async function fetchFiles(): Promise<string[]> {
    const res = await fetch('/api/files');
    if (!res.ok) throw new Error('Failed to fetch files');
    const data = await res.json();
    return data.files;
}

export async function fetchFileContent(path: string): Promise<string> {
    const res = await fetch(`/api/file?path=${encodeURIComponent(path)}`);
    if (!res.ok) throw new Error('Failed to read file');
    const data = await res.json();
    return data.content;
}

export async function saveFileContent(path: string, content: string): Promise<void> {
    const res = await fetch('/api/file', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path, content })
    });
    if (!res.ok) throw new Error('Failed to save file');
}

export async function executeRequest(request: any, env: any) {
    const res = await fetch('/api/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ request, env })
    });
    if (!res.ok) throw new Error('Failed to execute request');
    return await res.json();
}
