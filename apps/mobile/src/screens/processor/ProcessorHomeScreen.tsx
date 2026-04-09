import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { logout } from '../../store/authSlice';
import { Colors, Typography, Radii, Shadows } from '../../theme';
import { MockDataService } from '../../services/mockDataService';

export default function ProcessorHomeScreen({ navigation }: any) {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const stats = MockDataService.getProcessorStats(user?.entity_id || 'PROC-FSSAI-001');
  const records = MockDataService.getProcessingByProcessor(user?.entity_id || 'PROC-FSSAI-001');

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Processor Dashboard</Text>
            <Text style={styles.name}>{user?.name || 'Srinivas Mill Works'}</Text>
          </View>
          <View style={styles.headerRight}>
            <View style={styles.fssaiBadge}>
              <Ionicons name="shield-checkmark" size={12} color="#7B1FA2" />
              <Text style={styles.fssaiText}>FSSAI</Text>
            </View>
            <View style={styles.activeBadge}>
              <View style={styles.activeDot} />
              <Text style={styles.activeText}>Mill Active</Text>
            </View>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{stats.activeBatches}</Text>
            <Text style={styles.statLabel}>Active Batches</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{stats.avgYield}</Text>
            <Text style={styles.statLabel}>Avg Yield</Text>
          </View>
        </View>

        {/* Yield Accuracy */}
        <View style={styles.yieldCard}>
          <Text style={styles.yieldTitle}>Yield Accuracy Monitor</Text>
          <View style={styles.yieldRow}>
            <Text style={styles.yieldLabel}>This Month Avg:</Text>
            <Text style={styles.yieldValue}>{stats.avgYield}</Text>
          </View>
          <View style={styles.yieldRow}>
            <Text style={styles.yieldLabel}>Industry Benchmark:</Text>
            <Text style={styles.yieldValue}>65–72%</Text>
          </View>
          <View style={styles.yieldTrack}>
            <View style={[styles.yieldFill, { width: `${Math.min(parseFloat(stats.avgYield) || 0, 100)}%` }]} />
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.actionsRow}>
          <TouchableOpacity style={styles.primaryAction} onPress={() => navigation.navigate('Intake')}>
            <Ionicons name="qr-code" size={28} color={Colors.white} />
            <View style={styles.actionTextContainer}>
              <Text style={styles.primaryActionTitle}>Intake Raw Material</Text>
              <Text style={styles.primaryActionSub}>Scan batch into facility</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.secondaryAction} onPress={() => navigation.navigate('Process')}>
            <Ionicons name="cog" size={28} color="#7B1FA2" />
            <View style={styles.actionTextContainer}>
              <Text style={[styles.primaryActionTitle, { color: '#7B1FA2' }]}>Record Processing</Text>
              <Text style={[styles.primaryActionSub, { color: Colors.textSecondary }]}>Record output and yield</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Processing Records */}
        <Text style={styles.sectionTitle}>Processing Records</Text>
        <View style={styles.recordsCard}>
          {records.length === 0 ? (
            <Text style={styles.emptyText}>No processing records</Text>
          ) : (
            records.map((rec) => (
              <View key={rec.batch_id} style={styles.recordRow}>
                <View style={styles.recordLeft}>
                  <Text style={styles.recordToken}>{rec.source_token_id}</Text>
                  <Text style={styles.recordInfo}>
                    {rec.process_type} · {rec.input_qty_kg}kg → {rec.output_qty_kg || '?'}kg
                  </Text>
                  {rec.output_product && <Text style={styles.recordProduct}>→ {rec.output_product}</Text>}
                </View>
                <View style={[
                  styles.recordStatus,
                  { backgroundColor: rec.status === 'COMPLETE' ? Colors.greenLight : Colors.amberBg },
                ]}>
                  <Text style={[
                    styles.recordStatusText,
                    { color: rec.status === 'COMPLETE' ? Colors.greenPrimary : '#E65100' },
                  ]}>
                    {rec.status === 'COMPLETE' ? `${rec.yield_pct}% yield` : 'Processing'}
                  </Text>
                </View>
              </View>
            ))
          )}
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
  name: { fontSize: Typography.size.xxl, fontWeight: Typography.weight.bold, color: '#7B1FA2' },
  headerRight: { alignItems: 'flex-end', gap: 6 },
  fssaiBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.purpleBg, paddingHorizontal: 10, paddingVertical: 4, borderRadius: Radii.badge, gap: 4 },
  fssaiText: { fontSize: Typography.size.xs, color: '#7B1FA2', fontWeight: Typography.weight.bold },
  activeBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.greenLight, paddingHorizontal: 10, paddingVertical: 4, borderRadius: Radii.badge, gap: 4 },
  activeDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.greenPrimary },
  activeText: { fontSize: Typography.size.xs, color: Colors.greenPrimary, fontWeight: Typography.weight.bold },
  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  statCard: { flex: 1, backgroundColor: Colors.white, padding: 16, borderRadius: Radii.card, ...Shadows.card },
  statValue: { fontSize: Typography.size.xxl, fontWeight: Typography.weight.bold, color: Colors.textPrimary },
  statLabel: { fontSize: Typography.size.sm, color: Colors.textSecondary, marginTop: 4 },
  yieldCard: { backgroundColor: Colors.white, padding: 16, borderRadius: Radii.card, marginBottom: 16, ...Shadows.card },
  yieldTitle: { fontSize: Typography.size.lg, fontWeight: Typography.weight.bold, color: Colors.textPrimary, marginBottom: 12 },
  yieldRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  yieldLabel: { fontSize: Typography.size.md, color: Colors.textSecondary },
  yieldValue: { fontSize: Typography.size.md, fontWeight: Typography.weight.bold, color: '#7B1FA2' },
  yieldTrack: { height: 8, backgroundColor: Colors.purpleBg, borderRadius: 4, marginTop: 8 },
  yieldFill: { height: '100%', backgroundColor: '#7B1FA2', borderRadius: 4 },
  actionsRow: { gap: 12, marginBottom: 20 },
  primaryAction: { flexDirection: 'row', backgroundColor: '#7B1FA2', padding: 20, borderRadius: Radii.card, alignItems: 'center' },
  secondaryAction: { flexDirection: 'row', backgroundColor: Colors.purpleBg, padding: 20, borderRadius: Radii.card, alignItems: 'center', borderWidth: 1, borderColor: '#CE93D8' },
  actionTextContainer: { marginLeft: 14 },
  primaryActionTitle: { color: Colors.white, fontSize: Typography.size.xl, fontWeight: Typography.weight.bold },
  primaryActionSub: { color: 'rgba(255,255,255,0.7)', fontSize: Typography.size.sm, marginTop: 2 },
  sectionTitle: { fontSize: Typography.size.xl, fontWeight: Typography.weight.bold, color: Colors.textPrimary, marginBottom: 12 },
  recordsCard: { backgroundColor: Colors.white, borderRadius: Radii.card, padding: 4, ...Shadows.card },
  emptyText: { padding: 20, textAlign: 'center', color: Colors.textSecondary },
  recordRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 14, borderBottomWidth: 1, borderBottomColor: Colors.border },
  recordLeft: { flex: 1 },
  recordToken: { fontSize: Typography.size.md, fontWeight: Typography.weight.bold, fontFamily: 'monospace', color: Colors.textPrimary },
  recordInfo: { fontSize: Typography.size.sm, color: Colors.textSecondary, marginTop: 2 },
  recordProduct: { fontSize: Typography.size.sm, color: '#7B1FA2', fontWeight: Typography.weight.semibold, marginTop: 2 },
  recordStatus: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: Radii.badge },
  recordStatusText: { fontSize: Typography.size.xs, fontWeight: Typography.weight.bold },
});
