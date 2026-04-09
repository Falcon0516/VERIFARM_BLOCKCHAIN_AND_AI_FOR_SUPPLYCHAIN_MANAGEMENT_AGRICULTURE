import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, Radii, Shadows } from '../../theme';
import { MockDataService } from '../../services/mockDataService';

export default function TransactionHistoryScreen({ navigation }: any) {
  const transactions = MockDataService.getAllTransactions();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Transaction History</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {transactions.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="receipt-outline" size={48} color={Colors.textSecondary} />
            <Text style={styles.emptyText}>No transactions found</Text>
          </View>
        ) : (
          transactions.map((txn) => (
            <TouchableOpacity key={txn.txn_id} style={styles.txCard}>
              <View style={styles.txHeader}>
                <Text style={styles.txId}>{txn.txn_id}</Text>
                <View style={[
                  styles.statusBadge, 
                  { backgroundColor: txn.validation_status === 'APPROVED' ? Colors.greenLight : Colors.redBg }
                ]}>
                  <Text style={[
                    styles.statusText,
                    { color: txn.validation_status === 'APPROVED' ? Colors.greenPrimary : Colors.red }
                  ]}>
                    {txn.validation_status}
                  </Text>
                </View>
              </View>

              <View style={styles.txDetails}>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Crop</Text>
                  <Text style={styles.detailValue}>{txn.crop} - {txn.quantity_kg}kg</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Farmer</Text>
                  <Text style={styles.detailValue}>{txn.farmer_name}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Total Amount</Text>
                  <Text style={styles.detailValueBold}>₹{txn.total_amount.toLocaleString()}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Date</Text>
                  <Text style={styles.detailValue}>{new Date(txn.timestamp).toLocaleDateString()}</Text>
                </View>
              </View>

              {txn.validation_status === 'BLOCKED' && (
                <View style={styles.blockReason}>
                  <Ionicons name="warning" size={16} color={Colors.red} />
                  <Text style={styles.blockReasonText}>{txn.block_reason}</Text>
                </View>
              )}
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bgLight },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, backgroundColor: Colors.white, ...Shadows.card },
  backBtn: { padding: 4 },
  headerTitle: { fontSize: Typography.size.xl, fontWeight: Typography.weight.bold, color: Colors.textPrimary },
  scroll: { padding: 16, paddingBottom: 40 },
  emptyState: { alignItems: 'center', justifyContent: 'center', paddingVertical: 60 },
  emptyText: { fontSize: Typography.size.lg, color: Colors.textSecondary, marginTop: 16 },
  txCard: { backgroundColor: Colors.white, borderRadius: Radii.card, padding: 16, marginBottom: 12, ...Shadows.card },
  txHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  txId: { fontSize: Typography.size.md, fontWeight: Typography.weight.bold, color: Colors.textPrimary, fontFamily: 'monospace' },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: Radii.badge },
  statusText: { fontSize: Typography.size.xs, fontWeight: Typography.weight.bold },
  txDetails: { gap: 8 },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between' },
  detailLabel: { fontSize: Typography.size.sm, color: Colors.textSecondary },
  detailValue: { fontSize: Typography.size.sm, color: Colors.textPrimary },
  detailValueBold: { fontSize: Typography.size.md, fontWeight: Typography.weight.bold, color: Colors.textPrimary },
  blockReason: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 16, padding: 12, backgroundColor: Colors.redBg, borderRadius: Radii.input },
  blockReasonText: { fontSize: Typography.size.sm, color: Colors.red, flex: 1 },
});
