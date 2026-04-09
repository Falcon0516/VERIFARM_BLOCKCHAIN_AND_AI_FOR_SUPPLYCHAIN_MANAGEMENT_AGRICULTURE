import { callService } from './channels/call.service';
import { whatsappService } from './channels/whatsapp.service';
import { smsService } from './channels/sms.service';
import { generateTwiMLScript, Language } from './twiml/templates';

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:4000';

export class NotificationOrchestrator {
  
  async sendRegistrationAnnouncement(data: {
    farmerPhone: string,
    farmerName: string,
    date: string,
    time: string,
    talukOffice: string,
    address: string,
    language: Language
  }): Promise<void> {
    const fnCall = async () => {
      const script = generateTwiMLScript('REGISTRATION', data, data.language);
      await callService.initiateCall({
        toPhone: data.farmerPhone,
        script,
        language: data.language,
        twimlCallbackUrl: `${BACKEND_URL}/api/v1/twiml/registration-response`,
        statusCallbackUrl: `${BACKEND_URL}/api/v1/twiml/call-status`,
        flowType: 'registration',
        metadata: { farmerName: data.farmerName }
      });
    };

    const fnWa = async () => {
      await whatsappService.sendTemplateMessage(
        data.farmerPhone,
        'verifarm_registration_confirm',
        [data.farmerName, data.date, data.time, data.talukOffice],
        data.language
      );
    };

    const fnSms = async () => {
      await smsService.sendSMS(
        data.farmerPhone,
        `VeriFarm: ${data.farmerName} avare, ${data.date} nalle ${data.talukOffice} ge baree. Help: 1800-111-2222`
      );
    };

    await this.executeWithFallback(data.farmerPhone, fnCall, fnWa, fnSms);
    await this.logNotification({ entityId: data.farmerPhone, channel: 'multi', flow: 'registration', status: 'initiated', referenceId: 'auto' });
  }

  async sendHarvestDeclarationCall(data: {
    farmerPhone: string,
    farmerName: string,
    crop: string,
    language: Language
  }): Promise<void> {
    const fnCall = async () => {
      const script = generateTwiMLScript('HARVEST', data, data.language);
      await callService.initiateCall({
        toPhone: data.farmerPhone,
        script,
        language: data.language,
        twimlCallbackUrl: `${BACKEND_URL}/api/v1/twiml/harvest`,
        statusCallbackUrl: `${BACKEND_URL}/api/v1/twiml/call-status`,
        flowType: 'harvest',
        metadata: { crop: data.crop }
      });
    };
    // For Harvest we rely heavily on the IVR flow, so WhatsApp/SMS fallback might just prompt them to call.
    const fnWa = async () => { /* No-op or prompt to call */ };
    const fnSms = async () => { /* No-op or prompt to call */ };
    
    await this.executeWithFallback(data.farmerPhone, fnCall, fnWa, fnSms);
    await this.logNotification({ entityId: data.farmerPhone, channel: 'voice', flow: 'harvest', status: 'initiated', referenceId: 'auto' });
  }

  async triggerMSPAlert(data: {
    farmerPhone: string,
    farmerName: string,
    traderName: string,
    price: number,
    msp: number,
    crop: string,
    txnId: string,
    language: Language
  }): Promise<void> {
    // THIS MUST BE IMMEDIATE - Try ALL simultaneously
    const script = generateTwiMLScript('MSP_ALERT', data, data.language);
    
    await Promise.allSettled([
      callService.initiateCall({
        toPhone: data.farmerPhone,
        script,
        language: data.language,
        twimlCallbackUrl: `${BACKEND_URL}/api/v1/twiml/msp-alert`,
        statusCallbackUrl: `${BACKEND_URL}/api/v1/twiml/call-status`,
        flowType: 'msp_alert',
        metadata: { txnId: data.txnId }
      }),
      whatsappService.sendTemplateMessage(
        data.farmerPhone,
        'verifarm_msp_alert',
        [data.crop, data.price.toString(), data.msp.toString()],
        data.language
      ),
      smsService.sendSMS(
        data.farmerPhone,
        `VeriFarm ALERT: Nimma ${data.crop} MSP ge kammina belege maratiddare! MSP: Rs.${data.msp}. Help: 1800-XXX-XXXX`
      )
    ]);
    await this.logNotification({ entityId: data.txnId, channel: 'omni-channel', flow: 'msp_alert', status: 'initiated', referenceId: data.txnId });
  }

  async sendPaymentConfirmation(data: {
    farmerPhone: string,
    farmerName: string,
    amount: number,
    crop: string,
    traderName: string,
    txnRef: string,
    hasWhatsApp: boolean,
    language: Language
  }): Promise<void> {
    const params = [data.crop, '100', data.amount.toString(), data.traderName, data.txnRef, data.txnRef];
    
    const fnCall = async () => {
      const script = generateTwiMLScript('PAYMENT', data, data.language);
      await callService.initiateCall({
        toPhone: data.farmerPhone,
        script,
        language: data.language,
        twimlCallbackUrl: `${BACKEND_URL}/api/v1/twiml/empty`,
        statusCallbackUrl: `${BACKEND_URL}/api/v1/twiml/call-status`,
        flowType: 'payment',
        metadata: { txnRef: data.txnRef }
      });
    };
    
    const fnWa = async () => {
      await whatsappService.sendTemplateMessage(data.farmerPhone, 'verifarm_payment_confirm', params, data.language);
    };
    
    const fnSms = async () => {
      await smsService.sendSMS(data.farmerPhone, `VeriFarm: Rs.${data.amount} payment bantu. Ref: ${data.txnRef}. Crop: ${data.crop}.`);
    };

    await this.executeWithFallback(data.farmerPhone, data.hasWhatsApp ? fnWa : fnCall, fnWa, fnSms);
    await this.logNotification({ entityId: data.txnRef, channel: 'multi', flow: 'payment', status: 'initiated', referenceId: data.txnRef });
  }

  async sendFarmerPassportID(data: {
    farmerPhone: string,
    farmerName: string,
    farmerID: string,
    cropTypes: string[],
    district: string,
    qrCardUrl: string,
    hasWhatsApp: boolean,
    language: Language
  }): Promise<void> {
    const fnCall = async () => {
      const script = generateTwiMLScript('PASSPORT', data, data.language);
      await callService.initiateCall({
        toPhone: data.farmerPhone,
        script,
        language: data.language,
        twimlCallbackUrl: `${BACKEND_URL}/api/v1/twiml/empty`,
        statusCallbackUrl: `${BACKEND_URL}/api/v1/twiml/call-status`,
        flowType: 'passport',
        metadata: { farmerID: data.farmerID }
      });
    };
    
    const fnWa = async () => {
      await whatsappService.sendFarmerPassportCard(
        data.farmerPhone, 
        { farmer_id: data.farmerID, farm_location: data.district, crop_types: data.cropTypes, trust_score: 5.0 }, 
        data.qrCardUrl
      );
    };

    const fnSms = async () => {
      await smsService.sendSMS(data.farmerPhone, `VeriFarm: Nimma Farmer ID: ${data.farmerID}. Mandige tagandhu hogi. Help: 1800-XXX-XXXX`);
    };

    // If WhatsApp available, prioritize it to deliver the image QR card
    if (data.hasWhatsApp) {
      await this.executeWithFallback(data.farmerPhone, fnWa, fnSms, fnCall);
    } else {
      await this.executeWithFallback(data.farmerPhone, fnCall, fnWa, fnSms);
    }
  }

  private async executeWithFallback(
    phone: string,
    primaryFn: () => Promise<void>,
    secondaryFn: () => Promise<void>,
    tertiaryFn: () => Promise<void>
  ): Promise<void> {
    try {
      await primaryFn();
    } catch (err) {
      console.warn(`[Fallback] Primary channel failed for ${phone}. Trying Secondary.`);
      try {
        await secondaryFn();
      } catch (err2) {
        console.warn(`[Fallback] Secondary channel failed for ${phone}. Trying Tertiary.`);
        try {
          await tertiaryFn();
        } catch (err3) {
          console.error(`[Fallback] All routing channels exhausted for ${phone}`);
        }
      }
    }
  }

  private async logNotification(params: {
    entityId: string,
    channel: string,
    flow: string,
    status: string,
    referenceId: string
  }): Promise<void> {
    // In actual implementation, insert straight to PostgreSQL `prisma.notificationLog`
    console.log(`[Notification Log] ${params.flow} -> ${params.entityId}: ${params.status}`);
  }
}

export const notificationOrchestrator = new NotificationOrchestrator();
