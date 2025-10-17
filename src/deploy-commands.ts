import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';
import {
  REST,
  RESTPostAPIChatInputApplicationCommandsJSONBody,
  Routes
} from 'discord.js';
import ChatCommand from './utilities/ChatCommand.js';

const commands: RESTPostAPIChatInputApplicationCommandsJSONBody[] = [];

const commandsDir = fs.readdirSync(path.join(import.meta.dirname, 'commands'), {
  withFileTypes: true,
  recursive: true
});

for (const cmd of commandsDir) {
  if (!cmd.isFile()) continue;
  if (cmd.name.endsWith('d.ts')) continue;
  if (!cmd.name.endsWith('.js') && !cmd.name.endsWith('.ts')) continue;

  const commandPath = url.pathToFileURL(
    path.join(cmd.parentPath, cmd.name)
  ).href;

  const module: Record<string, unknown> = await import(commandPath);

  if (module.default instanceof ChatCommand) {
    const chatCommand: ChatCommand = module.default;
    commands.push(chatCommand.data.toJSON());
  } else {
    console.warn(
      `[WARNING] ${commandPath} is not an instance of ${ChatCommand.name}`
    );
  }
}

const rest = new REST().setToken(process.env.DISCORD_TOKEN!);

try {
  console.log(
    `Started refreshing ${commands.length} application (/) commands.`
  );

  const data = (await rest.put(
    Routes.applicationGuildCommands(
      process.env.CLIENT_ID!,
      process.env.GUILD_ID!
    ),
    { body: commands }
  )) as Record<string, unknown>[];

  console.log(`Successfully reloaded ${data.length} application (/) commands.`);
} catch (error) {
  console.error(error);
}
