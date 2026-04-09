import { bridgeClient } from '../bridge/saathi-bridge.client';

export class CallService {
  /**
   * Initiates an outbound voice call via Saathi Bridge.
   * Saathi Bridge internally handles Twilio and Sarvam AI TTS.
   */
  async initiateCall(params: {
    toPhone: string;
    script: string;
    language: 'kn' | 'hi' | 'en';
    twimlCallbackUrl: string;
    statusCallbackUrl: string;
    flowType: string;
    metadata: Record<string, any>;
  }): Promise<{ callSid: string; status: string }> {
    const response = await bridgeClient.post('/voice/call', {
      to: params.toPhone,
      script: params.script,
      language: params.language,
      twiml_callback_url: params.twimlCallbackUrl,
      status_callback_url: params.statusCallbackUrl,
      flow_type: params.flowType,
      metadata: params.metadata
    });
    
    return { callSid: response.call_sid, status: response.status };
  }
}

export const callService = new CallService();
