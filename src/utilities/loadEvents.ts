import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';
import { Client } from 'discord.js';
import MyEvents from './MyEvents.js';

async function loadEvents(client: Client) {
  const eventsDir = fs.readdirSync(
    path.join(import.meta.dirname, '..', 'events'),
    {
      withFileTypes: true,
      recursive: true
    }
  );

  for (const event of eventsDir) {
    if (!event.isFile()) continue;
    if (event.name.endsWith('d.ts')) continue;
    if (!event.name.endsWith('.js') && !event.name.endsWith('.ts')) continue;

    const eventPath = url.pathToFileURL(
      path.join(event.parentPath, event.name)
    ).href;

    const module: Record<string, unknown> = await import(eventPath);

    if (module.default instanceof MyEvents) {
      const myEvents: MyEvents = module.default;
      client[myEvents.once ? 'once' : 'on'](myEvents.name, myEvents.execute);
    } else {
      console.warn(
        `[WARNING] ${eventPath} is not an instance of ${MyEvents.name}.`
      );
    }
  }
}

export default loadEvents;
