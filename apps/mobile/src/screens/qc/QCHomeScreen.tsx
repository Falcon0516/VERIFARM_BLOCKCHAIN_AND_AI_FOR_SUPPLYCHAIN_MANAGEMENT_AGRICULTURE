import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { logout } from '../../store/authSlice';
import { Colors, Typography, Radii, Shadows } from '../../theme';
import { MockDataService } from '../../services/mockDataService';

export default function QCHomeScreen({ navigation }: any) {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const stats = MockDataService.getQCStats(user?.entity_id || 'QI-FSSAI-001');
  const pendingInspections = MockDataService.getPendingInspections();
  const certifications = MockDataService.getCertificationsByInspector(user?.entity_id || 'QI-FSSAI-001');

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Quality Inspector</Text>
            <Text style={styles.name}>{user?.name || 'Dr. Anitha Sharma'}</Text>
          </View>
          <View style={styles.headerRight}>
            <View style={styles.badge}>
              <Ionicons name="shield-checkmark" size={14} color="#C62828" />
              <Text style={styles.badgeText}>FSSAI Certified</Text>
            </View>
            <TouchableOpacity onPress={() => dispatch(logout())} style={styles.logoutBtn}>
              <Ionicons name="log-out-outline" size={22} color={Colors.red} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={[styles.statCard, { borderLeftColor: Colors.amber }]}>
            <Text style={styles.statValue}>{stats.awaitingInspection}</Text>
            <Text style={styles.statLabel}>Awaiting Inspection</Text>
          </View>
          <View style={[styles.statCard, { borderLeftColor: Colors.greenPrimary }]}>
            <Text style={styles.statValue}>{stats.certifiedThisMonth}</Text>
            <Text style={styles.statLabel}>Certified This Month</Text>
          </View>
        </View>

        {/* Urgent Alert */}
        {stats.awaitingInspection > 0 && (
          <View style={styles.alertBanner}>
            <Ionicons name="warning" size={20} color="#E65100" />
            <Text style={styles.alertText}>
              {stats.awaitingInspection} batch(es) pending inspection
            </Text>
          </View>
        )}

        {/* Quick Actions */}
        <View style={styles.actionsGrid}>
          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('Pending')}
          >
            <View style={[styles.actionIcon, { backgroundColor: Colors.amberBg }]}>
              <Ionicons name="clipboard" size={24} color="#E65100" />
            </View>
            <Text style={styles.actionTitle}>Inspect Batch</Text>
            <Text style={styles.actionSubtitle}>Grade & certify</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('Certified')}
          >
            <View style={[styles.actionIcon, { backgroundColor: Colors.greenLight }]}>
              <Ionicons name="checkmark-done" size={24} color={Colors.greenPrimary} />
            </View>
            <Text style={styles.actionTitle}>Certified</Text>
            <Text style={styles.actionSubtitle}>View history</Text>
          </TouchableOpacity>
        </View>

        {/* Recent Certifications */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Certifications</Text>
          {certifications.length === 0 ? (
            <Text style={styles.emptyText}>No certifications yet</Text>
          ) : (
            certifications.map((cert) => {
              const batch = MockDataService.getBatchByToken(cert.token_id);
              return (
                <View key={cert.cert_id} style={styles.certRow}>
                  <View style={styles.certLeft}>
                    <Text style={styles.certToken}>{cert.token_id}</Text>
                    <Text style={styles.certCrop}>{batch?.crop} · {batch?.farmer_name}</Text>
                  </View>
                  <View style={styles.certRight}>
                    <View style={[
                      styles.gradeBadge,
                      cert.grade === 'A' && { backgroundColor: Colors.greenLight },
                      cert.grade === 'B' && { backgroundColor: Colors.amberBg },
                      cert.grade === 'C' && { backgroundColor: '#F3F4F6' },
                      cert.grade === 'Reject' && { backgroundColor: Colors.redBg },
                    ]}>
                      <Text style={[
                        styles.gradeText,
                        cert.grade === 'A' && { color: Colors.greenPrimary },
                        cert.grade === 'B' && { color: '#E65100' },
                        cert.grade === 'C' && { color: '#4B5563' },
                        cert.grade === 'Reject' && { color: Colors.red },
                      ]}>
                        Grade {cert.grade}
                      </Text>
                    </View>
                    <Text style={styles.certMoisture}>{cert.moisture_pct}% moisture</Text>
                  </View>
                </View>
              );
            })
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bgLight },
  scroll: { padding: 16, paddingBottom: 80 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 },
  greeting: { fontSize: Typography.size.md, color: Colors.textSecondary },
  name: { fontSize: Typography.size.xxl, fontWeight: Typography.weight.bold, color: Colors.red },
  headerRight: { alignItems: 'flex-end', gap: 8 },
  badge: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.redBg, paddingHorizontal: 10, paddingVertical: 4, borderRadius: Radii.badge, gap: 4 },
  badgeText: { fontSize: Typography.size.xs, color: Colors.red, fontWeight: Typography.weight.bold },
  logoutBtn: { padding: 4 },
  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  statCard: { flex: 1, backgroundColor: Colors.white, padding: 16, borderRadius: Radii.card, borderLeftWidth: 4, ...Shadows.card },
  statValue: { fontSize: Typography.size.xxl, fontWeight: Typography.weight.bold, color: Colors.textPrimary },
  statLabel: { fontSize: Typography.size.sm, color: Colors.textSecondary, marginTop: 4 },
  alertBanner: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.amberBg, padding: 14, borderRadius: Radii.card, gap: 10, marginBottom: 16, borderWidth: 1, borderColor: '#FFE0B2' },
  alertText: { fontSize: Typography.size.md, color: '#E65100', fontWeight: Typography.weight.semibold, flex: 1 },
  actionsGrid: { flexDirection: 'row', gap: 12, marginBottom: 20 },
  actionCard: { flex: 1, backgroundColor: Colors.white, padding: 16, borderRadius: Radii.card, alignItems: 'center', ...Shadows.card },
  actionIcon: { width: 48, height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
  actionTitle: { fontSize: Typography.size.md, fontWeight: Typography.weight.bold, color: Colors.textPrimary },
  actionSubtitle: { fontSize: Typography.size.xs, color: Colors.textSecondary, marginTop: 2 },
  section: { backgroundColor: Colors.white, padding: 16, borderRadius: Radii.card, ...Shadows.card },
  sectionTitle: { fontSize: Typography.size.xl, fontWeight: Typography.weight.bold, color: Colors.textPrimary, marginBottom: 16 },
  emptyText: { fontSize: Typography.size.md, color: Colors.textSecondary, textAlign: 'center', paddingVertical: 20 },
  certRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: Colors.border },
  certLeft: { flex: 1 },
  certToken: { fontSize: Typography.size.md, fontWeight: Typography.weight.bold, color: Colors.textPrimary, fontFamily: 'monospace' },
  certCrop: { fontSize: Typography.size.sm, color: Colors.textSecondary, marginTop: 2 },
  certRight: { alignItems: 'flex-end' },
  gradeBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: Radii.badge },
  gradeText: { fontSize: Typography.size.sm, fontWeight: Typography.weight.bold },
  certMoisture: { fontSize: Typography.size.xs, color: Colors.textSecondary, marginTop: 4 },
});
