import { Command } from 'commander';
import chalk from 'chalk';
import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import path from 'path';
import fs from 'fs/promises';
import { executeRequest, parseEnvFile } from '@apiox/core';
export const serveCommand = new Command('serve')
    .description('Start the local API Playground server')
    .option('-p, --port <number>', 'Port to listen on', '3000')
    .option('-d, --dir <path>', 'Directory to serve', '.')
    .action(async (options) => {
    const app = express();
    const port = parseInt(options.port);
    const rootDir = path.resolve(process.cwd(), options.dir);
    app.use(cors());
    app.use(bodyParser.json());
    app.use(bodyParser.text({ type: '*/*' }));
    // API: List Files
    app.get('/api/files', async (req, res) => {
        try {
            // Recursively find .http and .env files
            const files = await findFiles(rootDir);
            res.json({ files });
        }
        catch (e) {
            res.status(500).json({ error: e.message });
        }
    });
    // API: Read File
    app.get('/api/file', async (req, res) => {
        const relativePath = req.query.path;
        if (!relativePath)
            return res.status(400).json({ error: "Missing path" });
        const absPath = path.resolve(rootDir, relativePath);
        if (!absPath.startsWith(rootDir)) {
            return res.status(403).json({ error: "Access denied" });
        }
        try {
            const content = await fs.readFile(absPath, 'utf-8');
            res.json({ content });
        }
        catch (e) {
            res.status(404).json({ error: "File not found" });
        }
    });
    // API: Write File
    app.post('/api/file', async (req, res) => {
        const { path: relativePath, content } = req.body;
        if (!relativePath)
            return res.status(400).json({ error: "Missing path" });
        const absPath = path.resolve(rootDir, relativePath);
        if (!absPath.startsWith(rootDir)) {
            return res.status(403).json({ error: "Access denied" });
        }
        try {
            await fs.writeFile(absPath, content, 'utf-8');
            res.json({ success: true });
        }
        catch (e) {
            res.status(500).json({ error: e.message });
        }
    });
    // API: Execute Request
    app.post('/api/execute', async (req, res) => {
        try {
            const { request, env: envData } = req.body;
            // request is a RequestDefinition object
            // envData can be an object or a path to .env file
            let env = {};
            if (typeof envData === 'string' && envData) {
                // It's a path
                const envPath = path.resolve(rootDir, envData);
                const envContent = await fs.readFile(envPath, 'utf-8');
                env = parseEnvFile(envContent);
            }
            else if (typeof envData === 'object') {
                env = envData;
            }
            const response = await executeRequest(request, env);
            res.json(response);
        }
        catch (e) {
            res.status(500).json({ error: e.message });
        }
    });
    // Serve UI Static Files (Todo: Build UI and point here)
    // For dev, we might just proxy or let separate vite server run
    // For MVP, we'll assume we are running this in root and users run vite separately OR we serve dist
    const uiDist = path.resolve(__dirname, '../../../ui/dist');
    // Check if dist exists
    try {
        await fs.access(uiDist);
        app.use(express.static(uiDist));
        app.get('*', (req, res) => {
            res.sendFile(path.join(uiDist, 'index.html'));
        });
        console.log(chalk.green(`Serving UI from ${uiDist}`));
    }
    catch {
        console.log(chalk.yellow(`UI build not found at ${uiDist}. APIs are ready.`));
    }
    app.listen(port, () => {
        console.log(chalk.blue(`Apiox Server running at http://localhost:${port}`));
        console.log(chalk.gray(`Serving files from: ${rootDir}`));
    });
});
async function findFiles(dir) {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    const files = [];
    for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            if (entry.name === 'node_modules' || entry.name.startsWith('.'))
                continue;
            const subFiles = await findFiles(fullPath);
            files.push(...subFiles);
        }
        else {
            if (entry.name.endsWith('.http') || entry.name.endsWith('.env')) {
                files.push(fullPath);
            }
        }
    }
    return files;
}
//# sourceMappingURL=serve.js.map