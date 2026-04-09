import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import TrustScoreBadge from '../common/TrustScoreBadge';

interface PassportCardProps {
  farmerName: string;
  passportId: string;
  trustScore: number;
  crops: string[];
  district: string;
  onPressQR?: () => void;
}

export default function PassportCard({ farmerName, passportId, trustScore, crops, district, onPressQR }: PassportCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.idContainer}>
          <Text style={styles.idLabel}>FARMER PASSPORT ID</Text>
          <Text style={styles.idValue}>{passportId}</Text>
        </View>
        <TouchableOpacity style={styles.qrButton} onPress={onPressQR}>
          <Ionicons name="qr-code" size={32} color="#1B6B2F" />
        </TouchableOpacity>
      </View>

      <Text style={styles.name}>{farmerName}</Text>
      <Text style={styles.district}>{district} District</Text>

      <View style={styles.cropsContainer}>
        {crops.map((crop, index) => (
          <View key={index} style={styles.cropTag}>
            <Text style={styles.cropText}>{crop}</Text>
          </View>
        ))}
      </View>

      <View style={styles.footer}>
        <TrustScoreBadge score={trustScore} />
        <View style={styles.verifiedRow}>
          <Ionicons name="shield-checkmark" size={16} color="#1B6B2F" style={styles.shieldIcon} />
          <Text style={styles.verifiedText}>Aadhaar Verified</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 20,
    marginVertical: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  idContainer: {},
  idLabel: {
    fontSize: 10,
    color: '#546E7A',
    fontWeight: 'bold',
    letterSpacing: 1.2,
  },
  idValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1B6B2F',
    marginTop: 2,
  },
  qrButton: {
    padding: 4,
    backgroundColor: '#F5F5F0',
    borderRadius: 8,
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  district: {
    fontSize: 14,
    color: '#546E7A',
    marginBottom: 16,
  },
  cropsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 20,
  },
  cropTag: {
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#C8E6C9',
  },
  cropText: {
    color: '#2E7D32',
    fontSize: 12,
    fontWeight: 'bold',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#F5F5F0',
    paddingTop: 16,
  },
  verifiedRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  shieldIcon: {
    marginRight: 4,
  },
  verifiedText: {
    fontSize: 12,
    color: '#1B6B2F',
    fontWeight: '500',
  },
});
