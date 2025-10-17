import { ClientEvents } from 'discord.js';

class MyEvents<T extends keyof ClientEvents = keyof ClientEvents> {
  public constructor(
    public name: T,
    public once: boolean,
    public execute: (...args: ClientEvents[T]) => Promise<void>
  ) {}
}

export default MyEvents;
