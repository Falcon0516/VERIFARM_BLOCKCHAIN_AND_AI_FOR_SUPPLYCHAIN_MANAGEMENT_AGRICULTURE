import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import QRCode from 'react-native-qrcode-svg';
import { Colors, Typography, Radii, Shadows } from '../../theme';
import { MockDataService } from '../../services/mockDataService';
import { useAppSelector } from '../../store/hooks';

export default function GenerateConsumerQRScreen({ navigation }: any) {
  const user = useAppSelector((state) => state.auth.user);
  const stocks = MockDataService.getStockByRetailer(user?.entity_id || 'RET-GST-001')
    .filter(s => !s.consumer_qr_url); // Only show stocks that don't have QR yet

  const [selectedStock, setSelectedStock] = useState<string | null>(null);
  const [generatedQR, setGeneratedQR] = useState<string | null>(null);

  const stock = selectedStock ? stocks.find(s => s.retail_id === selectedStock) : null;

  const handleGenerate = () => {
    if (!selectedStock) return;
    const url = MockDataService.generateConsumerQR(selectedStock);
    setGeneratedQR(url);
  };

  if (generatedQR && stock) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => { setGeneratedQR(null); setSelectedStock(null); }}>
            <Ionicons name="arrow-back" size={24} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>QR Generated</Text>
          <View style={{ width: 24 }} />
        </View>

        <ScrollView contentContainerStyle={styles.scroll}>
          <View style={styles.resultCard}>
            <View style={styles.qrContainer}>
              <QRCode
                value={generatedQR}
                size={200}
                color={Colors.textPrimary}
                backgroundColor={Colors.white}
              />
            </View>
            <Text style={styles.qrProduct}>{stock.product_name}</Text>
            <Text style={styles.qrSub}>Batch: {stock.processed_token_id}</Text>
            
            <View style={styles.linkBox}>
              <Ionicons name="link" size={16} color={Colors.greenPrimary} />
              <Text style={styles.url}>{generatedQR}</Text>
            </View>

            <View style={styles.actionsBox}>
              <TouchableOpacity style={styles.actionBtn}>
                <Ionicons name="print" size={20} color={Colors.white} />
                <Text style={styles.actionText}>Print to Bluetooth</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.actionBtn, styles.actionBtnSecondary]}>
                <Ionicons name="download" size={20} color="#E91E63" />
                <Text style={[styles.actionText, { color: '#E91E63' }]}>Download PDF</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.doneLink}
              onPress={() => navigation.navigate('Home')}
            >
              <Text style={styles.doneText}>Back to Dashboard</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Generate Consumer QR</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.instruction}>Select a stock batch to generate consumer-facing QR codes for origin tracing.</Text>

        {stocks.length === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons name="checkmark-circle" size={48} color={Colors.greenPrimary} />
            <Text style={styles.emptyText}>All stock has QR labels generated!</Text>
          </View>
        ) : (
          <View style={styles.grid}>
            {stocks.map((s) => (
              <TouchableOpacity
                key={s.retail_id}
                style={[
                  styles.stockCard,
                  selectedStock === s.retail_id && styles.stockCardSelected
                ]}
                onPress={() => setSelectedStock(s.retail_id)}
              >
                <View style={styles.stockHeader}>
                  <Text style={styles.stockToken}>{s.processed_token_id}</Text>
                  {selectedStock === s.retail_id && (
                    <Ionicons name="checkmark-circle" size={20} color="#E91E63" />
                  )}
                </View>
                <Text style={styles.stockProduct}>{s.product_name}</Text>
                <Text style={styles.stockQty}>{s.received_qty_kg}kg available</Text>
                <Text style={styles.originText}>From: {s.origin_farm_token}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {selectedStock && (
          <TouchableOpacity 
            style={styles.generateBtn} 
            onPress={handleGenerate}
          >
            <Ionicons name="qr-code" size={20} color={Colors.white} style={{ marginRight: 8 }} />
            <Text style={styles.generateBtnText}>Generate Unique QR Labels</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bgLight },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, backgroundColor: Colors.white, ...Shadows.card },
  backBtn: { padding: 4 },
  headerTitle: { fontSize: Typography.size.xl, fontWeight: Typography.weight.bold, color: Colors.textPrimary },
  scroll: { padding: 16, paddingBottom: 40 },
  instruction: { fontSize: Typography.size.md, color: Colors.textSecondary, marginBottom: 20, lineHeight: 22 },
  emptyCard: { backgroundColor: Colors.white, padding: 40, borderRadius: Radii.card, alignItems: 'center', marginTop: 20, ...Shadows.card },
  emptyText: { fontSize: Typography.size.lg, color: Colors.textSecondary, marginTop: 12, fontWeight: Typography.weight.semibold },
  grid: { gap: 12, marginBottom: 24 },
  stockCard: { backgroundColor: Colors.white, padding: 16, borderRadius: Radii.card, borderWidth: 2, borderColor: 'transparent', ...Shadows.card },
  stockCardSelected: { borderColor: '#E91E63', backgroundColor: Colors.pinkBg },
  stockHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  stockToken: { fontSize: Typography.size.md, fontWeight: Typography.weight.bold, fontFamily: 'monospace', color: Colors.textSecondary },
  stockProduct: { fontSize: Typography.size.lg, fontWeight: Typography.weight.bold, color: Colors.textPrimary },
  stockQty: { fontSize: Typography.size.sm, color: Colors.greenPrimary, fontWeight: Typography.weight.semibold, marginTop: 4 },
  originText: { fontSize: Typography.size.xs, color: Colors.greenMuted, marginTop: 8 },
  generateBtn: { flexDirection: 'row', backgroundColor: '#E91E63', padding: 16, borderRadius: Radii.button, alignItems: 'center', justifyContent: 'center' },
  generateBtnText: { color: Colors.white, fontSize: Typography.size.lg, fontWeight: Typography.weight.bold },
  // Result
  resultCard: { backgroundColor: Colors.white, padding: 32, borderRadius: Radii.card, alignItems: 'center', ...Shadows.card },
  qrContainer: { padding: 20, backgroundColor: Colors.white, borderRadius: 16, borderWidth: 1, borderColor: Colors.border, marginBottom: 24 },
  qrProduct: { fontSize: Typography.size.xl, fontWeight: Typography.weight.bold, color: Colors.textPrimary, textAlign: 'center' },
  qrSub: { fontSize: Typography.size.md, color: Colors.textSecondary, marginTop: 4, fontFamily: 'monospace' },
  linkBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.greenLight, padding: 12, borderRadius: Radii.input, marginTop: 16, width: '100%', gap: 8, borderWidth: 1, borderColor: '#C8E6C9' },
  url: { fontSize: Typography.size.sm, color: Colors.greenPrimary, fontWeight: Typography.weight.bold, flex: 1 },
  actionsBox: { flexDirection: 'row', gap: 12, marginTop: 32, width: '100%' },
  actionBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#E91E63', padding: 14, borderRadius: Radii.button, gap: 6 },
  actionBtnSecondary: { backgroundColor: Colors.pinkBg, borderWidth: 1, borderColor: '#F48FB1' },
  actionText: { color: Colors.white, fontWeight: Typography.weight.bold, fontSize: Typography.size.sm },
  doneLink: { marginTop: 32, padding: 8 },
  doneText: { fontSize: Typography.size.md, color: Colors.textSecondary, fontWeight: Typography.weight.bold },
});
