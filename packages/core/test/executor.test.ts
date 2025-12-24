import { executeRequest } from '../src/executor.js';
import assert from 'assert';

// Mock Fetch
const originalFetch = global.fetch;

// @ts-ignore
global.fetch = async (url: string, options: any) => {
    if (url === 'https://api.test.com/users') {
        return {
            status: 200,
            statusText: 'OK',
            headers: new Map([
                ['content-type', 'application/json'],
                ['x-test', 'true']
            ]),
            blob: async () => ({
                size: 15,
                text: async () => '{"id": 1}'
            })
        };
    }
    throw new Error("Network Error");
};

async function runTest() {
    try {
        const req = {
            method: 'GET',
            url: '{{BASE}}/users',
            headers: {
                'Authorization': 'Bearer {{TOKEN}}'
            }
        };

        const env = {
            BASE: 'https://api.test.com',
            TOKEN: 'abc'
        };

        const res = await executeRequest(req, env);

        console.log("Response:", res);

        assert.strictEqual(res.status, 200);
        assert.deepStrictEqual(res.body, { id: 1 });
        assert.strictEqual(res.headers['x-test'], 'true');
        console.log("✅ Executor tests passed!");

    } catch (e) {
        console.error("❌ Executor failed:", e);
        process.exit(1);
    } finally {
        global.fetch = originalFetch;
    }
}

runTest();
