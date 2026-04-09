import React from 'react';
import { View, StyleSheet, TouchableOpacity, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import QRScanner from '../../components/common/QRScanner';
import { Colors, Typography } from '../../theme';
import { MockDataService } from '../../services/mockDataService';

export default function ScanBatchScreen({ navigation }: any) {
  const handleScan = (data: string) => {
    let tokenId = data;
    if (data.includes('verifarm://batch/')) {
      tokenId = data.replace('verifarm://batch/', '');
    }

    const batch = MockDataService.getBatchByToken(tokenId);

    if (batch) {
      if (batch.status === 'VERIFIED') {
        navigation.navigate('EnterTransaction', { tokenData: { tokenId: batch.token_id } });
      } else {
        alert(`Cannot trade this batch. Current status: ${batch.status}`);
        navigation.goBack();
      }
    } else {
      alert('Batch not found in the system');
      navigation.goBack();
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={Colors.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Scan Batch Token</Text>
        <View style={{ width: 24 }} />
      </View>
      
      <View style={styles.scannerContainer}>
        <QRScanner 
          onScan={handleScan} 
          title="Scan Verified Batch" 
          subtitle="Scan Farmer's QR to initiate trade transaction"
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bgDark },
  header: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between', 
    padding: 16, 
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    paddingTop: 50,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  backBtn: { padding: 4 },
  headerTitle: { fontSize: Typography.size.xl, fontWeight: Typography.weight.bold, color: Colors.white },
  scannerContainer: { flex: 1 },
});
