import { bridgeClient } from '../bridge/saathi-bridge.client';

export class SmsService {
  /**
   * Sends an SMS using Saathi Bridge.
   * Saathi Bridge attempts MSG91 first and automatically falls back to Twilio.
   */
  async sendSMS(to: string, message: string): Promise<{ messageId: string }> {
    const response = await bridgeClient.post('/sms/send', { to, message });
    return { messageId: response.message_id };
  }
}

export const smsService = new SmsService();
