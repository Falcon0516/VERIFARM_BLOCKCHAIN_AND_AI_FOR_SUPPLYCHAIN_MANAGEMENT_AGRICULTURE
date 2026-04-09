import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { logout } from '../../store/authSlice';
import { Colors, Typography, Radii, Shadows } from '../../theme';
import { MockDataService } from '../../services/mockDataService';

export default function RetailerHomeScreen({ navigation }: any) {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const stats = MockDataService.getRetailerStats(user?.entity_id || 'RET-GST-001');
  const stocks = MockDataService.getStockByRetailer(user?.entity_id || 'RET-GST-001');

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Retailer Dashboard</Text>
            <Text style={styles.name}>{user?.name || 'FreshMart Organics'}</Text>
          </View>
          <View style={styles.headerRight}>
            <View style={styles.gstBadge}>
              <Ionicons name="receipt" size={12} color="#E91E63" />
              <Text style={styles.gstText}>GST Registered</Text>
            </View>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{stats.stockItems}</Text>
            <Text style={styles.statLabel}>Stock Items</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{stats.qrScansToday}</Text>
            <Text style={styles.statLabel}>QR Scans Today</Text>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.actionsGrid}>
          <TouchableOpacity style={styles.actionCard} onPress={() => navigation.navigate('Intake')}>
            <View style={[styles.actionIcon, { backgroundColor: Colors.greenLight }]}>
              <Ionicons name="download" size={24} color={Colors.greenPrimary} />
            </View>
            <Text style={styles.actionTitle}>Receive Stock</Text>
            <Text style={styles.actionSub}>Scan processor batch</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionCard} onPress={() => navigation.navigate('GenerateQR')}>
            <View style={[styles.actionIcon, { backgroundColor: Colors.pinkBg }]}>
              <Ionicons name="qr-code" size={24} color="#E91E63" />
            </View>
            <Text style={styles.actionTitle}>Consumer QR</Text>
            <Text style={styles.actionSub}>Print sticker labels</Text>
          </TouchableOpacity>
        </View>

        {/* Current Stock */}
        <Text style={styles.sectionTitle}>Current Stock</Text>
        <View style={styles.stockCard}>
          {stocks.length === 0 ? (
            <Text style={styles.emptyText}>No stock received yet</Text>
          ) : (
            stocks.map((stock) => {
              const provenance = MockDataService.getFullProvenance(stock.origin_farm_token);
              return (
                <View key={stock.retail_id} style={styles.stockRow}>
                  <View style={styles.stockLeft}>
                    <Text style={styles.stockProduct}>{stock.product_name}</Text>
                    <Text style={styles.stockQty}>{stock.received_qty_kg}kg · ₹{stock.retail_price_per_kg}/kg</Text>
                    <Text style={styles.stockOrigin}>
                      Origin: {provenance?.farmer?.name || 'Unknown'} · {provenance?.farmer?.district}
                    </Text>
                  </View>
                  <View style={styles.stockRight}>
                    {stock.consumer_qr_url ? (
                      <View style={[styles.qrBadge, { backgroundColor: Colors.greenLight }]}>
                        <Ionicons name="qr-code" size={14} color={Colors.greenPrimary} />
                        <Text style={[styles.qrBadgeText, { color: Colors.greenPrimary }]}>QR Ready</Text>
                      </View>
                    ) : (
                      <View style={[styles.qrBadge, { backgroundColor: Colors.amberBg }]}>
                        <Text style={[styles.qrBadgeText, { color: '#E65100' }]}>Needs QR</Text>
                      </View>
                    )}
                  </View>
                </View>
              );
            })
          )}
        </View>

        {/* Provenance */}
        <View style={styles.provenanceCard}>
          <View style={styles.provenanceHeader}>
            <Ionicons name="link" size={18} color={Colors.greenPrimary} />
            <Text style={styles.provenanceTitle}>End-to-End Traceability</Text>
          </View>
          <Text style={styles.provenanceSub}>
            Every product in your store can be traced back to the original farmer via blockchain. 
            Customers scan QR codes to verify the origin.
          </Text>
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
  name: { fontSize: Typography.size.xxl, fontWeight: Typography.weight.bold, color: '#E91E63' },
  headerRight: { alignItems: 'flex-end' },
  gstBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.pinkBg, paddingHorizontal: 10, paddingVertical: 4, borderRadius: Radii.badge, gap: 4 },
  gstText: { fontSize: Typography.size.xs, color: '#E91E63', fontWeight: Typography.weight.bold },
  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  statCard: { flex: 1, backgroundColor: Colors.white, padding: 16, borderRadius: Radii.card, ...Shadows.card },
  statValue: { fontSize: Typography.size.xxl, fontWeight: Typography.weight.bold, color: Colors.textPrimary },
  statLabel: { fontSize: Typography.size.sm, color: Colors.textSecondary, marginTop: 4 },
  actionsGrid: { flexDirection: 'row', gap: 12, marginBottom: 20 },
  actionCard: { flex: 1, backgroundColor: Colors.white, padding: 16, borderRadius: Radii.card, alignItems: 'center', ...Shadows.card },
  actionIcon: { width: 48, height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
  actionTitle: { fontSize: Typography.size.md, fontWeight: Typography.weight.bold, color: Colors.textPrimary },
  actionSub: { fontSize: Typography.size.xs, color: Colors.textSecondary, marginTop: 2 },
  sectionTitle: { fontSize: Typography.size.xl, fontWeight: Typography.weight.bold, color: Colors.textPrimary, marginBottom: 12 },
  stockCard: { backgroundColor: Colors.white, borderRadius: Radii.card, padding: 4, marginBottom: 16, ...Shadows.card },
  emptyText: { padding: 20, textAlign: 'center', color: Colors.textSecondary },
  stockRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 14, borderBottomWidth: 1, borderBottomColor: Colors.border },
  stockLeft: { flex: 1 },
  stockProduct: { fontSize: Typography.size.md, fontWeight: Typography.weight.bold, color: Colors.textPrimary },
  stockQty: { fontSize: Typography.size.sm, color: Colors.textSecondary, marginTop: 2 },
  stockOrigin: { fontSize: Typography.size.xs, color: Colors.greenMuted, marginTop: 4 },
  stockRight: { alignItems: 'flex-end' },
  qrBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 4, borderRadius: Radii.badge, gap: 4 },
  qrBadgeText: { fontSize: Typography.size.xs, fontWeight: Typography.weight.bold },
  provenanceCard: { backgroundColor: Colors.greenLight, padding: 16, borderRadius: Radii.card, borderWidth: 1, borderColor: '#C8E6C9' },
  provenanceHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  provenanceTitle: { fontSize: Typography.size.lg, fontWeight: Typography.weight.bold, color: Colors.greenPrimary },
  provenanceSub: { fontSize: Typography.size.sm, color: Colors.greenMuted, lineHeight: 20 },
});
