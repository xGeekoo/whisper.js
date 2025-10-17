import path from 'node:path';
import fs from 'node:fs/promises';
import { UUID } from 'node:crypto';
import { QuickDB } from 'quick.db';
import Cryptography from '../utilities/Cryptography.js';
import { MyFile } from '../types/customTypes.js';

interface IChannel {
  name: string;
  owner: string;
  users: string[];
  messages: UUID[];
  bannedUsers: string[];
  timeoutUsers: Record<string, number>;
}

interface IMessage {
  content: string;
  filesName: string[];
  user: string;
  channel: string;
  createdAt: number;
}

interface IUser {
  dscUserId: string;
  uuid: UUID;
  usernames: Record<string, string>;
  channels: string[];
  messages: UUID[];
}

const db = new QuickDB({
  filePath: path.join(import.meta.dirname, '..', 'db.sqlite')
});

const [Channel, Message, User] = await Promise.all([
  db.tableAsync('channels'),
  db.tableAsync('messages'),
  db.tableAsync('users')
]);

class DbController {
  static async findUser(dscUserId: string) {
    const hashDscUserId = Cryptography.hashMessage(dscUserId);

    return [hashDscUserId, await User.get<IUser>(hashDscUserId)] as const;
  }

  static async createUser(dscUserId: string) {
    const hashDscUserId = Cryptography.hashMessage(dscUserId);
    const encryptDscUserId = Cryptography.encryptMessage(dscUserId);

    return [
      hashDscUserId,
      await User.set<IUser>(hashDscUserId, {
        dscUserId: encryptDscUserId,
        uuid: crypto.randomUUID(),
        channels: [],
        messages: [],
        usernames: {}
      })
    ] as const;
  }

  static async addToUser(
    dscUserId: string,
    content: {
      channels?: string[];
      messages?: UUID[];
      usernames?: IUser['usernames'];
    }
  ) {
    const [hashDscUserId, user] = await this.findUser(dscUserId);
    if (!user) throw new Error(`The user ${dscUserId} doesn't exist.`);

    const { channels = [], messages = [], usernames = {} } = content;
    return [
      hashDscUserId,
      await User.set<IUser>(hashDscUserId, {
        ...user,
        channels: [...user.channels, ...channels],
        messages: [...user.messages, ...messages],
        usernames: { ...user.usernames, ...usernames }
      })
    ] as const;
  }

  static async findChannel(channelName: string) {
    const hashChannelName = Cryptography.hashMessage(channelName);

    return [
      hashChannelName,
      await Channel.get<IChannel>(hashChannelName)
    ] as const;
  }

  static async createChannel(channelName: string, dscUserId: string) {
    const hashChannelName = Cryptography.hashMessage(channelName);
    const encryptChannelName = Cryptography.encryptMessage(channelName);
    const hashDscUserId = Cryptography.hashMessage(dscUserId);

    return [
      hashChannelName,
      await Channel.set<IChannel>(hashChannelName, {
        name: encryptChannelName,
        owner: hashDscUserId,
        messages: [],
        users: [hashDscUserId],
        bannedUsers: [],
        timeoutUsers: {}
      })
    ] as const;
  }

  static async addToChannel(
    channelName: string,
    content: { messages?: UUID[]; users?: string[] }
  ) {
    const [hashChannelName, channel] = await this.findChannel(channelName);
    if (!channel) throw new Error(`The channel ${channelName} doesn't exist.`);

    const { messages = [], users = [] } = content;

    return [
      hashChannelName,
      await Channel.set<IChannel>(hashChannelName, {
        ...channel,
        messages: [...channel.messages, ...messages],
        users: [...channel.users, ...users]
      })
    ] as const;
  }

  static async getUserChannels(dscUserId: string) {
    const user = (await this.findUser(dscUserId))[1];
    if (!user) return [];

    const allChannels = await Channel.all<IChannel>();

    const userChannels = allChannels.filter(channel =>
      user.channels.includes(channel.id)
    );

    const userChannelsName = userChannels.map(channel =>
      Cryptography.decryptMessage(channel.value.name)
    );

    return userChannelsName;
  }

  static async createMessage(
    dscUserId: string,
    channelName: string,
    message: string,
    files: MyFile[]
  ) {
    const messageId = crypto.randomUUID();
    const encryptMessageContent = Cryptography.encryptMessage(message);
    const hashChannel = Cryptography.hashMessage(channelName);
    const hashDscUserId = Cryptography.hashMessage(dscUserId);
    const filesName = files.map(file => file.fileName);

    const [messageDb] = await Promise.all([
      Message.set<IMessage>(messageId, {
        user: hashDscUserId,
        channel: hashChannel,
        content: encryptMessageContent,
        filesName: filesName,
        createdAt: Date.now()
      }),
      this.addToUser(dscUserId, { messages: [messageId] }),
      this.addToChannel(channelName, { messages: [messageId] })
    ]);

    return messageDb;
  }

  static async getUsername(dscUserId: string, groupName: string) {
    const user = (await this.findUser(dscUserId))[1];
    if (!user) throw new Error(`The user (${dscUserId}) doesn't exist.`);

    const hashGroupName = Cryptography.hashMessage(groupName);
    const username = user.usernames[hashGroupName];

    if (!username)
      throw new Error(
        `The user (${dscUserId}) doesn't have a username inside (${groupName}) group.`
      );

    const decryptUsername = Cryptography.decryptMessage(username);
    return decryptUsername;
  }

  static async setUsername(
    dscUserId: string,
    groupName: string,
    username: string
  ) {
    const hashGroupName = Cryptography.hashMessage(groupName);
    const encryptUsername = Cryptography.encryptMessage(username);

    await this.addToUser(dscUserId, {
      usernames: { [hashGroupName]: encryptUsername }
    });
  }

  static async getMessagesFromChannel(groupName: string) {
    const channel = (await this.findChannel(groupName))[1];
    if (!channel) return [];

    const { messages: channelMessagesId } = channel;

    const allMessages = await Message.all<IMessage>();
    const encryptChannelMessagesContent = allMessages
      .filter(message => channelMessagesId.includes(message.id as UUID))
      .map(message => message.value);

    return encryptChannelMessagesContent.toSorted(
      ({ createdAt: a }, { createdAt: b }) => b - a
    );
  }

  static async decryptMessageObject(message: IMessage) {
    const [user, channel] = await Promise.all([
      User.get<IUser>(message.user),
      Channel.get<IChannel>(message.channel)
    ]);

    if (!user) throw new Error(`The user ${message.user} doesn't exist.`);
    if (!channel)
      throw new Error(`The channel ${message.channel} doesn't exist.`);

    const uuid = user.uuid;
    const filesName = message.filesName;

    const groupName = Cryptography.decryptMessage(channel.name);
    const owner = Cryptography.decryptMessage(user.dscUserId);
    const decryptMessageContent = Cryptography.decryptMessage(message.content);

    const username = await this.getUsername(owner, groupName);

    return { groupName, username, uuid, decryptMessageContent, filesName };
  }

  static async deleteOldMessages() {
    const [users, channels, messages] = await Promise.all([
      User.all<IUser>(),
      Channel.all<IChannel>(),
      Message.all<IMessage>()
    ]);

    const deleteAfterMs = 129_600_000;
    const oldMessages = messages.filter(
      message => message.value.createdAt + deleteAfterMs <= Date.now()
    );
    const oldMessagesId = oldMessages.map(message => message.id);
    const oldMessagesContent = oldMessages.map(message => message.value);

    // Delete messages
    const deleteMessagesPromises = Promise.all(
      oldMessagesId.map(oldMessage => Message.delete(oldMessage))
    );
    // update channels messages
    const updateChannelsMessagesPromises = Promise.all(
      channels
        .filter(channel =>
          channel.value.messages.some(message =>
            oldMessagesId.includes(message)
          )
        )
        .map(channel => {
          const messages: UUID[] = channel.value.messages.filter(
            message => !oldMessagesId.includes(message)
          );
          const newChannel: IChannel = { ...channel.value, messages };
          return Channel.set<IChannel>(channel.id, newChannel);
        })
    );
    // update users messages
    const updateUsersMessagesPromise = Promise.all(
      users
        .filter(user =>
          user.value.messages.some(message => oldMessagesId.includes(message))
        )
        .map(user => {
          const messages: UUID[] = user.value.messages.filter(
            message => !oldMessagesId.includes(message)
          );
          const newUser: IUser = { ...user.value, messages };
          return User.set<IUser>(user.id, newUser);
        })
    );

    const deleteFilesPromises = Promise.all(
      oldMessagesContent
        .flatMap(oldMessage => oldMessage.filesName)
        .map(fileName =>
          fs
            .unlink(path.join(import.meta.dirname, '..', 'files', fileName))
            .catch(() => console.warn(`Le fichier ${fileName} n'existe pas.`))
        )
    );

    await Promise.all([
      deleteMessagesPromises,
      updateChannelsMessagesPromises,
      updateUsersMessagesPromise,
      deleteFilesPromises
    ]);
  }

  static async removeUserFromChannel(dscUserId: string, channelName: string) {
    const [hashDscUserId, user] = await this.findUser(dscUserId);
    if (!user) throw new Error(`The user ${dscUserId} doesn't exist.`);
    const [hashChannelName, channel] = await this.findChannel(channelName);
    if (!channel) throw new Error(`The channel ${channel} doesn't exist.`);

    if (hashDscUserId === channel.owner)
      throw new Error('The owner cannot remove himself from his own channel.');

    const { [hashChannelName]: _, ...usernames } = user.usernames;

    await Promise.all([
      User.set<IUser>(hashDscUserId, {
        ...user,
        channels: user.channels.filter(channel => channel !== hashChannelName),
        usernames
      }),
      Channel.set<IChannel>(hashChannelName, {
        ...channel,
        users: channel.users.filter(user => user !== hashDscUserId)
      })
    ]);
  }

  static async findUserFromUUID(uuid: UUID): Promise<[string, IUser]> {
    const users = await User.all<IUser>();
    const user = users.find(user => user.value.uuid === uuid);
    if (!user) throw new Error("This user doesn't exist.");
    return [user.id, user.value];
  }

  static async destroyChannel(owner: string, channelName: string) {
    const [[hashChannelName, channel], [hashOwner]] = await Promise.all([
      this.findChannel(channelName),
      this.findUser(owner)
    ]);

    if (!channel) throw new Error(`The channel ${channelName} doesn't exist.`);
    if (hashOwner !== channel.owner)
      throw new Error('Only the owner can delete his own channel.');

    const [users, messages] = await Promise.all([
      User.all<IUser>(),
      Message.all<IMessage>()
    ]);

    const messagesInsideDestroyChannel = messages.filter(
      message => message.value.channel === hashChannelName
    );
    const messagesIdInsideDestroyChannel = messagesInsideDestroyChannel.map(
      message => message.id
    );
    const usersInsideDestroyChannel = users.filter(user =>
      user.value.channels.includes(hashChannelName)
    );

    const deleteChannelPromise = Channel.delete(hashChannelName);
    const deleteMessagesPromise = Promise.all(
      messagesInsideDestroyChannel.map(message => Message.delete(message.id))
    );
    const updateUsersPromise = Promise.all(
      usersInsideDestroyChannel.map(user => {
        const updateChannels = user.value.channels.filter(
          channel => channel !== hashChannelName
        );
        const updateMessages = user.value.messages.filter(
          message => !messagesIdInsideDestroyChannel.includes(message)
        );
        const { [hashChannelName]: _, ...updateUsernames } =
          user.value.usernames;

        return User.set<IUser>(user.id, {
          ...user.value,
          usernames: updateUsernames,
          messages: updateMessages,
          channels: updateChannels
        });
      })
    );
    const deleteFilesPromises = Promise.all(
      messagesInsideDestroyChannel
        .flatMap(message => message.value.filesName)
        .map(fileName =>
          fs
            .unlink(path.join(import.meta.dirname, '..', 'files', fileName))
            .catch(() => console.warn(`Le fichier ${fileName} n'existe pas.`))
        )
    );

    await Promise.all([
      deleteChannelPromise,
      deleteMessagesPromise,
      updateUsersPromise,
      deleteFilesPromises
    ]);
  }

  static async banUserFromChannel(
    ownerDscId: string,
    targetUser: [string, IUser],
    channelName: string
  ) {
    const [hashOwnerDscId] = await this.findUser(ownerDscId);
    const [hashChannelName, channel] = await this.findChannel(channelName);

    if (!channel) throw new Error(`The channel ${channelName} doesn't exist.`);
    if (hashOwnerDscId !== channel.owner)
      throw new Error('Only the owner can ban someone from his own channel.');

    const [hashTargetDscUserId, user] = targetUser;

    if (channel.bannedUsers.includes(hashTargetDscUserId)) {
      throw new Error('User is already banned.');
    }

    const { [hashChannelName]: _, ...usernames } = user.usernames;

    await Promise.all([
      User.set<IUser>(hashTargetDscUserId, {
        ...user,
        channels: user.channels.filter(channel => channel !== hashChannelName),
        usernames
      }),
      Channel.set<IChannel>(hashChannelName, {
        ...channel,
        users: channel.users.filter(user => user !== hashTargetDscUserId),
        bannedUsers: [...channel.bannedUsers, hashTargetDscUserId]
      })
    ]);
  }

  static async timeoutUserFromChannel(
    ownerDscId: string,
    targetUser: [string, IUser],
    channelName: string,
    timestamp: number
  ) {
    const [hashOwnerDscId] = await this.findUser(ownerDscId);
    const [hashChannelName, channel] = await this.findChannel(channelName);

    if (!channel) throw new Error(`The channel ${channelName} doesn't exist.`);
    if (hashOwnerDscId !== channel.owner)
      throw new Error(
        'Only the owner can timeout someone from his own channel.'
      );

    const [hashDscUserId] = targetUser;

    if (hashDscUserId === hashOwnerDscId)
      throw new Error("You can't mute yourself.");

    if (
      channel.timeoutUsers[hashDscUserId] &&
      channel.timeoutUsers[hashDscUserId] >= Date.now()
    ) {
      throw new Error('User is already in timeout.');
    }

    await Channel.set<IChannel>(hashChannelName, {
      ...channel,
      timeoutUsers: { ...channel.timeoutUsers, [hashDscUserId]: timestamp }
    });
  }

  static async unbanUserFromChannel(
    ownerDscId: string,
    targetUser: [string, IUser],
    channelName: string
  ) {
    const [hashOwnerDscId] = await this.findUser(ownerDscId);
    const [hashChannelName, channel] = await this.findChannel(channelName);

    if (!channel) throw new Error(`The channel ${channelName} doesn't exist.`);
    if (hashOwnerDscId !== channel.owner)
      throw new Error(
        'Only the owner can unban someone from their own channel.'
      );

    const [hashDscUserId] = targetUser;

    if (!channel.bannedUsers.includes(hashDscUserId)) {
      throw new Error('User is not banned.');
    }

    const updatedBannedUsers = channel.bannedUsers.filter(
      id => id !== hashDscUserId
    );

    await Channel.set<IChannel>(hashChannelName, {
      ...channel,
      bannedUsers: updatedBannedUsers
    });
  }

  static async unTimeoutUserFromChannel(
    ownerDscId: string,
    targetUser: [string, IUser],
    channelName: string
  ) {
    const [hashOwnerDscId] = await this.findUser(ownerDscId);
    const [hashChannelName, channel] = await this.findChannel(channelName);

    if (!channel) throw new Error(`The channel ${channelName} doesn't exist.`);
    if (hashOwnerDscId !== channel.owner)
      throw new Error('Only the owner can remove a timeout.');

    const [hashDscUserId] = targetUser;

    if (!channel.timeoutUsers[hashDscUserId]) {
      throw new Error('User is not in timeout.');
    }

    const { [hashDscUserId]: _, ...updatedTimeoutUsers } = channel.timeoutUsers;

    await Channel.set<IChannel>(hashChannelName, {
      ...channel,
      timeoutUsers: updatedTimeoutUsers
    });
  }

  static async hasTimeoutUser(dscUserId: string, channelName: string) {
    const [hashDscUserId] = await this.findUser(dscUserId);
    const [hashChannelName, channel] = await this.findChannel(channelName);

    if (!channel) throw new Error(`The channel ${channelName} doesn't exist.`);

    const timeoutTimestamp = channel.timeoutUsers[hashDscUserId];

    if (!timeoutTimestamp) return false;

    const now = Date.now();

    if (timeoutTimestamp <= now) {
      const { [hashDscUserId]: _, ...updatedTimeouts } = channel.timeoutUsers;

      await Channel.set<IChannel>(hashChannelName, {
        ...channel,
        timeoutUsers: updatedTimeouts
      });

      return false;
    }

    return timeoutTimestamp;
  }
}

export default DbController;
export { IChannel, IMessage, IUser };
