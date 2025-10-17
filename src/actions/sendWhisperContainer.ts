import {
  CacheType,
  ChatInputCommandInteraction,
  Message,
  MessageFlags,
  OmitPartialGroupDMChannel
} from 'discord.js';
import whisperContainer, {
  whisperButtonsRow
} from '../components/whisperContainer.js';

async function sendWhisperContainer(
  interOrMsg:
    | ChatInputCommandInteraction<CacheType>
    | OmitPartialGroupDMChannel<Message>
) {
  if (interOrMsg instanceof ChatInputCommandInteraction) {
    await interOrMsg.reply({
      components: [whisperContainer, whisperButtonsRow],
      flags: [MessageFlags.IsComponentsV2, MessageFlags.Ephemeral]
    });
  } else {
    if (!interOrMsg.member?.roles.cache.has(process.env.SHOW_WHISPER_ROLE!))
      return;

    await Promise.all([
      interOrMsg.channel.send({
        components: [whisperContainer, whisperButtonsRow],
        flags: [MessageFlags.IsComponentsV2]
      }),
      interOrMsg.delete()
    ]);
  }
}

export default sendWhisperContainer;
