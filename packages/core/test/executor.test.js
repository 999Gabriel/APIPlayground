"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const executor_js_1 = require("../src/executor.js");
const assert_1 = __importDefault(require("assert"));
// Mock Fetch
const originalFetch = global.fetch;
// @ts-ignore
global.fetch = async (url, options) => {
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
        const res = await (0, executor_js_1.executeRequest)(req, env);
        console.log("Response:", res);
        assert_1.default.strictEqual(res.status, 200);
        assert_1.default.deepStrictEqual(res.body, { id: 1 });
        assert_1.default.strictEqual(res.headers['x-test'], 'true');
        console.log("✅ Executor tests passed!");
    }
    catch (e) {
        console.error("❌ Executor failed:", e);
        process.exit(1);
    }
    finally {
        global.fetch = originalFetch;
    }
}
runTest();
//# sourceMappingURL=executor.test.js.map