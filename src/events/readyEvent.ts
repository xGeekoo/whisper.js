import { Events } from 'discord.js';
import MyEvents from '../utilities/MyEvents.js';

const readyEvent = new MyEvents(Events.ClientReady, true, async readyClient => {
  console.log(`Ready! Logged in as ${readyClient.user.tag}`);
});

export default readyEvent;
