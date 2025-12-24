export interface RequestDefinition {
    name?: string;
    method: string;
    url: string;
    headers: Record<string, string>;
    body?: string;
}

export function parseRequests(content: string): RequestDefinition[] {
    // Normalize line endings to LF
    const normalized = content.replace(/\r\n/g, '\n');

    // Split by separator '###'
    // The split might result in an empty first element if the file starts with ###, or content before the first ###.
    // We treat content before the first ### as a request if it has method/url, otherwise it's just preamble/comments.
    // Actually, standard behavior: if no ###, the whole file is one request.
    // If there are ###, they separate requests.

    const chunks = normalized.split(/(?:^|\n)###/g);

    const requests: RequestDefinition[] = [];

    for (const chunk of chunks) {
        if (!chunk.trim()) continue;

        const lines = chunk.split('\n');
        let name: string | undefined;

        // Check if the separator line had a name (it would be in the matching group if we used capture, 
        // but here we splitted. The split consumes the ###.
        // Wait, the name is usually on the same line as ###. 
        // Splitting by `\n###` means the text after ### matches the start of the next chunk.

        // Let's refine the split.
        // Actually, splitting consumes the separator. 
        // If I have:
        // ### My Request
        // GET /
        //
        // The split on `###` will leave " My Request\nGET /..." in the chunk.
        // So the first line of the chunk might be the name.

        let firstLineIdx = 0;
        const firstLine = lines[0].trim();

        // Heuristic: If the first line doesn't look like an HTTP method, treat it as a name.
        // Common methods: GET, POST, PUT, DELETE, PATCH, OPTIONS, HEAD
        // We use strict uppercase to avoid confusing "Get Users" (Title) with "GET /users" (Method)
        const methodRegex = /^(GET|POST|PUT|DELETE|PATCH|OPTIONS|HEAD|TRACE|CONNECT)\s+/;

        if (!methodRegex.test(firstLine) && firstLine.length > 0) {
            name = firstLine;
            firstLineIdx++;
        }

        // Find the Request Line (Method URL)
        let method: string | undefined;
        let url: string | undefined;

        // Skip empty lines/comments until we find the request line
        while (firstLineIdx < lines.length) {
            const line = lines[firstLineIdx].trim();
            if (line && !line.startsWith('//') && !line.startsWith('#')) {
                const match = line.match(/^([A-Z]+)\s+(.+)$/);
                if (match) {
                    method = match[1];
                    url = match[2];
                    firstLineIdx++;
                    break; // Found it
                }
            }
            firstLineIdx++;
        }

        if (!method || !url) {
            // Could not find a request in this chunk
            continue;
        }

        // Parse Headers
        const headers: Record<string, string> = {};
        while (firstLineIdx < lines.length) {
            const line = lines[firstLineIdx];
            if (line.trim() === '') {
                // Empty line marks end of headers
                firstLineIdx++;
                break;
            }

            const headerMatch = line.match(/^([^:]+):\s*(.*)$/);
            if (headerMatch) {
                headers[headerMatch[1]] = headerMatch[2].trim();
            }
            firstLineIdx++;
        }

        // Parse Body
        // The rest of the chunk is body
        const bodyLines = lines.slice(firstLineIdx);
        const body = bodyLines.join('\n').trim();

        requests.push({
            name,
            method,
            url,
            headers,
            body: body || undefined
        });
    }

    return requests;
}
