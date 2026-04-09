export const en = {
  SCRIPTS: {
    REGISTRATION: (data: { farmerName: string; date: string; time: string; talukOffice: string; address: string }) => `
      Hello. I am calling from VeriFarm.
      Your name is ${data.farmerName}. For your farmer registration,
      please visit the ${data.talukOffice} on ${data.date}.
      Time: ${data.time}.
      Please bring your Aadhaar card, land survey number, and bank passbook.
      Office address: ${data.address}.
      For more information, press one.
      To confirm your visit, press two.
    `,
    
    HARVEST: (data: { farmerName: string }) => `
      Hello ${data.farmerName}.
      I am calling from VeriFarm.
      Is your ragi harvest complete?
      Press one for yes.
      Press two for no.
    `,
    
    HARVEST_DETAILS: (data: { crop: string }) => `
      That's great. How many bags of ${data.crop} do you have?
      How many kilograms per bag? Please tell me.
    `,
    
    HARVEST_CONFIRM: (data: { bags: number; kgPerBag: number; totalKg: number; crop: string; tokenID: string }) => `
      Okay. Your ${data.bags} bags, with ${data.kgPerBag} kilograms per bag,
      totaling ${data.totalKg} kilograms of ${data.crop} has been declared.
      Your token ID is: ${data.tokenID}.
      Please note this number. Your QR code has been sent to your WhatsApp.
    `,
    
    MSP_ALERT: (data: { farmerName: string; traderName: string; price: number; msp: number; crop: string }) => `
      ${data.farmerName}, IMPORTANT message!
      Your ${data.crop} is currently being bought by ${data.traderName} for ${data.price} rupees.
      However, the Minimum Support Price is ${data.msp} rupees.
      This price is lower than the MSP. Please DO NOT sell your crop!
      For assistance, press one to connect to the Agriculture Officer.
      To report this transaction, press two.
    `,
    
    PAYMENT: (data: { farmerName: string; amount: number; crop: string; traderName: string; txnRef: string }) => `
      Hello ${data.farmerName}.
      Payment of ${data.amount} rupees for your ${data.crop} sale has been received.
      Sent by ${data.traderName}.
      Reference number: ${data.txnRef}.
      VeriFarm. Thank you.
    `,
    
    PASSPORT: (data: { farmerName: string; farmerID: string }) => `
      Hello ${data.farmerName}.
      Your VeriFarm farmer registration is successful.
      Your Farmer Passport ID is: ${data.farmerID}.
      This number is useful everywhere. Please note it down.
      Your QR card has been sent to WhatsApp.
      VeriFarm. Thank you.
    `
  }
};
