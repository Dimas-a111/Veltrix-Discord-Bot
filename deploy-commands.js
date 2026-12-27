require('dotenv').config();

const { REST, Routes } = require('discord.js');
const commands = require('./commands');

if (!process.env.DISCORD_TOKEN || !process.env.CLIENT_ID) {
    throw new Error('Missing DISCORD_TOKEN or CLIENT_ID in .env');
}

const rest = new REST({ version: '10' }).setToken(
    process.env.DISCORD_TOKEN
);

(async () => {
    try {
        console.log('💜 Registering Veltrix commands...');

        const route = process.env.GUILD_ID
            ? Routes.applicationGuildCommands(
                process.env.CLIENT_ID,
                process.env.GUILD_ID
            )
            : Routes.applicationCommands(
                process.env.CLIENT_ID
            );

        await rest.put(route, {
            body: commands.map(command => command.toJSON())
        });

        console.log(`✅ Successfully registered ${commands.length} commands!`);
    } catch (error) {
        console.error('❌ Command registration failed:', error);
    }
})();
