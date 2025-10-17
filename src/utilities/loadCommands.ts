import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';
import { Client } from 'discord.js';
import ChatCommand from './ChatCommand.js';

async function loadCommands(client: Client) {
  const commandsDir = fs.readdirSync(
    path.join(import.meta.dirname, '..', 'commands'),
    {
      withFileTypes: true,
      recursive: true
    }
  );

  for (const cmd of commandsDir) {
    if (!cmd.isFile()) continue;
    if (cmd.name.endsWith('d.ts')) continue;
    if (!cmd.name.endsWith('.js') && !cmd.name.endsWith('.ts')) continue;

    const commandPath = url.pathToFileURL(
      path.join(cmd.parentPath, cmd.name)
    ).href;

    const module: Record<string, unknown> = await import(commandPath);

    if (module.default instanceof ChatCommand) {
      const chatCommand = module.default;
      client.commands.set(chatCommand.data.name, chatCommand);
    } else {
      console.warn(
        `[WARNING] ${commandPath} is not an instance of ${ChatCommand.name}.`
      );
    }
  }
}

export default loadCommands;
