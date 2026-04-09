import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface PriceRangeBarProps {
  msp: number;
  mandiAvg: number;
  minAllowed: number;
  maxAllowed: number;
  currentPrice?: number;
}

export default function PriceRangeBar({ msp, mandiAvg, minAllowed, maxAllowed, currentPrice }: PriceRangeBarProps) {
  const range = maxAllowed - minAllowed;
  const mspLeft = ((msp - minAllowed) / range) * 100;
  const mandiLeft = ((mandiAvg - minAllowed) / range) * 100;
  
  let currentLeft = 0;
  if (currentPrice) {
    currentLeft = Math.min(100, Math.max(0, ((currentPrice - minAllowed) / range) * 100));
  }

  return (
    <View style={styles.container}>
      <View style={styles.labelsRow}>
        <Text style={styles.label}>₹{minAllowed}</Text>
        <Text style={styles.label}>₹{maxAllowed}</Text>
      </View>
      <View style={styles.bar}>
        {/* MSP Marker */}
        <View style={[styles.marker, { left: `${mspLeft}%`, backgroundColor: '#C9A227' }]} />
        {/* Mandi Avg Marker */}
        <View style={[styles.marker, { left: `${mandiLeft}%`, backgroundColor: '#1B6B2F' }]} />
        
        {currentPrice && (
          <View style={[
            styles.currentMarker,
            { left: `${currentLeft}%`, backgroundColor: currentPrice >= msp ? '#2E7D32' : '#C62828' }
          ]} />
        )}
      </View>
      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: '#C9A227' }]} />
          <Text style={styles.legendText}>MSP</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: '#1B6B2F' }]} />
          <Text style={styles.legendText}>Mandi Avg</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 10,
  },
  labelsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  label: {
    fontSize: 12,
    color: '#546E7A',
  },
  bar: {
    height: 12,
    backgroundColor: '#E0E0E0',
    borderRadius: 6,
    position: 'relative',
  },
  marker: {
    position: 'absolute',
    width: 4,
    height: 16,
    top: -2,
    borderRadius: 2,
  },
  currentMarker: {
    position: 'absolute',
    width: 12,
    height: 12,
    borderRadius: 6,
    top: 0,
    borderWidth: 2,
    borderColor: '#FFF',
    transform: [{ translateX: -6 }],
  },
  legend: {
    flexDirection: 'row',
    marginTop: 8,
    gap: 16,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 4,
  },
  legendText: {
    fontSize: 12,
    color: '#546E7A',
  },
});
