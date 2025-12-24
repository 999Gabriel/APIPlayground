"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const env_js_1 = require("../src/env.js");
const assert_1 = __importDefault(require("assert"));
// Test Parse
const envFile = `
BASE_URL=https://api.example.com
TOKEN="s3cret"
# Comment
USER_ID=42
`;
const env = (0, env_js_1.parseEnvFile)(envFile);
assert_1.default.strictEqual(env['BASE_URL'], 'https://api.example.com');
assert_1.default.strictEqual(env['TOKEN'], 's3cret');
assert_1.default.strictEqual(env['USER_ID'], '42');
// Test Resolve
const template = "GET {{BASE_URL}}/users/{{USER_ID}}";
const resolved = (0, env_js_1.resolveEnv)(template, env);
assert_1.default.strictEqual(resolved, 'GET https://api.example.com/users/42');
// Test Recursive
const recursiveEnv = {
    HOST: 'localhost',
    PORT: '3000',
    BASE: 'http://{{HOST}}:{{PORT}}'
};
const recTemplate = "{{BASE}}/api";
const recResolved = (0, env_js_1.resolveEnv)(recTemplate, recursiveEnv);
assert_1.default.strictEqual(recResolved, 'http://localhost:3000/api');
console.log("✅ Env tests passed!");
//# sourceMappingURL=env.test.js.map