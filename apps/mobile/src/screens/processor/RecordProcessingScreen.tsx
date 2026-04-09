import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAppSelector } from '../../store/hooks';
import { Colors, Typography, Radii, Shadows } from '../../theme';
import { MockDataService } from '../../services/mockDataService';

export default function RecordProcessingScreen({ navigation }: any) {
  const user = useAppSelector((state) => state.auth.user);
  const activeBatches = MockDataService.getProcessingByProcessor(user?.entity_id || 'PROC-FSSAI-001')
    .filter(p => p.status === 'IN_PROCESS');

  const [selectedBatch, setSelectedBatch] = useState<string | null>(null);
  const [outputQty, setOutputQty] = useState('');
  const [outputProduct, setOutputProduct] = useState('Flour');

  const batch = selectedBatch ? activeBatches.find(b => b.batch_id === selectedBatch) : null;
  const actualYield = (batch && parseFloat(outputQty)) ? (parseFloat(outputQty) / batch.input_qty_kg) * 100 : null;
  const isYieldNormal = actualYield !== null && actualYield >= 65 && actualYield <= 72;

  const handleSubmit = () => {
    if (!selectedBatch || !outputQty) return;

    MockDataService.recordOutput(selectedBatch, {
      output_qty_kg: parseFloat(outputQty),
      output_product: `${MockDataService.getBatchByToken(batch?.source_token_id || '')?.crop || 'Crop'} ${outputProduct}`,
    });

    navigation.navigate('Home');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Record Processing</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {!selectedBatch ? (
          <View>
            <Text style={styles.sectionTitle}>Select Active Batch</Text>
            {activeBatches.length === 0 ? (
              <View style={styles.emptyCard}>
                <Ionicons name="checkmark-done-circle" size={48} color={Colors.greenMuted} />
                <Text style={styles.emptyText}>No active batches to process</Text>
              </View>
            ) : (
              activeBatches.map((b) => (
                <TouchableOpacity
                  key={b.batch_id}
                  style={styles.batchCard}
                  onPress={() => setSelectedBatch(b.batch_id)}
                >
                  <View style={styles.batchLeft}>
                    <Text style={styles.batchToken}>{b.source_token_id}</Text>
                    <Text style={styles.batchInfo}>{b.process_type} · {b.input_qty_kg}kg input</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color={Colors.textSecondary} />
                </TouchableOpacity>
              ))
            )}
          </View>
        ) : (
          <View>
            {/* Selected batch info */}
            <View style={styles.selectedBatchCard}>
              <View style={styles.selectedBatchHeader}>
                <Text style={styles.selectedToken}>{batch?.source_token_id}</Text>
                <TouchableOpacity onPress={() => setSelectedBatch(null)}>
                  <Text style={styles.changeLink}>Change</Text>
                </TouchableOpacity>
              </View>
              <Text style={styles.selectedInfo}>
                {batch?.process_type} · Input: {batch?.input_qty_kg}kg
              </Text>
            </View>

            {/* Output form */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>Output Product</Text>
              <TextInput
                style={styles.input}
                value={outputProduct}
                onChangeText={setOutputProduct}
                placeholder="e.g. Flour, Powder"
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Output Quantity (kg)</Text>
              <TextInput
                style={[styles.input, actualYield !== null && !isYieldNormal && styles.inputError]}
                keyboardType="numeric"
                value={outputQty}
                onChangeText={setOutputQty}
                placeholder="e.g. 498"
              />
            </View>

            {/* Yield Monitor */}
            {actualYield !== null && (
              <View style={[styles.yieldBox, { borderColor: isYieldNormal ? Colors.greenPrimary : Colors.amber }]}>
                <View style={[styles.yieldHeader, { backgroundColor: isYieldNormal ? Colors.greenLight : Colors.amberBg }]}>
                  <Text style={[styles.yieldTitle, { color: isYieldNormal ? Colors.greenPrimary : '#E65100' }]}>
                    Yield: {actualYield.toFixed(1)}% {isYieldNormal ? '✅' : '⚠️'}
                  </Text>
                </View>
                <Text style={styles.yieldExpected}>Expected Range: 65% - 72%</Text>
                {!isYieldNormal && (
                  <Text style={styles.yieldWarning}>
                    Anomalous yield detected. Processing will be flagged for review if submitted.
                  </Text>
                )}
              </View>
            )}

            <TouchableOpacity
              style={[styles.submitBtn, !outputQty && styles.submitBtnDisabled]}
              onPress={handleSubmit}
              disabled={!outputQty}
            >
              <Ionicons name="cog" size={20} color={Colors.white} style={{ marginRight: 8 }} />
              <Text style={styles.submitBtnText}>Complete Processing & Sync</Text>
            </TouchableOpacity>
          </View>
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
  sectionTitle: { fontSize: Typography.size.lg, fontWeight: Typography.weight.bold, color: Colors.textPrimary, marginBottom: 12 },
  emptyCard: { backgroundColor: Colors.white, padding: 40, borderRadius: Radii.card, alignItems: 'center', ...Shadows.card },
  emptyText: { fontSize: Typography.size.lg, color: Colors.textSecondary, marginTop: 12 },
  batchCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: Colors.white, padding: 16, borderRadius: Radii.card, marginBottom: 10, ...Shadows.card },
  batchLeft: { flex: 1 },
  batchToken: { fontSize: Typography.size.md, fontWeight: Typography.weight.bold, color: Colors.textPrimary, fontFamily: 'monospace' },
  batchInfo: { fontSize: Typography.size.sm, color: Colors.textSecondary, marginTop: 2 },
  selectedBatchCard: { backgroundColor: Colors.purpleBg, padding: 16, borderRadius: Radii.card, marginBottom: 20, borderWidth: 1, borderColor: '#CE93D8' },
  selectedBatchHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  selectedToken: { fontSize: Typography.size.lg, fontWeight: Typography.weight.bold, color: '#7B1FA2', fontFamily: 'monospace' },
  changeLink: { fontSize: Typography.size.md, color: Colors.blue, fontWeight: Typography.weight.bold },
  selectedInfo: { fontSize: Typography.size.sm, color: '#6A1B9A', marginTop: 4 },
  formGroup: { marginBottom: 20 },
  label: { fontSize: Typography.size.sm, fontWeight: Typography.weight.bold, color: Colors.textSecondary, marginBottom: 8 },
  input: { backgroundColor: Colors.white, borderWidth: 1, borderColor: Colors.border, borderRadius: Radii.input, padding: 14, fontSize: Typography.size.lg, fontWeight: Typography.weight.semibold },
  inputError: { borderColor: Colors.amber, backgroundColor: Colors.amberBg },
  yieldBox: { borderWidth: 2, borderRadius: Radii.card, marginBottom: 24, overflow: 'hidden' },
  yieldHeader: { padding: 12, borderBottomWidth: 1, borderBottomColor: 'rgba(0,0,0,0.05)' },
  yieldTitle: { fontSize: Typography.size.lg, fontWeight: Typography.weight.bold },
  yieldExpected: { fontSize: Typography.size.sm, color: Colors.textSecondary, paddingHorizontal: 16, paddingTop: 12 },
  yieldWarning: { fontSize: Typography.size.xs, color: '#E65100', fontStyle: 'italic', paddingHorizontal: 16, paddingBottom: 12, paddingTop: 4 },
  submitBtn: { flexDirection: 'row', backgroundColor: '#7B1FA2', padding: 16, borderRadius: Radii.button, alignItems: 'center', justifyContent: 'center' },
  submitBtnDisabled: { backgroundColor: '#CE93D8' },
  submitBtnText: { color: Colors.white, fontSize: Typography.size.lg, fontWeight: Typography.weight.bold },
});
