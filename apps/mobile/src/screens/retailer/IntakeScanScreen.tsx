import React from 'react';
import { View, StyleSheet, TouchableOpacity, Text, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import QRScanner from '../../components/common/QRScanner';
import { Colors, Typography } from '../../theme';
import { MockDataService } from '../../services/mockDataService';
import { useAppSelector } from '../../store/hooks';

export default function IntakeScanScreen({ navigation }: any) {
  const user = useAppSelector((state) => state.auth.user);

  const handleScan = (data: string) => {
    let tokenId = data;
    if (data.includes('verifarm://batch/')) {
      tokenId = data.replace('verifarm://batch/', '');
    }

    const records = MockDataService.getAllProcessingRecords();
    const processRec = records.find(r => r.source_token_id === tokenId && r.status === 'COMPLETE');

    if (processRec) {
      const stock = MockDataService.receiveStock({
        processed_token_id: tokenId,
        retailer_id: user?.entity_id || 'RET-GST-001',
        retailer_name: user?.name || 'FreshMart Organics',
        product_name: processRec.output_product || 'Processed Product',
        received_qty_kg: processRec.output_qty_kg || 100,
        origin_farm_token: processRec.source_token_id,
        retail_price_per_kg: 45, // Default mock pricing
      });

      if (stock) {
        Alert.alert('Stock Received', `${stock.product_name} (${stock.received_qty_kg}kg) added to inventory. You can now generate consumer QR labels.`);
        navigation.navigate('Home');
      }
    } else {
      Alert.alert(
        'Invalid Origin',
        'Scanned batch is not recognized as completed processed stock. Are you sure you scanned a valid Processor QA sticker?'
      );
      navigation.goBack();
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={Colors.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Receive Inventory</Text>
        <View style={{ width: 24 }} />
      </View>
      
      <View style={styles.scannerContainer}>
        <QRScanner 
          onScan={handleScan} 
          title="Scan Wholesale Pack" 
          subtitle="Scan incoming processed goods to log inventory."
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
