require('dotenv').config();

const {
    Client,
    GatewayIntentBits,
    Partials,
    EmbedBuilder,
    Events,
    PermissionFlagsBits,
    REST,
    Routes
} = require('discord.js');

const { guild, save } = require('./store');

if (!process.env.DISCORD_TOKEN) {
    throw new Error('Missing DISCORD_TOKEN in .env');
}

if (!process.env.CLIENT_ID) {
    throw new Error('Missing CLIENT_ID in .env');
}

// ========================================
// VELTRIX CONFIGURATION
// ========================================

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ],
    partials: [
        Partials.Channel,
        Partials.Message
    ]
});

const PURPLE = 0x7B2CFF;

const cooldowns = new Map();
const recentMessages = new Map();

// ========================================
// EMBED SYSTEM
// ========================================

function embed(title, description) {
    return new EmbedBuilder()
        .setColor(PURPLE)
        .setTitle(title)
        .setDescription(description)
        .setFooter({
            text: 'Veltrix • Beyond Bots. Beyond Limits.'
        })
        .setTimestamp();
}

// ========================================
// COMMAND REGISTRATION
// ========================================

async function registerCommands() {
    console.log('💜 Registering Veltrix commands...');

    const commands = require('./commands');

    console.log(`📦 Loaded ${commands.length} commands.`);

    const rest = new REST({
        version: '10'
    }).setToken(process.env.DISCORD_TOKEN);

    const route = Routes.applicationCommands(
        process.env.CLIENT_ID
    );

    await rest.put(route, {
        body: commands.map(command => command.toJSON())
    });

    console.log('✅ Veltrix commands registered successfully!');
}

// ========================================
// LOGGING SYSTEM
// ========================================

async function log(g, text) {
    const id = guild(g.id).config.logChannel;

    if (!id) return;

    const channel = await g.channels.fetch(id).catch(() => null);

    if (channel?.isTextBased()) {
        channel.send({
            embeds: [
                embed('📋 Server Log', text)
            ]
        }).catch(() => {});
    }
}

function memberCanModerate(interaction, permission) {
    return interaction.memberPermissions?.has(permission);
}

// ========================================
// VELTRIX CUSTOM NAME STYLE
// ========================================

async function applyNameStyle(guild) {
    try {
        await client.rest.patch(
            `/guilds/${guild.id}/members/@me`,
            {
                body: {
                    display_name_font_id: 8,
                    display_name_effect_id: 5,
                    display_name_colors: [0xA78BFA]
                }
            }
        );

        console.log(`💜 Name style applied in ${guild.name}`);

    } catch (error) {
        console.error(
            `❌ Could not apply name style in ${guild.name}:`,
            error.message
        );
    }
}

// ========================================
// BOT READY
// ========================================

client.once(Events.ClientReady, async c => {
    console.log(`💜 ${c.user.tag} is online!`);

    c.user.setPresence({
        activities: [
            {
                name: 'Beyond Bots. Beyond Limits.',
                type: 3
            }
        ],
        status: 'online'
    });

    console.log('🌌 Veltrix presence updated!');

    // Apply style to all existing servers
    for (const guild of c.guilds.cache.values()) {
        await applyNameStyle(guild);
    }

    console.log('🚀 Existing server name-style check completed!');
});


// ========================================
// AUTOMATIC NAME STYLE ON NEW SERVERS
// ========================================

client.on(Events.GuildCreate, async guild => {
    console.log(`🌐 Veltrix joined: ${guild.name}`);

    await applyNameStyle(guild);
});

// ========================================
// SLASH COMMAND HANDLER
// ========================================

client.on(Events.InteractionCreate, async i => {
    if (!i.isChatInputCommand()) return;

    if (!i.guild) {
        return i.reply({
            content: 'This command can only be used in a server.',
            ephemeral: true
        });
    }

    const g = guild(i.guild.id);
    const name = i.commandName;

    try {

        // PING
        if (name === 'ping') {
            return i.reply({
                embeds: [
                    embed(
                        '🏓 Veltrix Pong!',
                        `WebSocket latency: **${client.ws.ping}ms**`
                    )
                ]
            });
        }

        // HELP
        if (name === 'help') {
            return i.reply({
                embeds: [
                    embed(
                        '💜 Veltrix Commands',

                        '**General:** `/ping` `/help` `/botinfo` `/serverinfo` `/avatar` `/invite`\n' +
                        '**Moderation:** `/ban` `/kick` `/timeout` `/warn` `/warnings`\n' +
                        '**Automod:** `/automod`\n' +
                        '**Utility:** `/poll` `/giveaway` `/remind`\n' +
                        '**Welcome & Logs:** `/welcome-setup` `/goodbye-setup` `/log-setup`\n' +
                        '**Economy:** `/balance` `/daily` `/work` `/leaderboard`'
                    )
                ],
                ephemeral: true
            });
        }

        // BOT INFO
        if (name === 'botinfo') {
            return i.reply({
                embeds: [
                    embed(
                        '🤖 About Veltrix',

                        `**Servers:** ${client.guilds.cache.size}\n` +
                        `**Users cached:** ${client.users.cache.size}\n` +
                        '**Library:** discord.js v14\n' +
                        `**Uptime:** ${Math.floor(client.uptime / 1000)} seconds`
                    )
                ]
            });
        }

        // SERVER INFO
        if (name === 'serverinfo') {
            return i.reply({
                embeds: [
                    embed(
                        `🌐 ${i.guild.name}`,

                        `**Members:** ${i.guild.memberCount}\n` +
                        `**Created:** <t:${Math.floor(i.guild.createdTimestamp / 1000)}:D>\n` +
                        `**Server ID:** ${i.guild.id}`
                    )
                ]
            });
        }

        // AVATAR
        if (name === 'avatar') {
            const u = i.options.getUser('user') || i.user;

            return i.reply({
                embeds: [
                    embed(
                        `🖼️ ${u.username}'s Avatar`,
                        `[Open full-size avatar](${u.displayAvatarURL({ size: 1024 })})`
                    ).setImage(u.displayAvatarURL({ size: 1024 }))
                ]
            });
        }

        // INVITE
        if (name === 'invite') {
            const url =
                `https://discord.com/oauth2/authorize?client_id=${client.user.id}&scope=bot%20applications.commands&permissions=0`;

            return i.reply({
                embeds: [
                    embed(
                        '💜 Invite Veltrix',
                        `[Add Veltrix to your server](${url})`
                    )
                ]
            });
        }

        // ========================================
        // MODERATION
        // ========================================

        if ([
            'ban',
            'kick',
            'timeout',
            'warn',
            'warnings'
        ].includes(name)) {

            const target = i.options.getUser('user');
            const reason = i.options.getString('reason') || 'No reason provided';

            if (target.id === i.user.id) {
                return i.reply({
                    content: 'You cannot moderate yourself.',
                    ephemeral: true
                });
            }

            if (target.id === client.user.id) {
                return i.reply({
                    content: 'I cannot moderate myself.',
                    ephemeral: true
                });
            }

            const m = await i.guild.members.fetch(target.id).catch(() => null);

            if (!m && name !== 'ban' && name !== 'warnings') {
                return i.reply({
                    content: 'That member is not in this server.',
                    ephemeral: true
                });
            }

            if (name === 'warnings') {
                const list = g.warnings[target.id] || [];

                return i.reply({
                    embeds: [
                        embed(
                            `⚠️ Warnings: ${target.tag}`,
                            list.length
                                ? list.map((x, n) => `${n + 1}. ${x.reason}`).join('\n')
                                : 'No warnings found.'
                        )
                    ],
                    ephemeral: true
                });
            }

            if (m && !m.moderatable && name !== 'warn') {
                return i.reply({
                    content: 'I cannot moderate that member. Check role hierarchy and bot permissions.',
                    ephemeral: true
                });
            }

            if (name === 'ban') {
                await i.guild.members.ban(target.id, { reason });
            }

            if (name === 'kick') {
                await m.kick(reason);
            }

            if (name === 'timeout') {
                const minutes = i.options.getInteger('minutes');
                await m.timeout(minutes * 60000, reason);
            }

            if (name === 'warn') {
                g.warnings[target.id] ??= [];

                g.warnings[target.id].push({
                    reason,
                    moderator: i.user.id,
                    at: Date.now()
                });

                save();
            }

            await log(
                i.guild,
                `**${name.toUpperCase()}** • ${target.tag}\n` +
                `Moderator: ${i.user.tag}\n` +
                `Reason: ${reason}`
            );

            return i.reply({
                embeds: [
                    embed(
                        '✅ Moderation action completed',
                        `${target.tag} — **${name}**\nReason: ${reason}`
                    )
                ]
            });
        }

        // ========================================
        // AUTOMOD
        // ========================================

        if (name === 'automod') {
            g.config.automod = i.options.getBoolean('enabled');

            const links = i.options.getBoolean('block_links');
            const invites = i.options.getBoolean('block_invites');
            const max = i.options.getInteger('max_messages');

            if (links !== null) g.config.blockLinks = links;
            if (invites !== null) g.config.blockInvites = invites;
            if (max !== null) g.config.maxMessages = max;

            save();

            return i.reply({
                embeds: [
                    embed(
                        '⚙️ Automod Updated',

                        `**Enabled:** ${g.config.automod}\n` +
                        `**Block links:** ${!!g.config.blockLinks}\n` +
                        `**Block invites:** ${!!g.config.blockInvites}\n` +
                        `**Message limit:** ${g.config.maxMessages || 5} per 5 seconds`
                    )
                ],
                ephemeral: true
            });
        }

        // ========================================
        // POLL
        // ========================================

        if (name === 'poll') {
            const question = i.options.getString('question');

            const msg = await i.reply({
                embeds: [
                    embed(
                        '📊 Community Poll',
                        question + '\n\n👍 Yes\n👎 No'
                    )
                ],
                fetchReply: true
            });

            await msg.react('👍');
            await msg.react('👎');

            return;
        }

        // ========================================
        // GIVEAWAY
        // ========================================

        if (name === 'giveaway') {
            const prize = i.options.getString('prize');
            const mins = i.options.getInteger('minutes');

            const msg = await i.reply({
                embeds: [
                    embed(
                        '🎉 Giveaway!',
                        `**Prize:** ${prize}\n` +
                        `React with 🎉 to enter!\n` +
                        `Ends <t:${Math.floor((Date.now() + mins * 60000) / 1000)}:R>`
                    )
                ],
                fetchReply: true
            });

            await msg.react('🎉');

            setTimeout(async () => {
                const fresh = await msg.fetch().catch(() => null);
                const reaction = fresh?.reactions.cache.get('🎉');

                const users = reaction
                    ? await reaction.users.fetch()
                    : null;

                const entrants = users
                    ? [...users.values()].filter(u => !u.bot)
                    : [];

                const winner = entrants.length
                    ? entrants[Math.floor(Math.random() * entrants.length)]
                    : null;

                i.channel.send({
                    embeds: [
                        embed(
                            '🏁 Giveaway Ended',
                            winner
                                ? `Congratulations ${winner}! You won **${prize}**!`
                                : `No valid entries for **${prize}**.`
                        )
                    ]
                });
            }, mins * 60000);

            return;
        }

        // ========================================
        // REMIND
        // ========================================

        if (name === 'remind') {
            const mins = i.options.getInteger('minutes');
            const message = i.options.getString('message');

            await i.reply({
                content: `⏰ I'll remind you in ${mins} minute(s).`,
                ephemeral: true
            });

            setTimeout(() => {
                i.user.send(`⏰ Reminder: ${message}`).catch(() => {});
            }, mins * 60000);

            return;
        }

        // ========================================
        // WELCOME / GOODBYE / LOG SETUP
        // ========================================

        if (
            name === 'welcome-setup' ||
            name === 'goodbye-setup' ||
            name === 'log-setup'
        ) {
            const ch = i.options.getChannel('channel');

            const key =
                name === 'welcome-setup'
                    ? 'welcomeChannel'
                    : name === 'goodbye-setup'
                        ? 'goodbyeChannel'
                        : 'logChannel';

            g.config[key] = ch.id;

            save();

            return i.reply({
                content: `✅ ${key} set to ${ch}.`,
                ephemeral: true
            });
        }

        // ========================================
        // ECONOMY
        // ========================================

        if ([
            'balance',
            'daily',
            'work',
            'leaderboard'
        ].includes(name)) {

            const economy = g.economy;
            const uid = i.user.id;

            economy[uid] ??= {
                coins: 0,
                daily: 0,
                work: 0
            };

            const profile = economy[uid];

            if (name === 'balance') {
                return i.reply({
                    embeds: [
                        embed(
                            '🪙 Your Veltrix Wallet',
                            `You have **${profile.coins} coins**.`
                        )
                    ]
                });
            }

            if (name === 'daily') {
                if (Date.now() - profile.daily < 86400000) {
                    return i.reply({
                        content: '⏳ You have already claimed your daily reward. Try again later.',
                        ephemeral: true
                    });
                }

                profile.daily = Date.now();
                profile.coins += 100;

                save();

                return i.reply({
                    embeds: [
                        embed(
                            '🎁 Daily Reward',
                            'You received **100 coins**!'
                        )
                    ]
                });
            }

            if (name === 'work') {
                if (Date.now() - profile.work < 3600000) {
                    return i.reply({
                        content: '⏳ You can work again in an hour.',
                        ephemeral: true
                    });
                }

                const earned = 25 + Math.floor(Math.random() * 76);

                profile.work = Date.now();
                profile.coins += earned;

                save();

                return i.reply({
                    embeds: [
                        embed(
                            '💼 Work Complete',
                            `You earned **${earned} coins**!`
                        )
                    ]
                });
            }

            if (name === 'leaderboard') {
                const top = Object.entries(economy)
                    .sort((a, b) => b[1].coins - a[1].coins)
                    .slice(0, 10);

                return i.reply({
                    embeds: [
                        embed(
                            '🏆 Coin Leaderboard',

                            top.length
                                ? top.map(([id, p], n) =>
                                    `**${n + 1}.** <@${id}> — ${p.coins} coins`
                                ).join('\n')
                                : 'No entries yet.'
                        )
                    ]
                });
            }
        }

    } catch (err) {
        console.error(err);

        const reply = {
            content: '❌ Something went wrong while running that command.',
            ephemeral: true
        };

        if (i.replied || i.deferred) {
            await i.followUp(reply).catch(() => {});
        } else {
            await i.reply(reply).catch(() => {});
        }
    }
});

// ========================================
// AUTOMOD MESSAGE HANDLER
// ========================================

client.on(Events.MessageCreate, async message => {
    if (!message.guild || message.author.bot) return;

    const cfg = guild(message.guild.id).config;

    if (
        cfg.automod &&
        !message.member.permissions.has(PermissionFlagsBits.ManageMessages)
    ) {
        const content = message.content || '';

        const invite = /discord(?:\.gg|\.com\/invite)\/[a-z0-9-]+/i.test(content);
        const link = /https?:\/\/\S+/i.test(content);

        if (
            (cfg.blockInvites && invite) ||
            (cfg.blockLinks && link)
        ) {
            await message.delete().catch(() => {});

            const notice = await message.channel.send(
                `${message.author}, that link isn't allowed here.`
            );

            setTimeout(() => notice.delete().catch(() => {}), 5000);

            await log(
                message.guild,
                `Automod removed a link from ${message.author.tag} in ${message.channel}.`
            );

            return;
        }

        const now = Date.now();

        const arr = (
            recentMessages.get(message.author.id) || []
        ).filter(t => now - t < 5000);

        arr.push(now);

        recentMessages.set(message.author.id, arr);

        if (arr.length > (cfg.maxMessages || 5)) {
            await message.member.timeout(
                60000,
                'Automod: message spam'
            ).catch(() => {});

            await log(
                message.guild,
                `Automod timed out ${message.author.tag} for message spam.`
            );
        }
    }
});

// ========================================
// WELCOME SYSTEM
// ========================================

client.on(Events.GuildMemberAdd, async member => {
    const cfg = guild(member.guild.id).config;

    if (!cfg.welcomeChannel) return;

    const ch = await member.guild.channels
        .fetch(cfg.welcomeChannel)
        .catch(() => null);

    if (ch?.isTextBased()) {
        ch.send({
            embeds: [
                embed(
                    '👋 Welcome to Veltrix!',
                    `Welcome ${member} to **${member.guild.name}**!\nWe're glad you're here. 💜`
                )
            ]
        }).catch(() => {});
    }

    await log(
        member.guild,
        `➕ ${member.user.tag} joined the server.`
    );
});

// ========================================
// GOODBYE SYSTEM
// ========================================

client.on(Events.GuildMemberRemove, async member => {
    const cfg = guild(member.guild.id).config;

    if (cfg.goodbyeChannel) {
        const ch = await member.guild.channels
            .fetch(cfg.goodbyeChannel)
            .catch(() => null);

        if (ch?.isTextBased()) {
            ch.send({
                embeds: [
                    embed(
                        '👋 Goodbye!',
                        `**${member.user.tag}** has left the server.`
                    )
                ]
            }).catch(() => {});
        }
    }

    await log(
        member.guild,
        `➖ ${member.user.tag} left the server.`
    );
});

// ========================================
// START VELTRIX
// ========================================

registerCommands()
    .then(() => {
        console.log('🚀 Starting Veltrix...');
        return client.login(process.env.DISCORD_TOKEN);
    })
    .catch(error => {
        console.error('❌ Veltrix startup failed:', error);
    });
