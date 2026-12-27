require('dotenv').config();
const { REST, Routes } = require('discord.js');
const commands = require('./commands');

if (!process.env.DISCORD_TOKEN || !process.env.CLIENT_ID) {
  throw new Error('Set DISCORD_TOKEN and CLIENT_ID in your .env file.');
}
const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);
(async () => {
  const route = process.env.GUILD_ID
    ? Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID)
    : Routes.applicationCommands(process.env.CLIENT_ID);
  await rest.put(route, { body: commands.map(c => c.toJSON()) });
  console.log(`Registered ${commands.length} Veltrix slash commands.`);
})().catch(console.error);

const { REST, Routes } = require('discord.js');
require('dotenv').config();

const commands = [
  // Your slash command definitions go here
];

const rest = new REST({ version: '10' }).setToken(
  process.env.DISCORD_TOKEN
);

(async () => {
  try {
    console.log('Registering Veltrix commands...');

    await rest.put(
      Routes.applicationGuildCommands(
        process.env.CLIENT_ID,
        process.env.GUILD_ID
      ),
      { body: commands }
    );

    console.log('Successfully registered Veltrix commands!');
  } catch (error) {
    console.error(error);
  }
})();
