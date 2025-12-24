export interface RequestDefinition {
    name?: string;
    method: string;
    url: string;
    headers: Record<string, string>;
    body?: string;
}
export declare function parseRequests(content: string): RequestDefinition[];
//# sourceMappingURL=parser.d.ts.map