import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { logout } from '../../store/authSlice';
import PassportCard from '../../components/farmer/PassportCard';
import { Ionicons } from '@expo/vector-icons';
import OfflineIndicator from '../../components/common/OfflineIndicator';
import { MockDataService } from '../../services/mockDataService';
import { Colors, Typography, Radii, Shadows } from '../../theme';

export default function FarmerHomeScreen({ navigation }: any) {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);

  // Use mock data service for real stats
  const stats = MockDataService.getFarmerStats(user?.entity_id || 'FARM-KA-TMK-10023');
  const recentHarvests = MockDataService.getBatchesByFarmer(user?.entity_id || 'FARM-KA-TMK-10023').slice(-2).reverse();

  return (
    <SafeAreaView style={styles.container}>
      <OfflineIndicator />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Namaskara,</Text>
            <Text style={styles.name}>{user?.name || 'Ramesh Gowda'}</Text>
          </View>
        </View>

        <PassportCard 
          name={user?.name || 'Ramesh Gowda'}
          passportId={user?.entity_id || 'FARM-KA-TMK-10023'}
          trustScore={user?.trust_score || 8.5}
          district={user?.district || 'Tumkur'}
          crops={['Ragi', 'Tomato']}
          onPressQR={() => navigation.navigate('Profile')}
        />

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{stats.totalHarvests}</Text>
            <Text style={styles.statLabel}>Total Harvests</Text>
          </View>
          <View style={[styles.statCard, { borderLeftColor: Colors.blue, borderLeftWidth: 3 }]}>
            <Text style={styles.statValue}>₹{stats.totalEarnings.toLocaleString()}</Text>
            <Text style={styles.statLabel}>Earnings</Text>
          </View>
        </View>

        <View style={styles.actionsContainer}>
          <TouchableOpacity style={styles.actionBlock} onPress={() => navigation.navigate('Harvests')}>
            <View style={[styles.actionIcon, { backgroundColor: Colors.greenLight }]}>
              <Ionicons name="leaf" size={28} color={Colors.greenPrimary} />
            </View>
            <Text style={styles.actionText}>{t('farmer.harvest_title')}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBlock} onPress={() => navigation.navigate('Payments')}>
            <View style={[styles.actionIcon, { backgroundColor: Colors.amberBg }]}>
              <Ionicons name="wallet" size={28} color="#E65100" />
            </View>
            <Text style={styles.actionText}>{t('farmer.payment_title')}</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity 
          style={styles.fullWidthAction} 
          onPress={() => navigation.navigate('PriceCheckScreen')}
        >
          <View style={styles.priceIconContainer}>
            <Ionicons name="trending-up" size={24} color="#FFF" />
          </View>
          <Text style={styles.fullWidthActionText}>Check Today's Prices</Text>
          <Ionicons name="chevron-forward" size={20} color={Colors.white} />
        </TouchableOpacity>

        <View style={styles.activitySection}>
          <Text style={styles.sectionTitle}>Recent Activity</Text>
          {recentHarvests.length === 0 ? (
            <Text style={styles.emptyText}>No recent harvests.</Text>
          ) : (
            recentHarvests.map(item => {
              const statusColor = item.status === 'DECLARED' ? Colors.amber :
                item.status === 'VERIFIED' ? Colors.greenPrimary : Colors.blue;
              const statusBg = item.status === 'DECLARED' ? Colors.amberBg :
                item.status === 'VERIFIED' ? Colors.greenLight : Colors.blueBg;

              return (
                <View key={item.token_id} style={styles.activityItem}>
                  <View style={[styles.activityIcon, { backgroundColor: statusBg }]}>
                    <Ionicons 
                      name={item.status === 'SOLD' ? 'cash' : 'cube'} 
                      size={20} 
                      color={statusColor} 
                    />
                  </View>
                  <View style={styles.activityTexts}>
                    <Text style={styles.activityText}>{item.crop} - {item.declared_qty_kg}kg</Text>
                    <Text style={styles.activityStatus}>
                      Status: <Text style={{ color: statusColor, fontWeight: 'bold' }}>{item.status}</Text>
                    </Text>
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
  scroll: { padding: 16, paddingBottom: 40 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  greeting: { fontSize: Typography.size.md, color: Colors.textSecondary },
  name: { fontSize: Typography.size.xxl, fontWeight: Typography.weight.bold, color: Colors.greenPrimary },
  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  statCard: { flex: 1, backgroundColor: Colors.white, padding: 16, borderRadius: Radii.card, ...Shadows.card },
  statValue: { fontSize: Typography.size.xl, fontWeight: Typography.weight.bold, color: Colors.textPrimary },
  statLabel: { fontSize: Typography.size.sm, color: Colors.textSecondary, marginTop: 4 },
  actionsContainer: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  actionBlock: { flex: 1, backgroundColor: Colors.white, padding: 20, borderRadius: Radii.card, alignItems: 'center', ...Shadows.card },
  actionIcon: { width: 56, height: 56, borderRadius: 28, justifyContent: 'center', alignItems: 'center' },
  actionText: { marginTop: 12, fontWeight: Typography.weight.bold, color: Colors.textPrimary, fontSize: Typography.size.md },
  fullWidthAction: { backgroundColor: Colors.greenPrimary, flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: Radii.card, marginBottom: 24, ...Shadows.card },
  priceIconContainer: { backgroundColor: 'rgba(255,255,255,0.2)', padding: 8, borderRadius: 12, marginRight: 12 },
  fullWidthActionText: { color: Colors.white, fontSize: Typography.size.lg, fontWeight: Typography.weight.bold, flex: 1 },
  activitySection: { backgroundColor: Colors.white, borderRadius: Radii.card, padding: 16, ...Shadows.card },
  sectionTitle: { fontSize: Typography.size.lg, fontWeight: Typography.weight.bold, marginBottom: 16, color: Colors.textPrimary },
  emptyText: { color: Colors.textSecondary, fontStyle: 'italic' },
  activityItem: { flexDirection: 'row', alignItems: 'center', marginBottom: 16, borderBottomWidth: 1, borderBottomColor: Colors.border, paddingBottom: 16 },
  activityIcon: { width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  activityTexts: { flex: 1 },
  activityText: { fontSize: Typography.size.md, color: Colors.textPrimary, fontWeight: Typography.weight.semibold },
  activityStatus: { fontSize: Typography.size.sm, color: Colors.textSecondary, marginTop: 4 },
});
