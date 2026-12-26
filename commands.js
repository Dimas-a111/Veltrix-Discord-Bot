const { SlashCommandBuilder, PermissionFlagsBits, ChannelType } = require('discord.js');

const commands = [
  new SlashCommandBuilder().setName('ping').setDescription('Check Veltrix latency'),
  new SlashCommandBuilder().setName('help').setDescription('Show all Veltrix commands'),
  new SlashCommandBuilder().setName('botinfo').setDescription('Show bot information'),
  new SlashCommandBuilder().setName('serverinfo').setDescription('Show this server information'),
  new SlashCommandBuilder().setName('avatar').setDescription("Show a user's avatar")
    .addUserOption(o => o.setName('user').setDescription('User to view')),
  new SlashCommandBuilder().setName('invite').setDescription('Get an invite link for Veltrix'),
  new SlashCommandBuilder().setName('ban').setDescription('Ban a member')
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
    .addUserOption(o => o.setName('user').setDescription('Member to ban').setRequired(true))
    .addStringOption(o => o.setName('reason').setDescription('Reason')),
  new SlashCommandBuilder().setName('kick').setDescription('Kick a member')
    .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers)
    .addUserOption(o => o.setName('user').setDescription('Member to kick').setRequired(true))
    .addStringOption(o => o.setName('reason').setDescription('Reason')),
  new SlashCommandBuilder().setName('timeout').setDescription('Timeout a member')
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption(o => o.setName('user').setDescription('Member to timeout').setRequired(true))
    .addIntegerOption(o => o.setName('minutes').setDescription('Duration in minutes').setMinValue(1).setMaxValue(40320).setRequired(true))
    .addStringOption(o => o.setName('reason').setDescription('Reason')),
  new SlashCommandBuilder().setName('warn').setDescription('Warn a member')
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption(o => o.setName('user').setDescription('Member to warn').setRequired(true))
    .addStringOption(o => o.setName('reason').setDescription('Reason').setRequired(true)),
  new SlashCommandBuilder().setName('warnings').setDescription('View a member warning count')
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption(o => o.setName('user').setDescription('Member').setRequired(true)),
  new SlashCommandBuilder().setName('automod').setDescription('Configure basic automod')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addBooleanOption(o => o.setName('enabled').setDescription('Enable or disable automod').setRequired(true))
    .addBooleanOption(o => o.setName('block_links').setDescription('Block links (except moderators)'))
    .addBooleanOption(o => o.setName('block_invites').setDescription('Block Discord invites'))
    .addIntegerOption(o => o.setName('max_messages').setDescription('Max messages per 5 seconds (3-10)').setMinValue(3).setMaxValue(10)),
  new SlashCommandBuilder().setName('poll').setDescription('Create a simple yes/no poll')
    .addStringOption(o => o.setName('question').setDescription('Poll question').setRequired(true)),
  new SlashCommandBuilder().setName('giveaway').setDescription('Start a reaction-free giveaway')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addStringOption(o => o.setName('prize').setDescription('Giveaway prize').setRequired(true))
    .addIntegerOption(o => o.setName('minutes').setDescription('Duration in minutes').setMinValue(1).setMaxValue(10080).setRequired(true)),
  new SlashCommandBuilder().setName('remind').setDescription('Set a reminder (works while bot is online)')
    .addIntegerOption(o => o.setName('minutes').setDescription('Minutes from now').setMinValue(1).setMaxValue(10080).setRequired(true))
    .addStringOption(o => o.setName('message').setDescription('Reminder text').setRequired(true)),
  new SlashCommandBuilder().setName('welcome-setup').setDescription('Set welcome channel')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addChannelOption(o => o.setName('channel').setDescription('Welcome channel').addChannelTypes(ChannelType.GuildText).setRequired(true)),
  new SlashCommandBuilder().setName('goodbye-setup').setDescription('Set goodbye channel')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addChannelOption(o => o.setName('channel').setDescription('Goodbye channel').addChannelTypes(ChannelType.GuildText).setRequired(true)),
  new SlashCommandBuilder().setName('log-setup').setDescription('Set moderation and member log channel')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addChannelOption(o => o.setName('channel').setDescription('Log channel').addChannelTypes(ChannelType.GuildText).setRequired(true)),
  new SlashCommandBuilder().setName('balance').setDescription('View your Veltrix coins'),
  new SlashCommandBuilder().setName('daily').setDescription('Claim your daily coins'),
  new SlashCommandBuilder().setName('work').setDescription('Earn some coins'),
  new SlashCommandBuilder().setName('leaderboard').setDescription('View the server coin leaderboard')
];
module.exports = commands;
