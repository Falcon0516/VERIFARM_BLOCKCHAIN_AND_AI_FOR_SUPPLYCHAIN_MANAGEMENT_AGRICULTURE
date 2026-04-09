import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAppSelector } from '../../store/hooks';
import { Colors, Typography, Radii, Shadows } from '../../theme';
import { MockDataService } from '../../services/mockDataService';

const GRADES = [
  { value: 'A', label: 'Grade A', icon: '🏆', color: Colors.greenPrimary, bg: Colors.greenLight },
  { value: 'B', label: 'Grade B', icon: '✓', color: '#E65100', bg: Colors.amberBg },
  { value: 'C', label: 'Grade C', icon: '—', color: '#4B5563', bg: '#F3F4F6' },
  { value: 'Reject', label: 'Reject', icon: '✕', color: Colors.red, bg: Colors.redBg },
];

export default function CertificationFormScreen({ navigation }: any) {
  const user = useAppSelector((state) => state.auth.user);
  const pendingBatches = MockDataService.getPendingInspections();

  const [selectedBatch, setSelectedBatch] = useState<string | null>(null);
  const [grade, setGrade] = useState<string>('');
  const [moisture, setMoisture] = useState('');
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [txHash, setTxHash] = useState('');

  const batch = selectedBatch ? MockDataService.getBatchByToken(selectedBatch) : null;

  const handleSubmit = () => {
    if (!selectedBatch || !grade || !moisture) return;

    const cert = MockDataService.submitCertification({
      token_id: selectedBatch,
      inspector_id: user?.entity_id || 'QI-FSSAI-001',
      inspector_name: user?.name || 'Dr. Anitha Sharma',
      grade,
      moisture_pct: parseFloat(moisture),
      test_results: { foreign_matter_pct: 0.5, grain_quality: grade === 'A' ? 'Premium' : 'Standard' },
      notes,
    });

    setTxHash(cert.tx_hash);
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.successContainer}>
          <View style={styles.successIcon}>
            <Ionicons name="checkmark-circle" size={72} color={Colors.greenPrimary} />
          </View>
          <Text style={styles.successTitle}>Certification Submitted!</Text>
          <Text style={styles.successSubtitle}>Grade {grade} · {batch?.crop}</Text>

          <View style={styles.txCard}>
            <Text style={styles.txLabel}>Blockchain TX</Text>
            <Text style={styles.txHash}>{MockDataService.shortHash(txHash)}</Text>
          </View>

          <TouchableOpacity
            style={styles.doneBtn}
            onPress={() => {
              setSubmitted(false);
              setSelectedBatch(null);
              setGrade('');
              setMoisture('');
              setNotes('');
              navigation.navigate('Home');
            }}
          >
            <Text style={styles.doneBtnText}>Done</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>Grade Certification</Text>

        {/* Batch Selection */}
        {!selectedBatch ? (
          <View>
            <Text style={styles.sectionTitle}>Select Batch to Inspect</Text>
            {pendingBatches.length === 0 ? (
              <View style={styles.emptyCard}>
                <Ionicons name="checkmark-done-circle" size={48} color={Colors.greenMuted} />
                <Text style={styles.emptyText}>All batches inspected!</Text>
              </View>
            ) : (
              pendingBatches.map((b) => (
                <TouchableOpacity
                  key={b.token_id}
                  style={styles.batchCard}
                  onPress={() => setSelectedBatch(b.token_id)}
                >
                  <View style={styles.batchLeft}>
                    <Text style={styles.batchToken}>{b.token_id}</Text>
                    <Text style={styles.batchInfo}>{b.crop} · {b.farmer_name}</Text>
                    <Text style={styles.batchQty}>{b.verified_qty_kg || b.declared_qty_kg}kg</Text>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: Colors.amberBg }]}>
                    <Text style={[styles.statusText, { color: '#E65100' }]}>Pending QC</Text>
                  </View>
                </TouchableOpacity>
              ))
            )}
          </View>
        ) : (
          <View>
            {/* Selected batch info */}
            <View style={styles.selectedBatchCard}>
              <View style={styles.selectedBatchHeader}>
                <Text style={styles.selectedToken}>{batch?.token_id}</Text>
                <TouchableOpacity onPress={() => setSelectedBatch(null)}>
                  <Text style={styles.changeLink}>Change</Text>
                </TouchableOpacity>
              </View>
              <Text style={styles.selectedInfo}>
                {batch?.crop} · {batch?.farmer_name} · {batch?.verified_qty_kg || batch?.declared_qty_kg}kg
              </Text>
            </View>

            {/* Grade Selection */}
            <Text style={styles.sectionTitle}>Grade</Text>
            <View style={styles.gradeGrid}>
              {GRADES.map((g) => (
                <TouchableOpacity
                  key={g.value}
                  style={[
                    styles.gradeCard,
                    grade === g.value && { borderColor: g.color, borderWidth: 2, backgroundColor: g.bg },
                  ]}
                  onPress={() => setGrade(g.value)}
                >
                  <Text style={styles.gradeIcon}>{g.icon}</Text>
                  <Text style={[styles.gradeLabel, grade === g.value && { color: g.color, fontWeight: '700' }]}>
                    {g.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Moisture */}
            <Text style={styles.sectionTitle}>Moisture Content (%)</Text>
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              value={moisture}
              onChangeText={setMoisture}
              placeholder="e.g., 11.2"
              placeholderTextColor={Colors.greenFaint}
            />

            {/* Notes */}
            <Text style={styles.sectionTitle}>Notes</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              multiline
              numberOfLines={3}
              value={notes}
              onChangeText={setNotes}
              placeholder="Additional observations..."
              placeholderTextColor={Colors.greenFaint}
            />

            {/* Submit */}
            <TouchableOpacity
              style={[styles.submitBtn, (!grade || !moisture) && styles.submitBtnDisabled]}
              onPress={handleSubmit}
              disabled={!grade || !moisture}
            >
              <Ionicons name="shield-checkmark" size={20} color={Colors.white} style={{ marginRight: 8 }} />
              <Text style={styles.submitBtnText}>Submit Certification to Blockchain</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bgLight },
  scroll: { padding: 16, paddingBottom: 80 },
  title: { fontSize: Typography.size.xxl, fontWeight: Typography.weight.bold, color: Colors.textPrimary, marginBottom: 20 },
  sectionTitle: { fontSize: Typography.size.lg, fontWeight: Typography.weight.bold, color: Colors.textPrimary, marginBottom: 12, marginTop: 8 },
  emptyCard: { backgroundColor: Colors.white, padding: 40, borderRadius: Radii.card, alignItems: 'center', ...Shadows.card },
  emptyText: { fontSize: Typography.size.lg, color: Colors.textSecondary, marginTop: 12 },
  batchCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: Colors.white, padding: 16, borderRadius: Radii.card, marginBottom: 10, ...Shadows.card },
  batchLeft: { flex: 1 },
  batchToken: { fontSize: Typography.size.md, fontWeight: Typography.weight.bold, color: Colors.textPrimary, fontFamily: 'monospace' },
  batchInfo: { fontSize: Typography.size.sm, color: Colors.textSecondary, marginTop: 2 },
  batchQty: { fontSize: Typography.size.sm, color: Colors.greenPrimary, fontWeight: Typography.weight.semibold, marginTop: 2 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: Radii.badge },
  statusText: { fontSize: Typography.size.xs, fontWeight: Typography.weight.bold },
  selectedBatchCard: { backgroundColor: Colors.greenLight, padding: 16, borderRadius: Radii.card, marginBottom: 16, borderWidth: 1, borderColor: '#C8E6C9' },
  selectedBatchHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  selectedToken: { fontSize: Typography.size.lg, fontWeight: Typography.weight.bold, color: Colors.greenPrimary, fontFamily: 'monospace' },
  changeLink: { fontSize: Typography.size.md, color: Colors.blue, fontWeight: Typography.weight.bold },
  selectedInfo: { fontSize: Typography.size.md, color: Colors.greenMuted, marginTop: 4 },
  gradeGrid: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  gradeCard: { flex: 1, backgroundColor: Colors.white, padding: 14, borderRadius: Radii.card, alignItems: 'center', borderWidth: 1, borderColor: Colors.border, ...Shadows.card },
  gradeIcon: { fontSize: 24, marginBottom: 4 },
  gradeLabel: { fontSize: Typography.size.sm, color: Colors.textSecondary, fontWeight: Typography.weight.medium },
  input: { backgroundColor: Colors.white, borderWidth: 1, borderColor: Colors.border, borderRadius: Radii.input, padding: 14, fontSize: Typography.size.lg, marginBottom: 16 },
  textArea: { height: 80, textAlignVertical: 'top' },
  submitBtn: { flexDirection: 'row', backgroundColor: Colors.red, padding: 16, borderRadius: Radii.button, alignItems: 'center', justifyContent: 'center', marginTop: 8 },
  submitBtnDisabled: { backgroundColor: '#EF9A9A' },
  submitBtnText: { color: Colors.white, fontSize: Typography.size.lg, fontWeight: Typography.weight.bold },
  // Success
  successContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 },
  successIcon: { marginBottom: 20 },
  successTitle: { fontSize: Typography.size.xxl, fontWeight: Typography.weight.bold, color: Colors.greenPrimary },
  successSubtitle: { fontSize: Typography.size.lg, color: Colors.textSecondary, marginTop: 4 },
  txCard: { backgroundColor: Colors.greenLight, padding: 16, borderRadius: Radii.card, marginTop: 24, alignItems: 'center', width: '100%' },
  txLabel: { fontSize: Typography.size.sm, color: Colors.greenMuted, marginBottom: 4 },
  txHash: { fontSize: Typography.size.md, fontWeight: Typography.weight.bold, color: Colors.greenPrimary, fontFamily: 'monospace' },
  doneBtn: { backgroundColor: Colors.greenPrimary, paddingVertical: 14, paddingHorizontal: 48, borderRadius: Radii.button, marginTop: 24 },
  doneBtnText: { color: Colors.white, fontSize: Typography.size.lg, fontWeight: Typography.weight.bold },
});
