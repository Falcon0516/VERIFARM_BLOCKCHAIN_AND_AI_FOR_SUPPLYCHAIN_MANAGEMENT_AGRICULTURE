export const hi = {
  SCRIPTS: {
    REGISTRATION: (data: { farmerName: string; date: string; time: string; talukOffice: string; address: string }) => `
      Namaskar. Main VeriFarm se bol raha hoon.
      Aapka naam ${data.farmerName} hai. Aapka farmer registration ke liye,
      kripya ${data.date} ko ${data.talukOffice} par aayein.
      Samay: ${data.time}.
      Aadhaar card, land survey number, aur bank passbook saath laayein.
      Office address: ${data.address}.
      Adhik jaankari ke liye, ek dabayein.
      Confirm karne ke liye, do dabayein.
    `,
    
    HARVEST: (data: { farmerName: string }) => `
      Namaskar ${data.farmerName} ji.
      Main VeriFarm se bol raha hoon.
      Kya aapki ragi ki katai poori ho gayi hai?
      Haan ke liye ek dabayein.
      Nahi ke liye do dabayein.
    `,
    
    HARVEST_DETAILS: (data: { crop: string }) => `
      Bahut badhiya. Kitne bags ${data.crop} hain?
      Har bag kitne kilo ka hai? Kripya batayein.
    `,
    
    HARVEST_CONFIRM: (data: { bags: number; kgPerBag: number; totalKg: number; crop: string; tokenID: string }) => `
      Theek hai. Aapke ${data.bags} bags, ek bag me ${data.kgPerBag} kilo,
      kul ${data.totalKg} kilo ${data.crop} declare ho gaya hai.
      Aapka token ID hai: ${data.tokenID}.
      Ise note kar lein. Aapka QR code WhatsApp par bheja gaya hai.
    `,
    
    MSP_ALERT: (data: { farmerName: string; traderName: string; price: number; msp: number; crop: string }) => `
      ${data.farmerName} ji, ZAROORI sandesh!
      Aapki ${data.crop} abhi ${data.traderName} dwara ${data.price} rupaye me kharidi ja rahi hai.
      Lekin MSP ${data.msp} rupaye hai.
      Ye daam MSP se kam hai. Apni fasal mat bechiye!
      Madad ke liye, ek dabayein — Agriculture officer se baat hogi.
      Is transaction ko report karne ke liye, do dabayein.
    `,
    
    PAYMENT: (data: { farmerName: string; amount: number; crop: string; traderName: string; txnRef: string }) => `
      Namaskar ${data.farmerName} ji.
      Aapki ${data.crop} bikri ka payment ${data.amount} rupaye aa gaya hai.
      Ise ${data.traderName} ne bheja hai.
      Reference number: ${data.txnRef}.
      VeriFarm. Dhanyavad.
    `,
    
    PASSPORT: (data: { farmerName: string; farmerID: string }) => `
      Namaskar ${data.farmerName} ji.
      Aapka VeriFarm farmer registration ho gaya hai.
      Aapka Farmer Passport ID hai: ${data.farmerID}.
      Ise zaroor note kar lein.
      Aapka QR card WhatsApp par bheja gaya hai.
      VeriFarm. Dhanyavad.
    `
  }
};
