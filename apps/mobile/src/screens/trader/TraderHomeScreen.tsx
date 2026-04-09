import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { logout } from '../../store/authSlice';
import { Colors, Typography, Radii, Shadows } from '../../theme';
import { MockDataService } from '../../services/mockDataService';

export default function TraderHomeScreen({ navigation }: any) {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const stats = MockDataService.getTraderStats(user?.entity_id || 'TRADER-APMC-TMK-0045');
  const mspRates = MockDataService.getMSPRates().filter((r) => r.price > 0).slice(0, 3);
  const recentTxns = MockDataService.getTransactionsByTrader(user?.entity_id || 'TRADER-APMC-TMK-0045').slice(-5).reverse();
  const blockedTxn = recentTxns.find((t) => t.validation_status === 'BLOCKED');

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Trader Dashboard</Text>
            <Text style={styles.name}>{user?.name || 'Rajesh Naik'}</Text>
          </View>
          <View style={styles.headerRight}>
            <View style={styles.licenseBadge}>
              <Text style={styles.licenseText}>APMC Licensed</Text>
            </View>
          </View>
        </View>

        {/* MSP Benchmark Banner */}
        <View style={styles.mspBanner}>
          <View style={styles.mspHeader}>
            <Ionicons name="bar-chart" size={18} color={Colors.white} />
            <Text style={styles.mspTitle}>Current MSP Rates</Text>
          </View>
          <View style={styles.mspGrid}>
            {mspRates.map((rate) => (
              <View key={rate.crop} style={styles.mspItem}>
                <Text style={styles.mspCrop}>{rate.crop}</Text>
                <Text style={styles.mspPrice}>₹{rate.price.toLocaleString()}/qtl</Text>
              </View>
            ))}
          </View>
          <Text style={styles.mspSource}>Source: Govt. of India (CACP) · Updated today</Text>
        </View>

        {/* Blocked Alert */}
        {blockedTxn && (
          <View style={styles.blockedBanner}>
            <Ionicons name="alert-circle" size={20} color={Colors.red} />
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={styles.blockedTitle}>Blocked Transaction Alert</Text>
              <Text style={styles.blockedDetail}>{blockedTxn.txn_id} — {blockedTxn.block_reason}</Text>
            </View>
          </View>
        )}

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{stats.todayVolume}</Text>
            <Text style={styles.statLabel}>Today's Volume</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{stats.transactionCount}</Text>
            <Text style={styles.statLabel}>Transactions</Text>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.actionsGrid}>
          <TouchableOpacity style={styles.actionCard} onPress={() => navigation.navigate('Scan')}>
            <View style={[styles.actionIcon, { backgroundColor: Colors.greenLight }]}>
              <Ionicons name="create" size={24} color={Colors.greenPrimary} />
            </View>
            <Text style={styles.actionTitle}>Record Sale</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionCard} onPress={() => navigation.navigate('Scan')}>
            <View style={[styles.actionIcon, { backgroundColor: Colors.amberBg }]}>
              <Ionicons name="qr-code" size={24} color="#E65100" />
            </View>
            <Text style={styles.actionTitle}>Scan Token</Text>
          </TouchableOpacity>
        </View>

        {/* Recent Transactions */}
        <Text style={styles.sectionTitle}>Recent Transactions</Text>
        <View style={styles.txCard}>
          {recentTxns.length === 0 ? (
            <Text style={styles.emptyText}>No transactions yet</Text>
          ) : (
            recentTxns.map((txn) => (
              <View key={txn.txn_id} style={styles.txRow}>
                <View style={styles.txLeft}>
                  <Text style={styles.txCrop}>{txn.crop} — {txn.quantity_kg}kg</Text>
                  <Text style={styles.txFarmer}>{txn.farmer_name}</Text>
                </View>
                <View style={styles.txRight}>
                  <Text style={styles.txAmount}>₹{txn.total_amount.toLocaleString()}</Text>
                  <View style={[
                    styles.txStatus,
                    { backgroundColor: txn.validation_status === 'APPROVED' ? Colors.greenLight : Colors.redBg },
                  ]}>
                    <Text style={[
                      styles.txStatusText,
                      { color: txn.validation_status === 'APPROVED' ? Colors.greenPrimary : Colors.red },
                    ]}>
                      {txn.validation_status}
                    </Text>
                  </View>
                </View>
              </View>
            ))
          )}
          <TouchableOpacity style={styles.viewAllBtn} onPress={() => navigation.navigate('History')}>
            <Text style={styles.viewAllText}>View All Transactions</Text>
            <Ionicons name="chevron-forward" size={16} color={Colors.blue} />
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bgLight },
  scroll: { padding: 16, paddingBottom: 80 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 },
  greeting: { fontSize: Typography.size.md, color: Colors.textSecondary },
  name: { fontSize: Typography.size.xxl, fontWeight: Typography.weight.bold, color: '#E65100' },
  headerRight: { alignItems: 'flex-end' },
  licenseBadge: { backgroundColor: Colors.amberBg, paddingHorizontal: 10, paddingVertical: 4, borderRadius: Radii.badge, borderWidth: 1, borderColor: '#FFE0B2' },
  licenseText: { fontSize: Typography.size.xs, color: '#E65100', fontWeight: Typography.weight.bold },
  // MSP Banner
  mspBanner: { backgroundColor: Colors.greenPrimary, padding: 16, borderRadius: Radii.card, marginBottom: 16 },
  mspHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  mspTitle: { fontSize: Typography.size.lg, fontWeight: Typography.weight.bold, color: Colors.white },
  mspGrid: { flexDirection: 'row', gap: 8 },
  mspItem: { flex: 1, backgroundColor: 'rgba(255,255,255,0.15)', padding: 10, borderRadius: 8, alignItems: 'center' },
  mspCrop: { fontSize: Typography.size.sm, color: 'rgba(255,255,255,0.7)' },
  mspPrice: { fontSize: Typography.size.md, fontWeight: Typography.weight.bold, color: Colors.white, marginTop: 2 },
  mspSource: { fontSize: Typography.size.xs, color: 'rgba(255,255,255,0.5)', marginTop: 8 },
  // Blocked
  blockedBanner: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.redBg, padding: 14, borderRadius: Radii.card, marginBottom: 16, borderWidth: 1, borderColor: '#FFCDD2' },
  blockedTitle: { fontSize: Typography.size.md, fontWeight: Typography.weight.bold, color: Colors.red },
  blockedDetail: { fontSize: Typography.size.sm, color: Colors.red, marginTop: 2 },
  // Stats
  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  statCard: { flex: 1, backgroundColor: Colors.white, padding: 16, borderRadius: Radii.card, ...Shadows.card },
  statValue: { fontSize: Typography.size.xxl, fontWeight: Typography.weight.bold, color: Colors.textPrimary },
  statLabel: { fontSize: Typography.size.sm, color: Colors.textSecondary, marginTop: 4 },
  // Actions
  actionsGrid: { flexDirection: 'row', gap: 12, marginBottom: 20 },
  actionCard: { flex: 1, backgroundColor: Colors.white, padding: 16, borderRadius: Radii.card, alignItems: 'center', ...Shadows.card },
  actionIcon: { width: 48, height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
  actionTitle: { fontSize: Typography.size.md, fontWeight: Typography.weight.semibold, color: Colors.textPrimary },
  // Transactions
  sectionTitle: { fontSize: Typography.size.xl, fontWeight: Typography.weight.bold, color: Colors.textPrimary, marginBottom: 12 },
  txCard: { backgroundColor: Colors.white, borderRadius: Radii.card, padding: 4, ...Shadows.card },
  emptyText: { padding: 20, textAlign: 'center', color: Colors.textSecondary },
  txRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 14, borderBottomWidth: 1, borderBottomColor: Colors.border },
  txLeft: { flex: 1 },
  txCrop: { fontSize: Typography.size.md, fontWeight: Typography.weight.bold, color: Colors.greenPrimary },
  txFarmer: { fontSize: Typography.size.sm, color: Colors.textSecondary, marginTop: 2 },
  txRight: { alignItems: 'flex-end' },
  txAmount: { fontSize: Typography.size.lg, fontWeight: Typography.weight.bold, color: Colors.textPrimary },
  txStatus: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: Radii.badge, marginTop: 4 },
  txStatusText: { fontSize: Typography.size.xs, fontWeight: Typography.weight.bold },
  viewAllBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 12, gap: 4 },
  viewAllText: { color: Colors.blue, fontWeight: Typography.weight.bold },
});
