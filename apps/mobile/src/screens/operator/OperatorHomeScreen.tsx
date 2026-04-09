import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { logout } from '../../store/authSlice';
import { Colors, Typography, Radii, Shadows } from '../../theme';
import { MockDataService } from '../../services/mockDataService';
import OfflineIndicator from '../../components/common/OfflineIndicator';

export default function OperatorHomeScreen({ navigation }: any) {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const stats = MockDataService.getOperatorStats(user?.entity_id || 'OPER-APMC-TMK-001');
  const recentBatches = MockDataService.getBatchesByMandi('MANDI-TMK-1').slice(-6).reverse();

  return (
    <SafeAreaView style={styles.container}>
      <OfflineIndicator />
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.mandiName}>{user?.mandi_name || 'APMC Tumkur Main'}</Text>
            <Text style={styles.greeting}>Welcome, {user?.name || 'Operator'}</Text>
          </View>
          <View style={styles.headerRight}>
            <View style={styles.gpsBadge}>
              <View style={styles.gpsDot} />
              <Text style={styles.gpsText}>Tumkur</Text>
            </View>
            <TouchableOpacity onPress={() => dispatch(logout())}>
              <Ionicons name="notifications-outline" size={24} color={Colors.greenPrimary} />
              {stats.pendingCount > 0 && (
                <View style={styles.notifBadge}>
                  <Text style={styles.notifText}>{stats.pendingCount}</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>
        </View>

        {/* Pending Alert */}
        {stats.pendingCount > 0 && (
          <View style={styles.alertBanner}>
            <Ionicons name="time" size={20} color="#E65100" />
            <Text style={styles.alertText}>
              {stats.pendingCount} batch(es) pending weight verification
            </Text>
          </View>
        )}

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{stats.batchesToday}</Text>
            <Text style={styles.statLabel}>Batches Today</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{stats.weighedToday}</Text>
            <Text style={styles.statLabel}>Weighed Today</Text>
          </View>
          <View style={[styles.statCard, stats.mismatches > 0 && { borderLeftColor: Colors.amber, borderLeftWidth: 3 }]}>
            <Text style={[styles.statValue, stats.mismatches > 0 && { color: '#E65100' }]}>{stats.mismatches}</Text>
            <Text style={styles.statLabel}>Mismatches</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{stats.qrPrinted}</Text>
            <Text style={styles.statLabel}>QR Printed</Text>
          </View>
        </View>

        {/* Quick Actions */}
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionsGrid}>
          <TouchableOpacity style={styles.actionCard} onPress={() => navigation.navigate('Scan')}>
            <View style={[styles.actionIcon, { backgroundColor: Colors.greenLight }]}>
              <Ionicons name="cube" size={24} color={Colors.greenPrimary} />
            </View>
            <Text style={styles.actionTitle}>New Batch</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionCard} onPress={() => navigation.navigate('Weigh')}>
            <View style={[styles.actionIcon, { backgroundColor: Colors.blueBg }]}>
              <Ionicons name="scale" size={24} color={Colors.blue} />
            </View>
            <Text style={styles.actionTitle}>Weigh Crop</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionCard} onPress={() => navigation.navigate('Scan')}>
            <View style={[styles.actionIcon, { backgroundColor: Colors.amberBg }]}>
              <Ionicons name="qr-code" size={24} color="#E65100" />
            </View>
            <Text style={styles.actionTitle}>Scan QR</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionCard}>
            <View style={[styles.actionIcon, { backgroundColor: Colors.purpleBg }]}>
              <Ionicons name="print" size={24} color="#7B1FA2" />
            </View>
            <Text style={styles.actionTitle}>Print QR</Text>
          </TouchableOpacity>
        </View>

        {/* Recent Batches */}
        <Text style={styles.sectionTitle}>Recent Batches</Text>
        <View style={styles.batchesCard}>
          {recentBatches.map((batch) => {
            const statusColor = batch.status === 'DECLARED' ? Colors.amber :
              batch.status === 'VERIFIED' ? Colors.greenPrimary :
              batch.status === 'SOLD' ? Colors.blue : Colors.greenMuted;
            const statusBg = batch.status === 'DECLARED' ? Colors.amberBg :
              batch.status === 'VERIFIED' ? Colors.greenLight :
              batch.status === 'SOLD' ? Colors.blueBg : '#F3F4F6';

            return (
              <View key={batch.token_id} style={styles.batchRow}>
                <View style={styles.batchLeft}>
                  <Text style={styles.batchToken}>{batch.token_id}</Text>
                  <Text style={styles.batchInfo}>
                    {batch.farmer_name} · {batch.declared_qty_kg}kg
                  </Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: statusBg }]}>
                  <Text style={[styles.statusText, { color: statusColor }]}>{batch.status}</Text>
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bgLight },
  scroll: { padding: 16, paddingBottom: 80 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 },
  mandiName: { fontSize: Typography.size.sm, color: Colors.greenMuted, fontWeight: Typography.weight.semibold, textTransform: 'uppercase', letterSpacing: 1 },
  greeting: { fontSize: Typography.size.xxl, fontWeight: Typography.weight.bold, color: Colors.greenPrimary, marginTop: 2 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  gpsBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.greenLight, paddingHorizontal: 10, paddingVertical: 4, borderRadius: Radii.badge, gap: 6 },
  gpsDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.greenPrimary },
  gpsText: { fontSize: Typography.size.xs, color: Colors.greenPrimary, fontWeight: Typography.weight.bold },
  notifBadge: { position: 'absolute', top: -6, right: -6, backgroundColor: Colors.red, width: 18, height: 18, borderRadius: 9, justifyContent: 'center', alignItems: 'center' },
  notifText: { color: Colors.white, fontSize: 10, fontWeight: Typography.weight.bold },
  alertBanner: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.amberBg, padding: 14, borderRadius: Radii.card, gap: 10, marginBottom: 16, borderWidth: 1, borderColor: '#FFE0B2' },
  alertText: { fontSize: Typography.size.md, color: '#E65100', fontWeight: Typography.weight.semibold, flex: 1 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 20 },
  statCard: { width: '47%', backgroundColor: Colors.white, padding: 16, borderRadius: Radii.card, ...Shadows.card },
  statValue: { fontSize: Typography.size.xxl, fontWeight: Typography.weight.bold, color: Colors.textPrimary },
  statLabel: { fontSize: Typography.size.sm, color: Colors.textSecondary, marginTop: 4 },
  sectionTitle: { fontSize: Typography.size.xl, fontWeight: Typography.weight.bold, color: Colors.textPrimary, marginBottom: 12 },
  actionsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 20 },
  actionCard: { width: '47%', backgroundColor: Colors.white, padding: 16, borderRadius: Radii.card, alignItems: 'center', ...Shadows.card },
  actionIcon: { width: 48, height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
  actionTitle: { fontSize: Typography.size.md, fontWeight: Typography.weight.semibold, color: Colors.textPrimary },
  batchesCard: { backgroundColor: Colors.white, borderRadius: Radii.card, padding: 4, ...Shadows.card },
  batchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 14, borderBottomWidth: 1, borderBottomColor: Colors.border },
  batchLeft: { flex: 1 },
  batchToken: { fontSize: Typography.size.md, fontWeight: Typography.weight.bold, color: Colors.textPrimary, fontFamily: 'monospace' },
  batchInfo: { fontSize: Typography.size.sm, color: Colors.textSecondary, marginTop: 2 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: Radii.badge },
  statusText: { fontSize: Typography.size.xs, fontWeight: Typography.weight.bold },
});
