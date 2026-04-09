export function calculateHaversine(gps1: string, gps2: string): number {
  if (!gps1 || !gps2) return 0;
  
  const [lat1, lon1] = gps1.split(',').map(n => parseFloat(n.trim()));
  const [lat2, lon2] = gps2.split(',').map(n => parseFloat(n.trim()));

  if (isNaN(lat1) || isNaN(lon1) || isNaN(lat2) || isNaN(lon2)) {
    return 0;
  }

  const R = 6371.0; // Earth radius in kilometers
  const dLat = (lat2 - lat1) * (Math.PI / 180.0);
  const dLon = (lon2 - lon1) * (Math.PI / 180.0);

  const lat1Rad = lat1 * (Math.PI / 180.0);
  const lat2Rad = lat2 * (Math.PI / 180.0);

  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.sin(dLon / 2) * Math.sin(dLon / 2) * Math.cos(lat1Rad) * Math.cos(lat2Rad);
            
  const cResult = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * cResult;
}
