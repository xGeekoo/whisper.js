import { CacheType, ModalSubmitInteraction } from 'discord.js';
import DbController from '../db/DbController.js';
import CooldownManager from '../utilities/CooldownManager.js';
import Cryptography from '../utilities/Cryptography.js';
import WhisperEmitter from '../utilities/WhisperEmitter.js';
import escapeMD from '../utilities/escapeMD.js';

async function joinWhisperChannel(options: {
  username: string;
  groupName: string;
  modalInteraction: ModalSubmitInteraction<CacheType>;
}) {
  const { username, groupName, modalInteraction } = options;
  const userInteractionId = modalInteraction.user.id;

  let cooldown = CooldownManager.hasCooldown(userInteractionId, 'joinCanal');

  if (cooldown) {
    await modalInteraction.editReply({
      content: `Vous ne pouvez plus exécuter cette action jusqu'à <t:${Math.trunc(cooldown / 1000)}:t>.`
    });

    return;
  }

  const [hashChannelName, channel] = await DbController.findChannel(groupName);

  if (!channel) {
    let userAttempts =
      CooldownManager.getAttempts(userInteractionId, 'joinCanal') ?? 0;
    const maxAttempts = CooldownManager.getMaxAttempts('joinCanal');

    if (userAttempts + 1 === maxAttempts) {
      CooldownManager.increment(userInteractionId, 'joinCanal');
      cooldown = CooldownManager.hasCooldown(userInteractionId, 'joinCanal')!;
      await modalInteraction.editReply({
        content: `Vous avez fais trop d'erreur\nVous pouvez retentez dans <t:${Math.trunc(cooldown / 1000)}:R>.`
      });
    } else {
      CooldownManager.increment(userInteractionId, 'joinCanal');
      userAttempts++;
      await modalInteraction.editReply({
        content: `Le canal recherché (${escapeMD(groupName)}) n'est pas valide.\n(${maxAttempts - userAttempts} essais restant).`
      });
    }
  } else {
    let [hashDscId, user] = await DbController.findUser(userInteractionId);

    if (channel.bannedUsers.includes(hashDscId)) {
      return await modalInteraction.editReply(
        'Vous ne pouvez pas rejoindre ce canal'
      );
    }

    let isNewUser = false;
    if (!user) {
      user = (await DbController.createUser(userInteractionId))[1];
      isNewUser = true;
    }

    if (!isNewUser && user.channels.includes(hashChannelName)) {
      await modalInteraction.editReply({
        content: `Vous êtes déjà dans le canal (${escapeMD(groupName)}).`
      });
    } else {
      const encryptUsername = Cryptography.encryptMessage(username);

      await Promise.all([
        DbController.addToUser(userInteractionId, {
          channels: [hashChannelName],
          usernames: { [hashChannelName]: encryptUsername }
        }),
        DbController.addToChannel(groupName, { users: [hashDscId] }),
        modalInteraction.editReply({
          content: `Vous avez bien rejoin le canal (${escapeMD(groupName)}).\nPseudonyme: ${escapeMD(groupName)}`
        })
      ]);

      WhisperEmitter.updateListener(
        userInteractionId,
        groupName,
        modalInteraction
      );
    }
  }
}

export default joinWhisperChannel;
