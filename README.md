# Veltrix Discord Bot

A starter multifunctional Discord bot built with discord.js v14.

## Included
- Moderation: `/ban`, `/kick`, `/timeout`, `/warn`, `/warnings`
- Basic automod: link/invite filtering and message-spam timeout
- Utilities: `/poll`, `/giveaway`, `/remind`
- Welcome/goodbye messages and server logging
- Economy: `/balance`, `/daily`, `/work`, `/leaderboard`
- General: `/ping`, `/help`, `/botinfo`, `/serverinfo`, `/avatar`, `/invite`

## Setup
1. Install Node.js 20. (Node.js 22 LTS is also suitable.)
2. Extract this project.
3. Run `npm install`.
4. Copy `.env.example` to `.env` and fill in your bot token and application ID.
5. Enable **Server Members Intent** and **Message Content Intent** in the Discord Developer Portal.
6. Invite the bot with the scopes `bot` and `applications.commands`. Grant only the permissions needed for the features you enable.
7. For testing, put your test server ID in `GUILD_ID` in `.env`.
8. Run `npm run register` to register slash commands.
9. Run `npm start`.

When `GUILD_ID` is set, commands register in that server quickly. Remove it to register globally (global command updates can take time).

## Important limitations
- This is a starter implementation, not a production-ready bot.
- Reminders and giveaway timers run in memory; they are lost if the bot restarts.
- Data is stored in `data.json`. Back it up and do not commit it publicly.
- Automod is intentionally basic. Configure it carefully and test in a private server.
- The invite command requests zero permissions. Select the permissions your enabled features need in the Developer Portal invite generator.
- Ensure the bot's role is above members it needs to moderate.
- Moderation commands rely on Discord permissions and role hierarchy.
