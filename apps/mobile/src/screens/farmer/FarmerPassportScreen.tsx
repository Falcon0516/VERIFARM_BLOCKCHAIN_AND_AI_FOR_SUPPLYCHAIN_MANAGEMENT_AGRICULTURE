import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Share } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import PassportCard from '../../components/farmer/PassportCard';
import StatusBadge from '../../components/common/StatusBadge';

export default function FarmerPassportScreen() {

  const farmerData = {
    name: 'Ramesh Gowda',
    passportId: 'KA-TMK-20345',
    trustScore: 8.5,
    crops: ['Ragi', 'Tomato', 'Turmeric'],
    district: 'Tumkur',
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `VeriFarm Farmer Passport\nName: ${farmerData.name}\nID: ${farmerData.passportId}\nVerify here: https://verify.verifarm.in/farmer/${farmerData.passportId}`,
      });
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.header}>
          <Text style={styles.title}>Passport Details</Text>
          <TouchableOpacity onPress={handleShare}>
            <Ionicons name="share-social" size={24} color="#1B6B2F" />
          </TouchableOpacity>
        </View>

        <PassportCard {...farmerData} />

        <View style={styles.qrSection}>
          <View style={styles.qrPlaceholder}>
            <Ionicons name="qr-code" size={120} color="#333" />
          </View>
          <Text style={styles.qrHint}>Show this QR code at Mandi intake</Text>
        </View>

        <TouchableOpacity style={styles.blockchainBtn}>
          <Ionicons name="link" size={20} color="#1B6B2F" />
          <Text style={styles.blockchainText}>View on Blockchain</Text>
        </TouchableOpacity>

        <View style={styles.historySection}>
          <Text style={styles.sectionTitle}>Trust Score History</Text>
          <View style={styles.historyItem}>
            <StatusBadge status="APPROVED" />
            <Text style={styles.historyText}>+0.2 for Successful Ragi Harvest Delivery</Text>
          </View>
          <View style={styles.historyItem}>
            <StatusBadge status="APPROVED" />
            <Text style={styles.historyText}>+0.1 Consistent Quality Bonus</Text>
          </View>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F0',
  },
  scroll: {
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  qrSection: {
    alignItems: 'center',
    backgroundColor: '#FFF',
    padding: 32,
    borderRadius: 16,
    marginVertical: 16,
  },
  qrPlaceholder: {
    padding: 16,
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 12,
  },
  qrHint: {
    marginTop: 16,
    color: '#546E7A',
    fontSize: 14,
  },
  blockchainBtn: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#E8F5E9',
    borderRadius: 12,
    marginBottom: 24,
  },
  blockchainText: {
    color: '#1B6B2F',
    fontWeight: 'bold',
    marginLeft: 8,
  },
  historySection: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  historyText: {
    marginLeft: 12,
    flex: 1,
    color: '#546E7A',
  },
});
