import { RequestDefinition } from './parser.js';
import { resolveEnv } from './env.js';

export interface ResponseObject {
    status: number;
    statusText: string;
    headers: Record<string, string>;
    body: unknown;
    time: number;
    size: number;
}

export async function executeRequest(
    req: RequestDefinition,
    env: Record<string, string> = {}
): Promise<ResponseObject> {

    // 1. Resolve Environment Variables
    const method = resolveEnv(req.method, env);
    const url = resolveEnv(req.url, env);
    const headers: Record<string, string> = {};
    for (const [k, v] of Object.entries(req.headers)) {
        headers[resolveEnv(k, env)] = resolveEnv(v, env);
    }

    const body = req.body ? resolveEnv(req.body, env) : undefined;

    // 2. Prepare Fetch
    const start = performance.now();

    try {
        const response = await fetch(url, {
            method,
            headers,
            body: (method === 'GET' || method === 'HEAD') ? undefined : body
        });

        const end = performance.now();
        const time = Math.round(end - start);

        // 3. Process Response
        const resHeaders: Record<string, string> = {};
        response.headers.forEach((val, key) => {
            resHeaders[key] = val;
        });

        const blob = await response.blob();
        const size = blob.size;
        const text = await blob.text();

        // Try JSON parse
        let parsedBody: unknown = text;
        // Simple check for JSON content type
        const contentType = resHeaders['content-type'] || '';
        if (contentType.includes('application/json') || (text.startsWith('{') || text.startsWith('['))) {
            try {
                parsedBody = JSON.parse(text);
            } catch {
                // Ignore parse error, keep as text
            }
        }

        return {
            status: response.status,
            statusText: response.statusText,
            headers: resHeaders,
            body: parsedBody,
            time,
            size
        };

    } catch (error: any) {
        throw new Error(`Request Failed: ${error.message}`);
    }
}
