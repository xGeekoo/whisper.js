import {
  CacheType,
  ChatInputCommandInteraction,
  MessageFlags,
  ModalSubmitInteraction
} from 'discord.js';
import escapeMD from './escapeMD.js';

type InteractionList =
  | ChatInputCommandInteraction<CacheType>
  | ModalSubmitInteraction<CacheType>;

class WhisperEmitter {
  private static listeners = new Map<string, Map<string, InteractionList>>();
  private static timeouts = new Map<string, Map<string, NodeJS.Timeout>>();
  private static timeoutMs = 600_000;

  static getGroupListeners(groupName: string) {
    return this.listeners.get(groupName);
  }

  static updateListener(
    dscUserId: string,
    groupName: string,
    interaction: InteractionList
  ) {
    let groupListeners = this.listeners.get(groupName);
    let groupTimeouts = this.timeouts.get(groupName);

    if (!groupListeners) {
      groupListeners = new Map();
      this.listeners.set(groupName, groupListeners);
    }

    if (!groupTimeouts) {
      groupTimeouts = new Map();
      this.timeouts.set(groupName, groupTimeouts);
    }

    groupListeners.set(dscUserId, interaction);

    const currentTimeout = groupTimeouts.get(dscUserId);

    if (currentTimeout) {
      clearTimeout(currentTimeout);
    }

    const newTimeout = setTimeout(async () => {
      try {
        const interaction = groupListeners.get(dscUserId);
        if (!interaction) throw new Error('No interaction found.');

        await interaction.followUp({
          content: `Le temps accordé pour recevoir les messages du groupe ${escapeMD(groupName)} vient d'être dépassé.\nPour continuer à recevoir des messages, utilisez la commande /whisper send ou /whisper listen.`,
          flags: MessageFlags.Ephemeral
        });

        groupListeners.delete(dscUserId);
        groupTimeouts.delete(dscUserId);
        if (groupListeners.size === 0) this.listeners.delete(groupName);
        if (groupTimeouts.size === 0) this.timeouts.delete(groupName);
      } catch (err) {
        console.error(err);
      }
    }, this.timeoutMs);

    groupTimeouts.set(dscUserId, newTimeout);
  }

  static removeUserFromListener(dscUserId: string, groupName: string) {
    console.log(dscUserId, groupName);
    const groupListeners = this.listeners.get(groupName);
    const groupTimeouts = this.timeouts.get(groupName);

    console.log(groupListeners);
    console.log(groupTimeouts);

    if (groupListeners) {
      groupListeners.delete(dscUserId);
      if (groupListeners.size === 0) this.listeners.delete(groupName);
    }

    if (groupTimeouts) {
      const timeout = groupTimeouts.get(dscUserId);
      if (timeout) {
        clearTimeout(timeout);
        groupTimeouts.delete(dscUserId);
      }
      if (groupTimeouts.size === 0) this.timeouts.delete(groupName);
    }
  }

  static removeAllUsersFromGroup(groupName: string) {
    const groupTimeouts = this.timeouts.get(groupName);

    if (groupTimeouts) {
      for (const timeout of groupTimeouts.values()) {
        clearTimeout(timeout);
      }
    }

    this.timeouts.delete(groupName);
    this.listeners.delete(groupName);
  }
}

export default WhisperEmitter;
