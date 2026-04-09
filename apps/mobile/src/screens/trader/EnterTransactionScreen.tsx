import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, Radii, Shadows } from '../../theme';
import { MockDataService } from '../../services/mockDataService';
import { useAppSelector } from '../../store/hooks';

export default function EnterTransactionScreen({ route, navigation }: any) {
  const user = useAppSelector((state) => state.auth.user);
  const { tokenData } = route.params || {};
  const batch = MockDataService.getBatchByToken(tokenData?.tokenId || 'RAGI-TK-2026-001');

  const [price, setPrice] = useState('');
  const [commission, setCommission] = useState('2.5');
  const [paymentMode, setPaymentMode] = useState('bank_transfer');

  const msp = MockDataService.getMSPForCrop(batch?.crop || 'Ragi');
  const enteredPrice = parseFloat(price) || 0;
  const isBelowMsp = msp > 0 && enteredPrice > 0 && enteredPrice < msp;

  const handleSubmit = () => {
    if (!price || !batch) return;

    const txn = MockDataService.createTransaction({
      token_id: batch.token_id,
      trader_id: user?.entity_id || 'TRADER-APMC-TMK-0045',
      trader_name: user?.name || 'Rajesh Naik',
      price_per_quintal: parseFloat(price),
      commission_pct: parseFloat(commission),
      payment_mode: paymentMode,
    });

    if (txn) {
      navigation.navigate('TransactionResult', { txn });
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Record Transaction</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Batch Info */}
        <View style={styles.batchCard}>
          <View style={styles.batchHeader}>
            <Text style={styles.batchToken}>{batch?.token_id}</Text>
            <View style={[styles.badge, { backgroundColor: Colors.greenLight }]}>
              <Text style={[styles.badgeText, { color: Colors.greenPrimary }]}>Verified</Text>
            </View>
          </View>
          <Text style={styles.batchInfo}>{batch?.crop} · {batch?.farmer_name}</Text>
          <Text style={styles.batchQty}>{batch?.verified_qty_kg} kg verified</Text>
        </View>

        {/* MSP Box */}
        {msp > 0 && (
          <View style={[styles.mspBox, isBelowMsp && styles.mspBoxWarning]}>
            <View style={styles.mspHeader}>
              <Ionicons name="information-circle" size={20} color={isBelowMsp ? Colors.red : Colors.blue} />
              <Text style={[styles.mspTitle, isBelowMsp && { color: Colors.red }]}>Minimum Support Price</Text>
            </View>
            <Text style={[styles.mspPrice, isBelowMsp && { color: Colors.red }]}>₹{msp}/quintal</Text>
            {isBelowMsp && (
              <Text style={styles.mspWarning}>⚠️ Below MSP! This transaction will be blocked.</Text>
            )}
          </View>
        )}

        {/* Form */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Price (₹ per quintal)</Text>
          <TextInput
            style={[styles.input, isBelowMsp && styles.inputError]}
            keyboardType="number-pad"
            value={price}
            onChangeText={setPrice}
            placeholder="e.g. 4500"
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Commission (%)</Text>
          <TextInput
            style={styles.input}
            keyboardType="numeric"
            value={commission}
            onChangeText={setCommission}
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Payment Mode</Text>
          <View style={styles.modeRow}>
            {['cash', 'bank_transfer', 'cheque'].map((mode) => (
              <TouchableOpacity
                key={mode}
                style={[styles.modeBtn, paymentMode === mode && styles.modeBtnActive]}
                onPress={() => setPaymentMode(mode)}
              >
                <Text style={[styles.modeText, paymentMode === mode && styles.modeTextActive]}>
                  {mode.replace('_', ' ').toUpperCase()}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <TouchableOpacity
          style={[styles.submitBtn, (!price || isBelowMsp) && styles.submitBtnDisabled]}
          onPress={handleSubmit}
          disabled={!price}
        >
          <Text style={styles.submitBtnText}>Submit Transaction</Text>
        </TouchableOpacity>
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
  batchCard: { backgroundColor: Colors.white, padding: 16, borderRadius: Radii.card, marginBottom: 20, ...Shadows.card },
  batchHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  batchToken: { fontSize: Typography.size.lg, fontWeight: Typography.weight.bold, fontFamily: 'monospace' },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: Radii.badge },
  badgeText: { fontSize: Typography.size.xs, fontWeight: Typography.weight.bold },
  batchInfo: { fontSize: Typography.size.md, color: Colors.textSecondary },
  batchQty: { fontSize: Typography.size.lg, fontWeight: Typography.weight.bold, color: Colors.greenPrimary, marginTop: 4 },
  mspBox: { backgroundColor: Colors.blueBg, padding: 16, borderRadius: Radii.card, marginBottom: 20, borderWidth: 1, borderColor: '#90CAF9' },
  mspBoxWarning: { backgroundColor: Colors.redBg, borderColor: '#EF9A9A' },
  mspHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
  mspTitle: { fontSize: Typography.size.md, fontWeight: Typography.weight.bold, color: Colors.blue },
  mspPrice: { fontSize: Typography.size.xl, fontWeight: Typography.weight.bold, color: Colors.blue, marginLeft: 26 },
  mspWarning: { color: Colors.red, fontSize: Typography.size.sm, marginTop: 8, fontWeight: Typography.weight.bold },
  formGroup: { marginBottom: 20 },
  label: { fontSize: Typography.size.sm, fontWeight: Typography.weight.bold, color: Colors.textSecondary, marginBottom: 8 },
  input: { backgroundColor: Colors.white, borderWidth: 1, borderColor: Colors.border, borderRadius: Radii.input, padding: 14, fontSize: Typography.size.lg, fontWeight: Typography.weight.semibold },
  inputError: { borderColor: Colors.red, backgroundColor: Colors.redBg },
  modeRow: { flexDirection: 'row', gap: 8 },
  modeBtn: { flex: 1, backgroundColor: Colors.white, paddingVertical: 12, borderRadius: Radii.input, borderWidth: 1, borderColor: Colors.border, alignItems: 'center' },
  modeBtnActive: { backgroundColor: Colors.amberBg, borderColor: '#FFB74D' },
  modeText: { fontSize: Typography.size.xs, fontWeight: Typography.weight.bold, color: Colors.textSecondary },
  modeTextActive: { color: '#E65100' },
  submitBtn: { backgroundColor: '#E65100', padding: 16, borderRadius: Radii.button, alignItems: 'center', marginTop: 12 },
  submitBtnDisabled: { backgroundColor: '#FFCC80' },
  submitBtnText: { color: Colors.white, fontSize: Typography.size.lg, fontWeight: Typography.weight.bold },
});
