"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const parser_js_1 = require("../src/parser.js");
const assert_1 = __importDefault(require("assert"));
const sample = `
### Get Users
GET https://api.example.com/users
Authorization: Bearer 123

### Create User
POST https://api.example.com/users
Content-Type: application/json

{
  "name": "Alice"
}

###
GET https://google.com
`;
try {
    const requests = (0, parser_js_1.parseRequests)(sample);
    console.log("Parsed requests:", JSON.stringify(requests, null, 2));
    assert_1.default.strictEqual(requests.length, 3);
    assert_1.default.strictEqual(requests[0].method, 'GET');
    assert_1.default.strictEqual(requests[0].name, 'Get Users');
    assert_1.default.strictEqual(requests[0].url, 'https://api.example.com/users');
    assert_1.default.strictEqual(requests[0].headers['Authorization'], 'Bearer 123');
    assert_1.default.strictEqual(requests[1].method, 'POST');
    assert_1.default.strictEqual(requests[1].name, 'Create User');
    assert_1.default.strictEqual(requests[1].body, '{\n  "name": "Alice"\n}');
    assert_1.default.strictEqual(requests[2].method, 'GET');
    assert_1.default.strictEqual(requests[2].url, 'https://google.com');
    console.log("✅ Parser tests passed!");
}
catch (e) {
    console.error("❌ Parser tests failed:", e);
    process.exit(1);
}
//# sourceMappingURL=parser.test.js.map