# TikTok Discord Bot

Bot Discord giúp tải audio và video từ TikTok.

## Tính năng

- `/tag` - Tải audio hoặc video từ link TikTok
- `/help` - Xem hướng dẫn sử dụng

## Cài đặt

1. Clone repository
2. Cài đặt dependencies:
   ```bash
   npm install
   ```
3. Tạo file `.env` với các biến môi trường:
   ```
   DISCORD_TOKEN=your_bot_token
   DISCORD_CLIENT_ID=your_client_id
   DISCORD_GUILD_ID=your_guild_id
   ```
4. Deploy commands:
   ```bash
   npm run deploy
   ```
5. Chạy bot:
   ```bash
   npm start
   ```

## Deploy lên Railway

1. Fork repository này
2. Đăng ký tài khoản Railway
3. Connect GitHub repository
4. Thêm environment variables:
   - `DISCORD_TOKEN`
   - `DISCORD_CLIENT_ID` 
   - `DISCORD_GUILD_ID`
5. Deploy tự động!

## Cách sử dụng

- `/tag link:https://tiktok.com/@user/video/123 type:audio` - Tải âm thanh
- `/tag link:https://tiktok.com/@user/video/123 type:video` - Tải video
- `/help` - Xem hướng dẫn
