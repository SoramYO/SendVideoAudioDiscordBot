import 'dotenv/config'
import { Client, GatewayIntentBits, Events, AttachmentBuilder } from 'discord.js'

const client = new Client({ intents: [GatewayIntentBits.Guilds] })
const API_BASE = 'https://n8n.nangtam.vn/webhook/douyindl?url='

client.once(Events.ClientReady, c => { console.log(`Ready ${c.user.tag}`) })

client.on(Events.InteractionCreate, async interaction => {
  if (!interaction.isChatInputCommand()) return
  
  if (interaction.commandName === 'help') {
    const helpEmbed = {
      title: '🤖 TikTok Bot - Hướng dẫn sử dụng',
      description: 'Bot giúp bạn tải video từ TikTok',
      color: 0x5865F2,
      fields: [
        {
          name: '/ttv',
          value: '**Lấy video từ link TikTok/Douyin**\n\n**Cách sử dụng:**\n• `/ttv link:<link>` - Tải video\n• Bot tự động parse URL từ đoạn text dài\n\n**Ví dụ:**\n`/ttv link:https://tiktok.com/@user/video/123`\n`/ttv link:1.56 12/21 Q@K.jC... https://v.douyin.com/4jo6vHZxDCo/ ...`',
          inline: false
        },
        {
          name: '📝 Lưu ý',
          value: '• Link TikTok/Douyin phải là link đầy đủ (bao gồm https://)\n• Bot tự động tìm URL trong đoạn text dài\n• Bot sẽ tự động download và gửi file video/audio trực tiếp\n• File: .mp4 (video) hoặc .mp3 (audio)',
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
  
  if (interaction.commandName !== 'ttv') return
  let link = interaction.options.getString('link', true).trim()
  
  // Auto-parse URL từ text nếu không phải URL trực tiếp
  if (!link.startsWith('http')) {
    const urlRegex = /(https?:\/\/[^\s]+)/g
    const urls = link.match(urlRegex)
    if (urls && urls.length > 0) {
      link = urls[0] // Lấy URL đầu tiên tìm thấy
    } else {
      await interaction.reply('Không tìm thấy URL hợp lệ trong text. Vui lòng cung cấp link TikTok/Douyin.')
      return
    }
  }
  
  await interaction.deferReply()
  try {
    const url = API_BASE + encodeURIComponent(link)
    const res = await fetch(url, { method: 'GET' })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = await res.json()
    if (!Array.isArray(data) || data.length === 0) {
      await interaction.editReply('Không tìm thấy dữ liệu phù hợp.')
      return
    }
    // Tìm video HD (DownloadMP4HD) hoặc fallback về video thường
    const videoItem = data.find(item => item.DownloadMP4HD) || data[0]
    const videoUrl = videoItem.DownloadMP4HD || videoItem.DownloadMP3
    if (!videoUrl) {
      await interaction.editReply('Không tìm thấy link video.')
      return
    }
    
    // Download file and send as attachment
    try {
      const fileRes = await fetch(videoUrl)
      if (!fileRes.ok) throw new Error(`Failed to download video: ${fileRes.status}`)
      const fileBuffer = await fileRes.arrayBuffer()
      const fileName = videoUrl.includes('DownloadMP4HD') ? 'video.mp4' : 'audio.mp3'
      const attachment = new AttachmentBuilder(Buffer.from(fileBuffer), { name: fileName })
      const message = `${interaction.user} đã gửi ${fileName.includes('.mp4') ? 'video' : 'audio'} từ TikTok`
      await interaction.editReply({ content: message, files: [attachment] })
    } catch (downloadError) {
      await interaction.editReply(`Lỗi khi tải xuống file.`)
    }
  } catch (e) {
    await interaction.editReply('Lỗi khi gọi API hoặc xử lý phản hồi.')
  }
})

client.login(process.env.DISCORD_TOKEN)
