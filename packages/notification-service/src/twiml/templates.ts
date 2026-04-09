import { kn } from '../i18n/kn';
import { hi } from '../i18n/hi';
import { en } from '../i18n/en';

export type Language = 'kn' | 'hi' | 'en';
export type FlowType = 'REGISTRATION' | 'HARVEST' | 'HARVEST_DETAILS' | 'HARVEST_CONFIRM' | 'MSP_ALERT' | 'PAYMENT' | 'PASSPORT';

export const generateTwiMLScript = (flow: FlowType, data: any, language: Language = 'kn'): string => {
  let dictionary;
  if (language === 'hi') dictionary = hi;
  else if (language === 'en') dictionary = en;
  else dictionary = kn; // Default to Kannada
  
  const templateFn = dictionary.SCRIPTS[flow] as any;
  if (!templateFn) {
    throw new Error(`Flow ${flow} not found in language ${language}`);
  }
  
  return templateFn(data).trim().replace(/\s+/g, ' ');
};
