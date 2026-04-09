import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import QRCode from 'react-native-qrcode-svg';
import { Colors, Typography, Radii, Shadows } from '../../theme';
import { MockDataService } from '../../services/mockDataService';
import { useAppSelector } from '../../store/hooks';

export default function MyHarvestsScreen({ navigation }: any) {
  const { t } = useTranslation();
  const user = useAppSelector((state) => state.auth.user);
  
  const harvests = MockDataService.getBatchesByFarmer(user?.entity_id || 'FARM-KA-TMK-10023').reverse();
  const [selectedQR, setSelectedQR] = useState<string | null>(null);

  const renderHarvest = ({ item }: any) => {
    const statusColor = item.status === 'DECLARED' ? Colors.amber :
      item.status === 'VERIFIED' ? Colors.greenPrimary : Colors.blue;
    const statusBg = item.status === 'DECLARED' ? Colors.amberBg :
      item.status === 'VERIFIED' ? Colors.greenLight : Colors.blueBg;

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.cropName}>{item.crop}</Text>
          <View style={[styles.statusBadge, { backgroundColor: statusBg }]}>
            <Text style={[styles.statusText, { color: statusColor }]}>{item.status}</Text>
          </View>
        </View>
        
        <View style={styles.cardBody}>
          <View style={styles.infoCol}>
            <Text style={styles.infoLabel}>{t('farmer.declared_qty', 'Declared Qty')}</Text>
            <Text style={styles.infoValue}>{item.declared_qty_kg} kg</Text>
          </View>
          <View style={styles.infoCol}>
            <Text style={styles.infoLabel}>{t('farmer.verified_qty', 'Verified Qty')}</Text>
            <Text style={[styles.infoValue, { color: Colors.greenPrimary }]}>
              {item.verified_qty_kg ? `${item.verified_qty_kg} kg` : '--'}
            </Text>
          </View>
          <View style={styles.infoCol}>
            <Text style={styles.infoLabel}>Token</Text>
            <Text style={[styles.infoValue, { fontSize: 12, fontFamily: 'monospace' }]}>{item.token_id}</Text>
          </View>
        </View>
        
        <View style={styles.cardFooter}>
          <Text style={styles.dateText}>{new Date(item.timestamp).toLocaleDateString()}</Text>
          <TouchableOpacity 
            style={styles.qrBtn}
            onPress={() => setSelectedQR(item.token_id)}
          >
            <Ionicons name="qr-code" size={16} color={Colors.white} />
            <Text style={styles.qrBtnText}>Show QR</Text>
          </TouchableOpacity>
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
        <Text style={styles.headerTitle}>{t('farmer.harvest_title')}</Text>
        <View style={{ width: 24 }} />
      </View>
      
      <FlatList
        data={harvests}
        keyExtractor={(item) => item.token_id}
        renderItem={renderHarvest}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="leaf-outline" size={48} color={Colors.textSecondary} />
            <Text style={styles.emptyText}>No harvests declared yet</Text>
          </View>
        }
      />

      {/* QR Modal Overlay */}
      {selectedQR && (
        <View style={styles.qrModal}>
          <View style={styles.qrBox}>
            <Text style={styles.qrModalTitle}>Show to operator</Text>
            <View style={styles.qrContainer}>
              <QRCode
                value={selectedQR}
                size={200}
                color={Colors.textPrimary}
                backgroundColor={Colors.white}
              />
            </View>
            <Text style={styles.qrTokenText}>{selectedQR}</Text>
            <TouchableOpacity 
              style={styles.closeBtn}
              onPress={() => setSelectedQR(null)}
            >
              <Text style={styles.closeBtnText}>Done</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bgLight },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, backgroundColor: Colors.white, ...Shadows.card },
  backBtn: { padding: 4 },
  headerTitle: { fontSize: Typography.size.xl, fontWeight: Typography.weight.bold, color: Colors.textPrimary },
  list: { padding: 16 },
  card: { backgroundColor: Colors.white, borderRadius: Radii.card, padding: 16, marginBottom: 12, ...Shadows.card },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  cropName: { fontSize: Typography.size.lg, fontWeight: Typography.weight.bold, color: Colors.textPrimary },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: Radii.badge },
  statusText: { fontSize: Typography.size.xs, fontWeight: Typography.weight.bold },
  cardBody: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
  infoCol: { flex: 1 },
  infoLabel: { fontSize: Typography.size.xs, color: Colors.textSecondary, marginBottom: 4 },
  infoValue: { fontSize: Typography.size.md, fontWeight: Typography.weight.semibold, color: Colors.textPrimary },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 12, borderTopWidth: 1, borderTopColor: Colors.border },
  dateText: { fontSize: Typography.size.sm, color: Colors.textSecondary },
  qrBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.greenPrimary, paddingVertical: 8, paddingHorizontal: 12, borderRadius: Radii.button, gap: 6 },
  qrBtnText: { color: Colors.white, fontSize: Typography.size.sm, fontWeight: Typography.weight.bold },
  emptyContainer: { alignItems: 'center', justifyContent: 'center', paddingVertical: 60 },
  emptyText: { marginTop: 16, fontSize: Typography.size.lg, color: Colors.textSecondary },
  qrModal: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', alignItems: 'center', zIndex: 100 },
  qrBox: { backgroundColor: Colors.white, padding: 32, borderRadius: Radii.card, alignItems: 'center', width: '80%', ...Shadows.card },
  qrModalTitle: { fontSize: Typography.size.lg, fontWeight: Typography.weight.bold, color: Colors.textPrimary, marginBottom: 24 },
  qrContainer: { padding: 16, backgroundColor: Colors.white, borderWidth: 1, borderColor: Colors.border, borderRadius: Radii.input, marginBottom: 16 },
  qrTokenText: { fontSize: Typography.size.md, fontFamily: 'monospace', color: Colors.textSecondary, marginBottom: 24 },
  closeBtn: { backgroundColor: Colors.greenPrimary, paddingVertical: 14, paddingHorizontal: 48, borderRadius: Radii.button },
  closeBtnText: { color: Colors.white, fontSize: Typography.size.lg, fontWeight: Typography.weight.bold },
});
