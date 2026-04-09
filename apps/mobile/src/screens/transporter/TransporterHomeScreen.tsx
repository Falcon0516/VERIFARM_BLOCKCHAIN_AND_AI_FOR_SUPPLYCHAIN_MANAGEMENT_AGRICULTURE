import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { logout } from '../../store/authSlice';
import { Colors, Typography, Radii, Shadows } from '../../theme';
import { MockDataService } from '../../services/mockDataService';

export default function TransporterHomeScreen({ navigation }: any) {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const stats = MockDataService.getTransporterStats(user?.entity_id || 'TRP-KA-00789');
  const activeShipment = MockDataService.getActiveShipment(user?.entity_id || 'TRP-KA-00789');
  const tripHistory = MockDataService.getTransportByTransporter(user?.entity_id || 'TRP-KA-00789');

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Transporter</Text>
            <Text style={styles.name}>{user?.name || 'Krishnappa'}</Text>
          </View>
          <View style={styles.headerRight}>
            <View style={styles.gpsBadge}>
              <View style={styles.gpsDot} />
              <Text style={styles.gpsText}>GPS Live</Text>
            </View>
            <View style={styles.vehicleBadge}>
              <Ionicons name="car" size={14} color={Colors.blue} />
              <Text style={styles.vehicleText}>{user?.vehicle_number || 'KA-19-AB-7890'}</Text>
            </View>
          </View>
        </View>

        {/* Active Shipment */}
        {activeShipment ? (
          <View style={styles.activeCard}>
            <View style={styles.activeHeader}>
              <Ionicons name="navigate" size={20} color={Colors.blue} />
              <Text style={styles.activeTitle}>Active Shipment</Text>
            </View>
            <Text style={styles.activeToken}>{activeShipment.token_id}</Text>
            <View style={styles.routeRow}>
              <Text style={styles.routeFrom}>{activeShipment.from_entity}</Text>
              <Ionicons name="arrow-forward" size={16} color={Colors.blue} />
              <Text style={styles.routeTo}>{activeShipment.to_entity}</Text>
            </View>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: '65%' }]} />
            </View>
            <Text style={styles.progressLabel}>{activeShipment.bags_loaded} bags · In Transit</Text>
            <TouchableOpacity style={styles.updateBtn} onPress={() => navigation.navigate('Deliver')}>
              <Text style={styles.updateBtnText}>Update Delivery</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.noActiveCard}>
            <Ionicons name="checkmark-circle" size={40} color={Colors.greenMuted} />
            <Text style={styles.noActiveText}>No active shipments</Text>
          </View>
        )}

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{stats.tripsThisMonth}</Text>
            <Text style={styles.statLabel}>Trips This Month</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{user?.trust_score || 8.0}</Text>
            <Text style={styles.statLabel}>Trust Score</Text>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.actionsRow}>
          <TouchableOpacity style={styles.primaryAction} onPress={() => navigation.navigate('Pickup')}>
            <Ionicons name="log-in" size={28} color={Colors.white} />
            <View style={styles.actionTextContainer}>
              <Text style={styles.primaryActionTitle}>Load Pickup</Text>
              <Text style={styles.primaryActionSub}>Scan batch & start trip</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.secondaryAction} onPress={() => navigation.navigate('Deliver')}>
            <Ionicons name="log-out" size={28} color={Colors.blue} />
            <View style={styles.actionTextContainer}>
              <Text style={[styles.primaryActionTitle, { color: Colors.blue }]}>Confirm Delivery</Text>
              <Text style={[styles.primaryActionSub, { color: Colors.textSecondary }]}>Scan at destination</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Trip History */}
        <Text style={styles.sectionTitle}>Trip History</Text>
        <View style={styles.historyCard}>
          {tripHistory.map((trip) => (
            <View key={trip.custody_id} style={styles.historyRow}>
              <View style={styles.historyLeft}>
                <Text style={styles.historyToken}>{trip.token_id}</Text>
                <Text style={styles.historyRoute}>
                  {trip.from_entity} → {trip.to_entity}
                </Text>
              </View>
              <View style={[
                styles.historyStatus,
                { backgroundColor: trip.status === 'DELIVERED' ? Colors.greenLight : Colors.blueBg },
              ]}>
                <Text style={[
                  styles.historyStatusText,
                  { color: trip.status === 'DELIVERED' ? Colors.greenPrimary : Colors.blue },
                ]}>
                  {trip.status}
                </Text>
              </View>
            </View>
          ))}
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
  name: { fontSize: Typography.size.xxl, fontWeight: Typography.weight.bold, color: Colors.blue },
  headerRight: { alignItems: 'flex-end', gap: 6 },
  gpsBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.greenLight, paddingHorizontal: 10, paddingVertical: 4, borderRadius: Radii.badge, gap: 6 },
  gpsDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.greenPrimary },
  gpsText: { fontSize: Typography.size.xs, color: Colors.greenPrimary, fontWeight: Typography.weight.bold },
  vehicleBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.blueBg, paddingHorizontal: 10, paddingVertical: 4, borderRadius: Radii.badge, gap: 4 },
  vehicleText: { fontSize: Typography.size.xs, color: Colors.blue, fontWeight: Typography.weight.bold },
  // Active shipment
  activeCard: { backgroundColor: Colors.white, padding: 16, borderRadius: Radii.card, marginBottom: 16, borderWidth: 1, borderColor: Colors.blue, ...Shadows.card },
  activeHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  activeTitle: { fontSize: Typography.size.lg, fontWeight: Typography.weight.bold, color: Colors.blue },
  activeToken: { fontSize: Typography.size.md, fontWeight: Typography.weight.bold, color: Colors.textPrimary, fontFamily: 'monospace', marginBottom: 8 },
  routeRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  routeFrom: { fontSize: Typography.size.sm, color: Colors.textSecondary, flex: 1 },
  routeTo: { fontSize: Typography.size.sm, color: Colors.textSecondary, flex: 1, textAlign: 'right' },
  progressTrack: { height: 6, backgroundColor: '#E3F2FD', borderRadius: 3, marginBottom: 8 },
  progressFill: { height: '100%', backgroundColor: Colors.blue, borderRadius: 3 },
  progressLabel: { fontSize: Typography.size.sm, color: Colors.textSecondary, marginBottom: 8 },
  updateBtn: { backgroundColor: Colors.blue, padding: 12, borderRadius: Radii.button, alignItems: 'center' },
  updateBtnText: { color: Colors.white, fontWeight: Typography.weight.bold },
  noActiveCard: { backgroundColor: Colors.white, padding: 32, borderRadius: Radii.card, alignItems: 'center', marginBottom: 16, ...Shadows.card },
  noActiveText: { fontSize: Typography.size.lg, color: Colors.textSecondary, marginTop: 8 },
  // Stats
  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  statCard: { flex: 1, backgroundColor: Colors.white, padding: 16, borderRadius: Radii.card, ...Shadows.card },
  statValue: { fontSize: Typography.size.xxl, fontWeight: Typography.weight.bold, color: Colors.textPrimary },
  statLabel: { fontSize: Typography.size.sm, color: Colors.textSecondary, marginTop: 4 },
  // Actions
  actionsRow: { gap: 12, marginBottom: 20 },
  primaryAction: { flexDirection: 'row', backgroundColor: Colors.blue, padding: 20, borderRadius: Radii.card, alignItems: 'center' },
  secondaryAction: { flexDirection: 'row', backgroundColor: Colors.blueBg, padding: 20, borderRadius: Radii.card, alignItems: 'center', borderWidth: 1, borderColor: '#90CAF9' },
  actionTextContainer: { marginLeft: 14 },
  primaryActionTitle: { color: Colors.white, fontSize: Typography.size.xl, fontWeight: Typography.weight.bold },
  primaryActionSub: { color: 'rgba(255,255,255,0.7)', fontSize: Typography.size.sm, marginTop: 2 },
  // History
  sectionTitle: { fontSize: Typography.size.xl, fontWeight: Typography.weight.bold, color: Colors.textPrimary, marginBottom: 12 },
  historyCard: { backgroundColor: Colors.white, borderRadius: Radii.card, padding: 4, ...Shadows.card },
  historyRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 14, borderBottomWidth: 1, borderBottomColor: Colors.border },
  historyLeft: { flex: 1 },
  historyToken: { fontSize: Typography.size.md, fontWeight: Typography.weight.bold, fontFamily: 'monospace', color: Colors.textPrimary },
  historyRoute: { fontSize: Typography.size.sm, color: Colors.textSecondary, marginTop: 2 },
  historyStatus: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: Radii.badge },
  historyStatusText: { fontSize: Typography.size.xs, fontWeight: Typography.weight.bold },
});
