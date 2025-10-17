# Whisper.js – Discord Private Channel Module

**Role:** Full-stack / TypeScript Developer
**Tech Stack:** TypeScript, Node.js, Quick.DB, Discord.js

---

## Project Overview

Whisper.js is a private Discord module that allows users to create **temporary, secure, and fully encrypted private channels**. It ensures confidentiality, ephemeral messaging, and secure file sharing.

This was my **first project using TypeScript**, demonstrating my ability to adopt new technologies and implement full-stack solutions. Quick.DB was used per client request, but in future projects, I would choose a more robust database.

> ⚠️ Note: I am **not responsible** for how this module is used. This project is primarily a **demonstration of my skills**.

---

## Key Features

* **Private Channels & Anonymous Users**

  * Users can create private channels with **anonymous pseudonyms**.
  * Messages are **100% confidential** and visible only to channel participants.

* **Secure File Sharing**

  * Users can send files securely.
  * Messages and files are encrypted and stored safely.
  * Automatic deletion **36 hours** after sending.

* **Channel Management & Moderation**

  * View recent message history (non-expired messages only).
  * Delete channels.
  * Ban or timeout users.

* **Other Advantages**

  * Full confidentiality and anonymous interactions.
  * Ephemeral communication with automatic expiration.
  * Built-in moderation tools.

---

## Prerequisites

* A Discord bot with authentication token.
* A Discord server where the bot will operate.
* Node.js version **22+** and npm installed.
* A machine capable of running Node.js continuously (24/7).
* Disk space for temporary storage of user files (~1 GB for 102 files).

---

## Installation & Configuration

1. Clone the project and install dependencies:

```bash
npm install
npm run build
```

2. Create a `.env` file with the following variables:

```env
CLIENT_ID=YOUR_DISCORD_BOT_CLIENT_ID
GUILD_ID=YOUR_DISCORD_SERVER_ID
DISCORD_TOKEN=YOUR_BOT_TOKEN
SHOW_WHISPER_ROLE=ROLE_ID_ALLOWED_TO_SEND_EMBEDS
HMAC_KEY=16_BYTE_HEX_KEY_FOR_HASHING
CIPHER_KEY=32_BYTE_HEX_KEY_FOR_ENCRYPTION
```

> You can generate `HMAC_KEY` and `CIPHER_KEY` using:
>
> ```bash
> npm run genHexKeys
> ```

---

## Running the Module

To start the module in production mode:

```bash
npm run prod
```

---

## Production Recommendations

* Use a **version manager** like `nvm`.
* Use a **process manager** like `pm2` to keep the bot running continuously, even after restarts or crashes.

---

## Notes

* Quick.DB was used due to client request; for larger projects, a more robust database is recommended.
* This project demonstrates real-world TypeScript, full-stack development, and secure data handling.
* License with the client is expired, so it can safely be used as a **demonstration of skills**.
* ⚠️ I am **not responsible** for the usage of this module.
