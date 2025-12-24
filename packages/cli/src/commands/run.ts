import { Command } from 'commander';
import { readFile } from 'fs/promises';
import path from 'path';
import chalk from 'chalk';
import { parseRequests, executeRequest, parseEnvFile } from '@apiox/core';

export const runCommand = new Command('run')
    .description('Run requests from a .http file')
    .argument('<file>', 'Path to .http file')
    .option('-e, --env <file>', 'Path to .env file')
    .action(async (filePath, options) => {
        try {
            const absolutePath = path.resolve(process.cwd(), filePath);
            console.log(chalk.blue(`Reading ${absolutePath}...`));

            const content = await readFile(absolutePath, 'utf-8');
            const requests = parseRequests(content);

            if (requests.length === 0) {
                console.log(chalk.yellow('No requests found in file.'));
                return;
            }

            console.log(chalk.gray(`Found ${requests.length} requests.`));

            // Load Env
            let env: Record<string, string> = {};
            if (options.env) {
                try {
                    const envPath = path.resolve(process.cwd(), options.env);
                    const envContent = await readFile(envPath, 'utf-8');
                    env = parseEnvFile(envContent);
                    console.log(chalk.gray(`Loaded env from ${options.env}`));
                } catch (e: any) {
                    console.warn(chalk.yellow(`Warning: Could not load env file: ${e.message}`));
                }
            }

            for (const req of requests) {
                const name = req.name || `${req.method} ${req.url}`;
                console.log(chalk.bold(`\n▶ Running: ${name}`));

                try {
                    const res = await executeRequest(req, env);

                    const color = res.status < 300 ? chalk.green : res.status < 400 ? chalk.yellow : chalk.red;
                    console.log(color(`  Status: ${res.status} ${res.statusText}`));
                    console.log(chalk.gray(`  Time: ${res.time}ms | Size: ${res.size} bytes`));

                } catch (err: any) {
                    console.error(chalk.red(`  Failed: ${err.message}`));
                }
            }

        } catch (error: any) {
            console.error(chalk.red(`Error: ${error.message}`));
            process.exit(1);
        }
    });
