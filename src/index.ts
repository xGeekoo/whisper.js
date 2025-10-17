import 'dotenv/config';
import { Client, GatewayIntentBits } from 'discord.js';
import ChatCommand from './utilities/ChatCommand.js';
import loadCommands from './utilities/loadCommands.js';
import loadEvents from './utilities/loadEvents.js';
import DbController from './db/DbController.js';

declare module 'discord.js' {
  interface Client {
    commands: Map<string, ChatCommand>;
  }
}

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers
  ]
});

client.commands = new Map();

await loadCommands(client);
await loadEvents(client);

client.login(process.env.DISCORD_TOKEN);

try {
  await DbController.deleteOldMessages();
} catch (err) {
  console.error(err);
}

setInterval(async () => {
  try {
    await DbController.deleteOldMessages();
  } catch (err) {
    console.error(err);
  }
}, 3_600_000);
