export const APP_CONSTANTS = {
  CROP_MSP: {
    'Ragi': 4290,
    'Rice': 2183,
    'Turmeric': 7000,
  },
  PROCESSOR_YIELD_THRESHOLDS: {
    'Ragi': { min: 82.0, max: 88.0 },
    'Rice': { min: 65.0, max: 70.0 },
    'Turmeric': { min: 20.0, max: 25.0 },
    'Tomato': { min: 35.0, max: 45.0 },
    'Mango': { min: 55.0, max: 65.0 }
  },
  TRUST_SCORE: {
    INITIAL: 5.0,
    MAX: 10.0,
    MIN: 0.0,
    DELTAS: {
      SUCCESSFUL_DELIVERY: 0.2,
      ROUTE_DEVIATION: -1.0,
      MSP_COMPLIANCE: 0.5,
      BELOW_MSP_FLAG: -2.0,
      YIELD_ANOMALY: -1.5
    }
  }
};
