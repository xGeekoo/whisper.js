import {
  AutocompleteInteraction,
  CacheType,
  ChatInputCommandInteraction,
  SlashCommandBuilder,
  SlashCommandOptionsOnlyBuilder,
  SlashCommandSubcommandsOnlyBuilder
} from 'discord.js';

class ChatCommand {
  constructor(
    public data:
      | SlashCommandBuilder
      | SlashCommandOptionsOnlyBuilder
      | SlashCommandSubcommandsOnlyBuilder,
    public execute: (
      interaction: ChatInputCommandInteraction<CacheType>
    ) => Promise<void>,
    public autocomplete?: (
      interaction: AutocompleteInteraction<CacheType>
    ) => Promise<void>
  ) {}
}

export default ChatCommand;
