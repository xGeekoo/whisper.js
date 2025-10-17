import { CacheType, ModalSubmitInteraction } from 'discord.js';
import DbController from '../db/DbController.js';
import Cryptography from '../utilities/Cryptography.js';
import WhisperEmitter from '../utilities/WhisperEmitter.js';
import escapeMD from '../utilities/escapeMD.js';

async function createWhisperChannel(options: {
  username: string;
  groupName: string;
  modalInteraction: ModalSubmitInteraction<CacheType>;
}) {
  const { username, groupName, modalInteraction } = options;
  const userInteractionId = modalInteraction.user.id;
  const channel = (await DbController.findChannel(groupName))[1];

  if (channel) {
    await modalInteraction.editReply({
      content: 'Veuillez choisir un autre nom de groupe.'
    });
  } else {
    let ownerDb = (await DbController.findUser(userInteractionId))[1];

    if (!ownerDb) {
      ownerDb = (await DbController.createUser(userInteractionId))[1];
    }

    const [hashChannelName] = await DbController.createChannel(
      groupName,
      userInteractionId
    );

    const encryptUsername = Cryptography.encryptMessage(username);

    await Promise.all([
      DbController.addToUser(userInteractionId, {
        channels: [hashChannelName],
        usernames: { [hashChannelName]: encryptUsername }
      }),
      modalInteraction.editReply({
        content: `Votre canal a bien été créé.\nPseudonyme: ${escapeMD(username)}\nNom du groupe: ${escapeMD(groupName)}`
      })
    ]);

    WhisperEmitter.updateListener(
      userInteractionId,
      groupName,
      modalInteraction
    );
  }
}

export default createWhisperChannel;
