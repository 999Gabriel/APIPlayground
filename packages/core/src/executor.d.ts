import { RequestDefinition } from './parser.js';
export interface ResponseObject {
    status: number;
    statusText: string;
    headers: Record<string, string>;
    body: unknown;
    time: number;
    size: number;
}
export declare function executeRequest(req: RequestDefinition, env?: Record<string, string>): Promise<ResponseObject>;
//# sourceMappingURL=executor.d.ts.map