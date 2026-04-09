export const CROP_CODES: Record<string, string> = {
  Ragi: 'RAGI',
  Tomato: 'TOM',
  Turmeric: 'TUR',
  Rice: 'RICE',
  Mango: 'MNG',
};

export const DISTRICT_CODES: Record<string, string> = {
  Tumkur: 'TMK',
  Bangalore: 'BLR',
  Mysore: 'MYS',
  Hubli: 'HBL',
  Mandya: 'MND',
  Kolar: 'KLR',
};

export function generateFarmerID(district: string): string {
  const districtCode = DISTRICT_CODES[district] || 'UNK';
  const randomSuffix = Math.floor(10000 + Math.random() * 90000); // 5 digits
  return `KA-${districtCode}-${randomSuffix}`;
}

export function generateTokenID(crop: string, year: number, seq: number): string {
  const cropCode = CROP_CODES[crop] || 'UNK';
  const paddedSeq = seq.toString().padStart(3, '0');
  return `${cropCode}-TK-${year}-${paddedSeq}`;
}

export function generateTxnID(year: number, seq: number): string {
  const paddedSeq = seq.toString().padStart(5, '0');
  return `TXN-MND-${year}-${paddedSeq}`;
}

export function generateCustodyID(year: number, seq: number): string {
  const paddedSeq = seq.toString().padStart(5, '0');
  return `CUST-TRP-${year}-${paddedSeq}`;
}

export function generateBatchID(year: number, seq: number): string {
  const paddedSeq = seq.toString().padStart(4, '0');
  return `BAT-${year}-${paddedSeq}`;
}

export function generateRetailID(year: number, seq: number): string {
  const paddedSeq = seq.toString().padStart(5, '0');
  return `RET-${year}-${paddedSeq}`;
}

export function generateFlagID(): string {
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  return `FLAG-${randomSuffix}`;
}
