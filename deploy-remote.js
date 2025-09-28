import 'dotenv/config'
import { REST, Routes, SlashCommandBuilder } from 'discord.js'

const commands = [
  new SlashCommandBuilder()
    .setName('tag')
    .setDescription('Lấy audio hoặc video từ link TikTok')
    .addStringOption(o=>o.setName('link').setDescription('Link TikTok').setRequired(true))
    .addStringOption(o=>o.setName('type').setDescription('audio hoặc video').setRequired(true).addChoices(
      { name: 'audio', value: 'audio' },
      { name: 'video', value: 'video' }
    )),
  new SlashCommandBuilder()
    .setName('help')
    .setDescription('Hướng dẫn sử dụng bot TikTok')
].map(c=>c.toJSON())

const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN)

try {
  console.log('Started refreshing application (/) commands.')

  await rest.put(
    Routes.applicationGuildCommands(process.env.DISCORD_CLIENT_ID, process.env.DISCORD_GUILD_ID),
    { body: commands }
  )

  console.log('Successfully reloaded application (/) commands.')
} catch (error) {
  console.error(error)
}
