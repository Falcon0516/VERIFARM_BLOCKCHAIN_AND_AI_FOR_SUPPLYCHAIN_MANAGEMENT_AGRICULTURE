import { bridgeClient } from '../bridge/saathi-bridge.client';

export class WhatsAppService {
  async sendTextMessage(to: string, text: string): Promise<{ messageId: string }> {
    const response = await bridgeClient.post('/whatsapp/send/text', { to, text });
    return { messageId: response.message_id };
  }

  async sendImageMessage(to: string, imageUrl: string, caption: string): Promise<{ messageId: string }> {
    const response = await bridgeClient.post('/whatsapp/send/image', { to, imageUrl, caption });
    return { messageId: response.message_id };
  }

  async sendTemplateMessage(to: string, templateName: string, params: string[], language: 'kn' | 'hi' | 'en' = 'kn'): Promise<{ messageId: string }> {
    const response = await bridgeClient.post('/whatsapp/send/template', {
      to,
      templateName,
      language,
      params
    });
    return { messageId: response.message_id };
  }

  async sendFarmerPassportCard(to: string, farmer: any, qrUrl: string): Promise<{ messageId: string }> {
    const caption = `🌾 VeriFarm Farmer Passport\nNimma Farmer ID: ${farmer.farmer_id}\nFarm: ${farmer.farm_location}\nCrop: ${farmer.crop_types?.join(', ')}\nTrust Score: ${farmer.trust_score}/10\n\nID card image attached.`;
    return this.sendImageMessage(to, qrUrl, caption);
  }
}

export const whatsappService = new WhatsAppService();
