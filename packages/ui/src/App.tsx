import { useState, useEffect } from 'react';
import { fetchFiles, fetchFileContent, saveFileContent, executeRequest } from './lib/api';
import CodeMirror from '@uiw/react-codemirror';
import { json } from '@codemirror/lang-json';
import { vscodeDark } from '@uiw/codemirror-theme-vscode';
import { Play, Save, File, Folder } from 'lucide-react';
import { parseRequests } from '@apiox/core';

// Hack to use core in browser (Vite usually needs config to support node modules, but core is clean TS)
// Check vite config/alias if this fails.

function App() {
    const [files, setFiles] = useState<string[]>([]);
    const [activeFile, setActiveFile] = useState<string | null>(null);
    const [content, setContent] = useState('');
    const [response, setResponse] = useState<any>(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        loadFiles();
    }, []);

    async function loadFiles() {
        try {
            const f = await fetchFiles();
            setFiles(f);
        } catch (e) {
            console.error(e);
        }
    }

    async function openFile(path: string) {
        try {
            const c = await fetchFileContent(path);
            setContent(c);
            setActiveFile(path);
            setResponse(null);
        } catch (e) {
            console.error(e);
        }
    }

    async function handleSave() {
        if (!activeFile) return;
        try {
            await saveFileContent(activeFile, content);
            alert('Saved!');
        } catch (e) {
            alert('Error saving');
        }
    }

    async function handleRun() {
        if (!content) return;
        setLoading(true);
        try {
            // Parse the requests locally using the Core logic
            // We likely need to expose `parseRequests` from @apiox/core to the frontend
            // For now, simpler: we send the first parsed request

            // Since we can't easily import `fs` dependent core modules in Vite without polyfills,
            // we might rely on server to parse? 
            // Actually, our parser is pure string manipulation, should be fine!
            // But `env` uses filesystem. Middleware handles env?

            // Let's manually do a simple regex or rely on server execution.
            // Actually, the server `execute` endpoint takes a `RequestDefinition`.
            // So we DO need to parse here or have an endpoint `/api/parse`.

            // Let's act like we parsed it:
            // For MVP, just send text and let server parse? No, server expects RequestDefinition.

            // TEMPORARY: Simple manual parse request for MVP demo until we fix Core import in Vite
            const firstLine = content.split('\n').find(l => l.startsWith('GET') || l.startsWith('POST'));
            if (!firstLine) return;
            const [method, url] = firstLine.split(' ');

            const req = {
                method,
                url,
                headers: {},
                body: content.includes('\n\n') ? content.split('\n\n')[1] : undefined
            };

            const res = await executeRequest(req, {});
            setResponse(res);
        } catch (e: any) {
            setResponse({ error: e.message });
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="flex h-screen w-full bg-background text-foreground overflow-hidden">
            {/* Sidebar */}
            <div className="w-64 border-r border-border bg-card flex flex-col">
                <div className="p-4 font-bold border-b border-border">Apiox</div>
                <div className="flex-1 overflow-auto p-2">
                    {files.map(f => (
                        <div
                            key={f}
                            onClick={() => openFile(f)}
                            className={`p-2 cursor-pointer hover:bg-accent rounded flex items-center gap-2 text-sm truncate ${activeFile === f ? 'bg-accent text-accent-foreground' : 'text-muted-foreground'}`}
                        >
                            <File size={14} />
                            {f.split('/').pop()}
                        </div>
                    ))}
                </div>
            </div>

            {/* Main Editor */}
            <div className="flex-1 flex flex-col min-w-0">
                <div className="h-12 border-b border-border flex items-center px-4 justify-between bg-card">
                    <span className="text-sm font-medium">{activeFile ? activeFile.split('/').pop() : 'No file selected'}</span>
                    <div className="flex gap-2">
                        <button onClick={handleSave} className="p-2 hover:bg-accent rounded" title="Save">
                            <Save size={18} />
                        </button>
                        <button onClick={handleRun} disabled={loading} className="p-2 bg-green-600 hover:bg-green-700 text-white rounded flex items-center gap-2 px-4 shadow-sm transition-all" title="Run">
                            <Play size={18} /> Run
                        </button>
                    </div>
                </div>
                <div className="flex-1 overflow-auto bg-[#1e1e1e]">
                    <CodeMirror
                        value={content}
                        height="100%"
                        theme={vscodeDark}
                        extensions={[json()]} // TODO: Add HTTP syntax
                        onChange={(val) => setContent(val)}
                        className="text-base"
                    />
                </div>
            </div>

            {/* Response Pane */}
            <div className="w-1/3 border-l border-border bg-card flex flex-col">
                <div className="p-3 border-b border-border font-medium bg-muted/30">Response</div>
                <div className="flex-1 overflow-auto p-4 font-mono text-sm">
                    {loading && <div className="text-muted-foreground animate-pulse">Running request...</div>}
                    {response && (
                        <div className="space-y-4">
                            <div className="flex items-center gap-2 mb-2">
                                <span className={`px-2 py-1 rounded text-xs font-bold ${response.status < 300 ? 'bg-green-500/20 text-green-500' : 'bg-red-500/20 text-red-500'}`}>
                                    {response.status} {response.statusText}
                                </span>
                                <span className="text-xs text-muted-foreground">{response.time}ms</span>
                                <span className="text-xs text-muted-foreground">{response.size}B</span>
                            </div>

                            <div className="bg-muted/50 p-2 rounded text-xs mb-4">
                                {Object.entries(response.headers || {}).map(([k, v]) => (
                                    <div key={k} className="grid grid-cols-[100px_1fr] gap-2">
                                        <span className="text-muted-foreground">{k}:</span>
                                        <span className="truncate">{String(v)}</span>
                                    </div>
                                ))}
                            </div>

                            <pre className="whitespace-pre-wrap break-all text-xs text-foreground/90">
                                {JSON.stringify(response.body, null, 2)}
                            </pre>
                        </div>
                    )}
                    {!response && !loading && (
                        <div className="text-muted-foreground text-center mt-10">
                            Ready to execute
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

export default App
