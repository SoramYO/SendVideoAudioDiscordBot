import 'dotenv/config'
import { Client, GatewayIntentBits, Events, AttachmentBuilder } from 'discord.js'

const client = new Client({ intents: [GatewayIntentBits.Guilds] })
const API_BASE = 'https://tiktok.infrabases.com/'

client.once(Events.ClientReady, c => { console.log(`Ready ${c.user.tag}`) })

client.on(Events.InteractionCreate, async interaction => {
  if (!interaction.isChatInputCommand()) return
  
  if (interaction.commandName === 'help') {
    const helpEmbed = {
      title: '🤖 TikTok Bot - Hướng dẫn sử dụng',
      description: 'Bot giúp bạn tải audio và video từ TikTok',
      color: 0x5865F2,
      fields: [
        {
          name: '/tag',
          value: '**Lấy audio hoặc video từ link TikTok**\n\n**Cách sử dụng:**\n• `/tag link:<link_tiktok> type:audio` - Tải âm thanh\n• `/tag link:<link_tiktok> type:video` - Tải video\n\n**Ví dụ:**\n`/tag link:https://tiktok.com/@user/video/123 type:audio`',
          inline: false
        },
        {
          name: '📝 Lưu ý',
          value: '• Link TikTok phải là link đầy đủ (bao gồm https://)\n• Bot sẽ tự động download và gửi file trực tiếp\n• File audio: .mp3\n• File video: .mp4',
          inline: false
        }
      ],
      footer: {
        text: 'TikTok Bot - Made with ❤️Soram'
      }
    }
    await interaction.reply({ embeds: [helpEmbed] })
    return
  }
  
  if (interaction.commandName !== 'tag') return
  const link = interaction.options.getString('link', true).trim()
  const type = interaction.options.getString('type', true)
  await interaction.deferReply()
  try {
    const url = API_BASE + encodeURIComponent(link)
    const res = await fetch(url, { method: 'GET' })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = await res.json()
    if (!data[type] || !Array.isArray(data[type]) || data[type].length === 0) {
      await interaction.editReply('Không tìm thấy dữ liệu phù hợp.')
      return
    }
    const out = data[type][0]
    
    // Download file and send as attachment
    try {
      const fileRes = await fetch(out)
      if (!fileRes.ok) throw new Error(`Failed to download ${type}: ${fileRes.status}`)
      const fileBuffer = await fileRes.arrayBuffer()
      const fileName = type === 'audio' ? 'audio.mp3' : 'video.mp4'
      const attachment = new AttachmentBuilder(Buffer.from(fileBuffer), { name: fileName })
      const message = `${interaction.user} đã gửi ${type} từ TikTok`
      await interaction.editReply({ content: message, files: [attachment] })
    } catch (downloadError) {
      await interaction.editReply(`Lỗi khi tải xuống file ${type}.`)
    }
  } catch (e) {
    await interaction.editReply('Lỗi khi gọi API hoặc xử lý phản hồi.')
  }
})

client.login(process.env.DISCORD_TOKEN)
