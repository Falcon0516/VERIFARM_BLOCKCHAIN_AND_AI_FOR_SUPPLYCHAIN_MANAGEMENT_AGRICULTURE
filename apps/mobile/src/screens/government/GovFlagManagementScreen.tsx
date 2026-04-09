import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, Radii, Shadows } from '../../theme';
import { MockDataService } from '../../services/mockDataService';

export default function GovFlagManagementScreen({ navigation }: any) {
  const [flags, setFlags] = useState(MockDataService.getFlags());
  const activeFlags = flags.filter(f => f.status === 'OPEN');
  const resolvedFlags = flags.filter(f => f.status === 'RESOLVED');

  const [tab, setTab] = useState<'OPEN' | 'RESOLVED'>('OPEN');

  const handleResolve = (flagId: string) => {
    Alert.alert(
      'Resolve Flag',
      'Are you sure you want to resolve this anomaly flag?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Resolve', 
          style: 'destructive',
          onPress: () => {
            MockDataService.resolveFlag(flagId);
            setFlags(MockDataService.getFlags()); // Refresh local state
          }
        }
      ]
    );
  };

  const renderFlag = ({ item }: any) => {
    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.titleRow}>
            <Ionicons name="warning" size={20} color={Colors.red} />
            <Text style={styles.flagType}>{item.flag_type.replace(/_/g, ' ')}</Text>
          </View>
          <View style={[styles.badge, { backgroundColor: item.severity === 'HIGH' ? Colors.redBg : Colors.amberBg }]}>
            <Text style={[styles.badgeText, { color: item.severity === 'HIGH' ? Colors.red : '#E65100' }]}>
              {item.severity}
            </Text>
          </View>
        </View>
        
        <Text style={styles.desc}>{item.description}</Text>
        
        <View style={styles.detailsRow}>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Entity</Text>
            <Text style={styles.detailValue}>{item.entity_id}</Text>
          </View>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Related Txn</Text>
            <Text style={styles.detailValue}>{item.related_txn_id}</Text>
          </View>
        </View>

        <View style={styles.footer}>
          <Text style={styles.date}>{new Date(item.timestamp).toLocaleString()}</Text>
          {item.status === 'OPEN' && (
            <TouchableOpacity 
              style={styles.resolveBtn}
              onPress={() => handleResolve(item.flag_id)}
            >
              <Text style={styles.resolveBtnText}>Mark Resolved</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Anomaly Flags</Text>
      </View>

      <View style={styles.tabRow}>
        <TouchableOpacity 
          style={[styles.tab, tab === 'OPEN' && styles.tabActive]}
          onPress={() => setTab('OPEN')}
        >
          <Text style={[styles.tabText, tab === 'OPEN' && styles.tabTextActive]}>Open ({activeFlags.length})</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tab, tab === 'RESOLVED' && styles.tabActive]}
          onPress={() => setTab('RESOLVED')}
        >
          <Text style={[styles.tabText, tab === 'RESOLVED' && styles.tabTextActive]}>Resolved ({resolvedFlags.length})</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={tab === 'OPEN' ? activeFlags : resolvedFlags}
        keyExtractor={(item) => item.flag_id}
        renderItem={renderFlag}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="checkmark-done-circle" size={48} color={Colors.greenMuted} />
            <Text style={styles.emptyText}>No {tab.toLowerCase()} flags found</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bgLight },
  header: { padding: 16, backgroundColor: Colors.white, ...Shadows.card },
  headerTitle: { fontSize: Typography.size.xl, fontWeight: Typography.weight.bold, color: '#37474F' },
  tabRow: { flexDirection: 'row', backgroundColor: Colors.white, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: Colors.border },
  tab: { flex: 1, paddingVertical: 14, alignItems: 'center', borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabActive: { borderBottomColor: Colors.red },
  tabText: { fontSize: Typography.size.md, color: Colors.textSecondary, fontWeight: Typography.weight.semibold },
  tabTextActive: { color: Colors.red },
  list: { padding: 16, paddingBottom: 40 },
  card: { backgroundColor: Colors.white, borderRadius: Radii.card, padding: 16, marginBottom: 12, ...Shadows.card },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  flagType: { fontSize: Typography.size.md, fontWeight: Typography.weight.bold, color: Colors.textPrimary },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: Radii.badge },
  badgeText: { fontSize: Typography.size.xs, fontWeight: Typography.weight.bold },
  desc: { fontSize: Typography.size.sm, color: Colors.textSecondary, lineHeight: 20, marginBottom: 16 },
  detailsRow: { flexDirection: 'row', backgroundColor: Colors.bgLight, padding: 12, borderRadius: Radii.input, marginBottom: 16 },
  detailItem: { flex: 1 },
  detailLabel: { fontSize: Typography.size.xs, color: Colors.greenMuted, marginBottom: 4 },
  detailValue: { fontSize: Typography.size.sm, fontFamily: 'monospace', color: Colors.textPrimary, fontWeight: Typography.weight.bold },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: Colors.border, paddingTop: 12 },
  date: { fontSize: Typography.size.xs, color: Colors.textSecondary },
  resolveBtn: { backgroundColor: Colors.greenLight, paddingHorizontal: 16, paddingVertical: 8, borderRadius: Radii.button },
  resolveBtnText: { color: Colors.greenPrimary, fontSize: Typography.size.sm, fontWeight: Typography.weight.bold },
  emptyContainer: { alignItems: 'center', justifyContent: 'center', paddingVertical: 60 },
  emptyText: { marginTop: 16, fontSize: Typography.size.lg, color: Colors.textSecondary },
});
