import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, Radii, Shadows } from '../../theme';
import { MockDataService } from '../../services/mockDataService';
import { useAppSelector } from '../../store/hooks';

export default function PaymentsScreen({ navigation }: any) {
  const { t } = useTranslation();
  const user = useAppSelector((state) => state.auth.user);
  
  const transactions = MockDataService.getTransactionsByFarmer(user?.entity_id || 'FARM-KA-TMK-10023').reverse();
  const stats = MockDataService.getFarmerStats(user?.entity_id || 'FARM-KA-TMK-10023');

  const renderPayment = ({ item }: any) => {
    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.iconContainer}>
            <Ionicons name="cash" size={24} color={Colors.greenPrimary} />
          </View>
          <View style={styles.headerInfo}>
            <Text style={styles.cropName}>{item.crop} Sale</Text>
            <Text style={styles.traderName}>Trader: {item.trader_name}</Text>
          </View>
          <Text style={styles.amount}>₹{(item.total_amount).toLocaleString()}</Text>
        </View>
        
        <View style={styles.cardBody}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Transaction ID</Text>
            <Text style={styles.detailValue}>{item.txn_id}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Quantity</Text>
            <Text style={styles.detailValue}>{item.quantity_kg} kg @ ₹{item.price_per_quintal}/qtl</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Status</Text>
            <View style={[styles.statusBadge, { backgroundColor: item.validation_status === 'APPROVED' ? Colors.greenLight : Colors.redBg }]}>
              <Text style={[styles.statusText, { color: item.validation_status === 'APPROVED' ? Colors.greenPrimary : Colors.red }]}>
                {item.validation_status === 'APPROVED' ? 'Settled to Bank' : 'Blocked'}
              </Text>
            </View>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Date</Text>
            <Text style={styles.detailValue}>{new Date(item.timestamp).toLocaleDateString()}</Text>
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('farmer.payment_title', 'Payments')}</Text>
        <View style={{ width: 24 }} />
      </View>
      
      <View style={styles.summaryBox}>
        <Text style={styles.summaryLabel}>Total Earnings</Text>
        <Text style={styles.summaryAmount}>₹{stats.totalEarnings.toLocaleString()}</Text>
        <Text style={styles.summarySub}>From {transactions.length} verified transactions</Text>
      </View>

      <FlatList
        data={transactions}
        keyExtractor={(item) => item.txn_id}
        renderItem={renderPayment}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="wallet-outline" size={48} color={Colors.textSecondary} />
            <Text style={styles.emptyText}>No payments received yet</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bgLight },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, backgroundColor: Colors.white, ...Shadows.card },
  backBtn: { padding: 4 },
  headerTitle: { fontSize: Typography.size.xl, fontWeight: Typography.weight.bold, color: Colors.textPrimary },
  summaryBox: { padding: 24, backgroundColor: Colors.greenPrimary, alignItems: 'center' },
  summaryLabel: { color: 'rgba(255,255,255,0.8)', fontSize: Typography.size.md, marginBottom: 8 },
  summaryAmount: { color: Colors.white, fontSize: 36, fontWeight: Typography.weight.bold, marginBottom: 8 },
  summarySub: { color: 'rgba(255,255,255,0.6)', fontSize: Typography.size.sm },
  list: { padding: 16 },
  card: { backgroundColor: Colors.white, borderRadius: Radii.card, padding: 16, marginBottom: 16, ...Shadows.card },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 16, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: Colors.border },
  iconContainer: { width: 48, height: 48, borderRadius: 24, backgroundColor: Colors.greenLight, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  headerInfo: { flex: 1 },
  cropName: { fontSize: Typography.size.lg, fontWeight: Typography.weight.bold, color: Colors.textPrimary },
  traderName: { fontSize: Typography.size.sm, color: Colors.textSecondary, marginTop: 4 },
  amount: { fontSize: Typography.size.xl, fontWeight: Typography.weight.bold, color: Colors.greenPrimary },
  cardBody: { gap: 12 },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  detailLabel: { fontSize: Typography.size.sm, color: Colors.textSecondary },
  detailValue: { fontSize: Typography.size.sm, fontWeight: Typography.weight.medium, color: Colors.textPrimary, fontFamily: 'monospace' },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: Radii.badge },
  statusText: { fontSize: Typography.size.xs, fontWeight: Typography.weight.bold },
  emptyContainer: { alignItems: 'center', justifyContent: 'center', paddingVertical: 60 },
  emptyText: { marginTop: 16, fontSize: Typography.size.lg, color: Colors.textSecondary },
});
