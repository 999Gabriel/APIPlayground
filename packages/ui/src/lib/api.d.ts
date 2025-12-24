export interface ApiFile {
    path: string;
    name: string;
    type: 'file' | 'dir';
    children?: ApiFile[];
}
export declare function fetchFiles(): Promise<string[]>;
export declare function fetchFileContent(path: string): Promise<string>;
export declare function saveFileContent(path: string, content: string): Promise<void>;
export declare function executeRequest(request: any, env: any): Promise<any>;
//# sourceMappingURL=api.d.ts.map