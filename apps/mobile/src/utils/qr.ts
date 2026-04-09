export const parseHarvestQR = (data: string) => {
  try {
    // Assuming format VERIFARM:HT:tokenId:timestamp or similar JSON payload
    if (data.startsWith('{')) {
      return JSON.parse(data);
    }
    
    // Fallback if not JSON
    const parts = data.split(':');
    if (parts[0] === 'VERIFARM' && parts[1] === 'HT') {
       return { tokenId: parts[2] };
    }
    return null;
  } catch (error) {
    console.error('Failed to parse QR', error);
    return null;
  }
};

export const generatePaymentQR = (upiId: string, name: string, amount: number) => {
  // UPI standard intent URL
  return `upi://pay?pa=${upiId}&pn=${encodeURIComponent(name)}&am=${amount}&cu=INR`;
};
