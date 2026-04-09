import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, Radii, Shadows } from '../../theme';
import { MockDataService } from '../../services/mockDataService';

export default function GovLiveFeedScreen({ navigation }: any) {
  const allBatches = MockDataService.getAllBatches().slice(-10).reverse();
  const stats = MockDataService.getGovStats();

  const renderFeedItem = ({ item }: any) => {
    return (
      <View style={styles.feedCard}>
        <View style={styles.feedHeader}>
          <Text style={styles.token}>{item.token_id}</Text>
          <Text style={styles.time}>{new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>
        </View>
        <Text style={styles.eventText}>
          <Text style={{ fontWeight: 'bold', color: Colors.textPrimary }}>Farmer {item.farmer_name}</Text> declared {item.declared_qty_kg}kg of {item.crop}.
        </Text>
        <View style={styles.statusRow}>
          <View style={[styles.badge, { backgroundColor: item.status === 'DECLARED' ? Colors.amberBg : Colors.greenLight }]}>
            <Text style={[styles.badgeText, { color: item.status === 'DECLARED' ? '#E65100' : Colors.greenPrimary }]}>
              {item.status}
            </Text>
          </View>
          <Text style={styles.hashText}>{MockDataService.shortHash(item.tx_hash)}</Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Agri-Blockchain Live Feed</Text>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{stats.totalVolumeKg}</Text>
          <Text style={styles.statLabel}>Total Vol (KG)</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>₹{stats.totalValueRes.toLocaleString()}</Text>
          <Text style={styles.statLabel}>Trading Value</Text>
        </View>
        <TouchableOpacity 
          style={[styles.statCard, { borderLeftColor: Colors.red, borderLeftWidth: 3 }]}
          onPress={() => navigation.navigate('Flags')}
        >
          <Text style={[styles.statValue, { color: Colors.red }]}>{stats.flagsCount}</Text>
          <Text style={styles.statLabel}>Open Flags</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.feedTitleRow}>
        <Ionicons name="radio" size={20} color={Colors.greenPrimary} />
        <Text style={styles.feedTitle}>Live Protocol Events</Text>
      </View>

      <FlatList
        data={allBatches}
        keyExtractor={(item) => item.token_id}
        renderItem={renderFeedItem}
        contentContainerStyle={styles.list}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bgLight },
  header: { padding: 16, backgroundColor: Colors.white, ...Shadows.card, marginBottom: 16 },
  headerTitle: { fontSize: Typography.size.xl, fontWeight: Typography.weight.bold, color: '#37474F' },
  statsRow: { flexDirection: 'row', gap: 12, paddingHorizontal: 16, marginBottom: 20 },
  statCard: { flex: 1, backgroundColor: Colors.white, padding: 16, borderRadius: Radii.card, ...Shadows.card },
  statValue: { fontSize: Typography.size.lg, fontWeight: Typography.weight.bold, color: '#37474F' },
  statLabel: { fontSize: Typography.size.xs, color: Colors.textSecondary, marginTop: 4 },
  feedTitleRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, marginBottom: 12, gap: 8 },
  feedTitle: { fontSize: Typography.size.md, fontWeight: Typography.weight.bold, color: Colors.textPrimary },
  list: { paddingHorizontal: 16, paddingBottom: 40 },
  feedCard: { backgroundColor: Colors.white, borderRadius: Radii.card, padding: 16, marginBottom: 12, borderLeftWidth: 3, borderLeftColor: Colors.greenPrimary, ...Shadows.card },
  feedHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  token: { fontSize: Typography.size.sm, fontFamily: 'monospace', color: Colors.greenMuted, fontWeight: Typography.weight.bold },
  time: { fontSize: Typography.size.xs, color: Colors.textSecondary },
  eventText: { fontSize: Typography.size.md, color: Colors.textSecondary, lineHeight: 22, marginBottom: 12 },
  statusRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: Radii.badge },
  badgeText: { fontSize: 10, fontWeight: Typography.weight.bold },
  hashText: { fontSize: 10, fontFamily: 'monospace', color: '#B0BEC5' },
});
