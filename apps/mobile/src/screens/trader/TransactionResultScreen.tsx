import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, Radii, Shadows } from '../../theme';
import { MockDataService } from '../../services/mockDataService';

export default function TransactionResultScreen({ route, navigation }: any) {
  const { txn } = route.params || {};

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        {txn?.validation_status === 'APPROVED' ? (
          <>
            <View style={[styles.iconBox, { backgroundColor: Colors.greenLight }]}>
              <Ionicons name="checkmark-done" size={64} color={Colors.greenPrimary} />
            </View>
            <Text style={styles.titleSuccess}>Transaction Approved & Sealed</Text>
            
            <View style={styles.summaryBox}>
              <View style={styles.detailRow}>
                <Text style={styles.summaryText}>Trade Value:</Text>
                <Text style={styles.summaryValue}>₹{txn?.total_amount?.toLocaleString()}</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.summaryText}>Total Yield:</Text>
                <Text style={styles.summaryValue}>{txn?.quantity_kg} kg @ ₹{txn?.price_per_quintal}/qtl</Text>
              </View>
              <View style={[styles.detailRow, styles.blockchainBox]}>
                <Ionicons name="cube" size={16} color={Colors.blue} />
                <View style={{ flex: 1, marginLeft: 8 }}>
                  <Text style={styles.hashLabel}>Blockchain Imprint Hash</Text>
                  <Text style={styles.hashValue}>{txn?.tx_hash}</Text>
                </View>
              </View>
            </View>
            <Text style={styles.alertText}>The transaction is now permanently stored on the VeriFarm distributed ledger. Custody of the harvest has been officially transferred to you.</Text>
          </>
        ) : (
          <>
            <View style={[styles.iconBox, { backgroundColor: Colors.redBg }]}>
              <Ionicons name="close-circle" size={64} color={Colors.red} />
            </View>
            <Text style={styles.titleError}>Transaction Blocked</Text>
            <Text style={styles.reasonText}>Reason: {txn?.validation_status === 'BLOCKED' ? 'Price Below Allowed MSP limit' : 'Suspicious activity detected'}</Text>
            <Text style={styles.alertText}>The system has intercepted this transaction. The relevant parties and government authorities have been notified via smart contract events.</Text>
          </>
        )}

        <TouchableOpacity style={styles.btn} onPress={() => navigation.navigate('Home')}>
          <Text style={styles.btnText}>Return to Dashboard</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bgLight },
  content: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  iconBox: { width: 120, height: 120, borderRadius: 60, justifyContent: 'center', alignItems: 'center', marginBottom: 24, ...Shadows.card },
  titleSuccess: { fontSize: Typography.size.xxl, fontWeight: Typography.weight.bold, color: Colors.greenPrimary, marginBottom: 24, textAlign: 'center' },
  titleError: { fontSize: Typography.size.xxl, fontWeight: Typography.weight.bold, color: Colors.red, marginBottom: 16, textAlign: 'center' },
  summaryBox: { backgroundColor: Colors.white, padding: 24, borderRadius: Radii.card, width: '100%', marginBottom: 24, ...Shadows.card },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  summaryText: { fontSize: Typography.size.md, color: Colors.textSecondary },
  summaryValue: { fontSize: Typography.size.lg, fontWeight: Typography.weight.bold, color: Colors.textPrimary },
  blockchainBox: { backgroundColor: Colors.blueBg, padding: 16, borderRadius: Radii.input, marginBottom: 0, justifyContent: 'flex-start' },
  hashLabel: { fontSize: 10, color: Colors.blue, fontWeight: Typography.weight.bold, marginBottom: 4 },
  hashValue: { fontSize: Typography.size.sm, fontFamily: 'monospace', color: Colors.blue },
  reasonText: { fontSize: Typography.size.lg, fontWeight: Typography.weight.bold, color: Colors.textPrimary, marginBottom: 8, textAlign: 'center' },
  alertText: { fontSize: Typography.size.md, color: Colors.textSecondary, textAlign: 'center', marginBottom: 32, lineHeight: 22 },
  btn: { backgroundColor: Colors.greenPrimary, padding: 16, borderRadius: Radii.button, width: '100%', alignItems: 'center' },
  btnText: { color: Colors.white, fontWeight: Typography.weight.bold, fontSize: Typography.size.lg },
});
