export function parseEnvFile(content: string): Record<string, string> {
    const env: Record<string, string> = {};
    // Normalize line endings
    const lines = content.replace(/\r\n/g, '\n').split('\n');

    for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;

        // Simple key=value parser
        const match = trimmed.match(/^([\w_]+)=(.*)$/);
        if (match) {
            const key = match[1];
            let val = match[2].trim();

            // Remove surrounding quotes if present
            if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
                val = val.slice(1, -1);
            }

            env[key] = val;
        }
    }
    return env;
}

export function resolveEnv(content: string, env: Record<string, string>): string {
    let currentString = content;
    let depth = 0;
    const maxDepth = 5; // Detect cycles or deep nesting

    while (depth < maxDepth) {
        let replaced = false;
        const nextString = currentString.replace(/{{\s*([\w_]+)\s*}}/g, (match, key) => {
            if (Object.prototype.hasOwnProperty.call(env, key)) {
                replaced = true;
                return env[key];
            }
            return match;
        });

        if (!replaced) break;
        if (nextString === currentString) break;

        currentString = nextString;
        depth++;
    }

    return currentString;
}
