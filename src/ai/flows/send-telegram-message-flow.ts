import { telegramService } from '@/services/telegram-service';

export async function sendTelegramMessage(token: string, chatId: string, text: string) {
  try {
    // Update settings temporarily for this test
    await telegramService.updateSettings({
      botToken: token,
      chatId: chatId,
      enabled: true
    });

    const result = await telegramService.sendMessage({
      text: text,
      parse_mode: 'HTML'
    });

    return result;
  } catch (error) {
    console.error('Telegram message error:', error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    };
  }
}
