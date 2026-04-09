export const kn = {
  SCRIPTS: {
    REGISTRATION: (data: { farmerName: string; date: string; time: string; talukOffice: string; address: string }) => `
      Namaskara. Nanu VeriFarm nainda kelutideeni.
      Nimma hesaru ${data.farmerName}. Nimma farmer registration agi,
      dayavittu ${data.date} nalle ${data.talukOffice} ge barbeku.
      Samaya: ${data.time}.
      Tegondhu baruvudu: Aadhaar card, land survey number, mathu bank passbook.
      Office address: ${data.address}.
      Hechu maahithi agi, ondu annu press maadi.
      Confirm agi, yeradu annu press maadi.
    `,
    
    HARVEST: (data: { farmerName: string }) => `
      Namaskara ${data.farmerName} avare.
      Nanu VeriFarm nainda kelutideeni.
      Nimma ragi aravethe mugitu end?
      Aytu endare ondu annu press maadi.
      Illa endare yeradu annu press maadi.
    `,
    
    HARVEST_DETAILS: (data: { crop: string }) => `
      Thumba chennagide. Eshthu bags ${data.crop} iruttade?
      Pratheeyondu bag eshthu kilo? Daya maadi heli.
    `,
    
    HARVEST_CONFIRM: (data: { bags: number; kgPerBag: number; totalKg: number; crop: string; tokenID: string }) => `
      Sari. Nimma ${data.bags} bags, odu bag ge ${data.kgPerBag} kilo,
      ottare ${data.totalKg} kilo ${data.crop} declared aagide.
      Nimma token ID: ${data.tokenID}.
      Ee number note maadi. Nimma QR code WhatsApp ge pathavagide.
    `,
    
    MSP_ALERT: (data: { farmerName: string; traderName: string; price: number; msp: number; crop: string }) => `
      ${data.farmerName} avare, IMPORTANT message!
      Nimma ${data.crop} ippaga ${data.traderName} avaru rupaye ${data.price} kku maratiddare.
      Aadre MSP rupaye ${data.msp}.
      Ee bele MSP ge kammavagide. Nimma crop matada bedi!
      Nimage sahaya agi, ondu annu press maadi — Agriculture Officer connect aagutte.
      Ee transaction report agi, yeradu annu press maadi.
    `,
    
    PAYMENT: (data: { farmerName: string; amount: number; crop: string; traderName: string; txnRef: string }) => `
      Namaskara ${data.farmerName} avare.
      Nimma ${data.crop} vikrayakke rupaye ${data.amount} payment bandu ede.
      ${data.traderName} avaru pathayisidare.
      Reference number: ${data.txnRef}.
      VeriFarm. Dhanyavadagalu.
    `,
    
    PASSPORT: (data: { farmerName: string; farmerID: string }) => `
      Namaskara ${data.farmerName} avare.
      Nimma VeriFarm farmer registration aagide.
      Nimma Farmer Passport ID: ${data.farmerID}.
      Ee number ella jagadalli bahupayogiyaguttade. Note maadi.
      Nimma QR card WhatsApp ge pathavagide.
      VeriFarm. Dhanyavadagalu.
    `
  }
};
