"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.executeRequest = executeRequest;
const env_js_1 = require("./env.js");
async function executeRequest(req, env = {}) {
    // 1. Resolve Environment Variables
    const method = (0, env_js_1.resolveEnv)(req.method, env);
    const url = (0, env_js_1.resolveEnv)(req.url, env);
    const headers = {};
    for (const [k, v] of Object.entries(req.headers)) {
        headers[(0, env_js_1.resolveEnv)(k, env)] = (0, env_js_1.resolveEnv)(v, env);
    }
    const body = req.body ? (0, env_js_1.resolveEnv)(req.body, env) : undefined;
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
        const resHeaders = {};
        response.headers.forEach((val, key) => {
            resHeaders[key] = val;
        });
        const blob = await response.blob();
        const size = blob.size;
        const text = await blob.text();
        // Try JSON parse
        let parsedBody = text;
        // Simple check for JSON content type
        const contentType = resHeaders['content-type'] || '';
        if (contentType.includes('application/json') || (text.startsWith('{') || text.startsWith('['))) {
            try {
                parsedBody = JSON.parse(text);
            }
            catch {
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
    }
    catch (error) {
        throw new Error(`Request Failed: ${error.message}`);
    }
}
//# sourceMappingURL=executor.js.map