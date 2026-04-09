import React from 'react';
import { View, StyleSheet, TouchableOpacity, Text, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import QRScanner from '../../components/common/QRScanner';
import { Colors, Typography } from '../../theme';
import { MockDataService } from '../../services/mockDataService';
import { useAppSelector } from '../../store/hooks';

export default function ScanPickupScreen({ navigation }: any) {
  const user = useAppSelector((state) => state.auth.user);

  const handleScan = (data: string) => {
    let tokenId = data;
    if (data.includes('verifarm://batch/')) {
      tokenId = data.replace('verifarm://batch/', '');
    }

    const batch = MockDataService.getBatchByToken(tokenId);

    if (batch) {
      if (batch.status === 'SOLD') {
        const transport = MockDataService.startTransport({
          token_id: tokenId,
          transporter_id: user?.entity_id || 'TRP-KA-00789',
          vehicle_num: user?.vehicle_number || 'KA-19-AB-7890',
          from_entity: 'Mandi/Trader',
          to_entity: 'Processor/Mill',
          bags_loaded: Math.floor((batch.verified_qty_kg || batch.declared_qty_kg) / 50),
        });

        if (transport) {
          Alert.alert('Pickup Confirmed', `Batch ${tokenId} successfully loaded onto vehicle ${user?.vehicle_number || 'KA-19-AB-7890'}. GPS tracking active.`);
          navigation.navigate('Home');
        }
      } else {
        Alert.alert('Invalid Batch', `Cannot pickup this batch. Current status: ${batch.status}. Batch must be SOLD first.`);
        navigation.goBack();
      }
    } else {
      Alert.alert('Error', 'Batch not found in the system');
      navigation.goBack();
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={Colors.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Scan for Pickup</Text>
        <View style={{ width: 24 }} />
      </View>
      
      <View style={styles.scannerContainer}>
        <QRScanner 
          onScan={handleScan} 
          title="Scan Loading Batch" 
          subtitle="Scan the QR at the loading dock to initiate transport"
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
