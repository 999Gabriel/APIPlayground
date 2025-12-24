#!/usr/bin/env node
import { Command } from 'commander';
import { runCommand } from './commands/run.js';
import { serveCommand } from './commands/serve.js';
const program = new Command();
program
    .name('apiox')
    .description('Local-first API Playground CLI')
    .version('0.1.0');
program.addCommand(runCommand);
program.addCommand(serveCommand);
program.parse();
//# sourceMappingURL=index.js.map