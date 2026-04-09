import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAppSelector } from '../../store/hooks';
import { Colors, Typography, Radii, Shadows } from '../../theme';
import { MockDataService } from '../../services/mockDataService';

export default function CertifiedListScreen() {
  const user = useAppSelector((state) => state.auth.user);
  const certifications = MockDataService.getCertificationsByInspector(user?.entity_id || 'QI-FSSAI-001');

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>Certified Batches</Text>
        <Text style={styles.subtitle}>{certifications.length} certifications issued</Text>

        {certifications.length === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons name="document-text-outline" size={48} color={Colors.greenMuted} />
            <Text style={styles.emptyText}>No certifications yet</Text>
          </View>
        ) : (
          certifications.map((cert) => {
            const batch = MockDataService.getBatchByToken(cert.token_id);
            const gradeColor = cert.grade === 'A' ? Colors.greenPrimary :
              cert.grade === 'B' ? '#E65100' :
              cert.grade === 'Reject' ? Colors.red : '#4B5563';
            const gradeBg = cert.grade === 'A' ? Colors.greenLight :
              cert.grade === 'B' ? Colors.amberBg :
              cert.grade === 'Reject' ? Colors.redBg : '#F3F4F6';

            return (
              <View key={cert.cert_id} style={styles.certCard}>
                <View style={styles.certHeader}>
                  <Text style={styles.certToken}>{cert.token_id}</Text>
                  <View style={[styles.gradeBadge, { backgroundColor: gradeBg }]}>
                    <Text style={[styles.gradeText, { color: gradeColor }]}>Grade {cert.grade}</Text>
                  </View>
                </View>

                <View style={styles.certDetails}>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Crop</Text>
                    <Text style={styles.detailValue}>{batch?.crop}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Farmer</Text>
                    <Text style={styles.detailValue}>{batch?.farmer_name}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Moisture</Text>
                    <Text style={styles.detailValue}>{cert.moisture_pct}%</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Date</Text>
                    <Text style={styles.detailValue}>
                      {new Date(cert.certification_date).toLocaleDateString()}
                    </Text>
                  </View>
                </View>

                <View style={styles.txRow}>
                  <Ionicons name="link" size={14} color={Colors.greenMuted} />
                  <Text style={styles.txText}>{MockDataService.shortHash(cert.tx_hash)}</Text>
                </View>

                {cert.notes ? (
                  <Text style={styles.notes}>📝 {cert.notes}</Text>
                ) : null}
              </View>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bgLight },
  scroll: { padding: 16, paddingBottom: 80 },
  title: { fontSize: Typography.size.xxl, fontWeight: Typography.weight.bold, color: Colors.textPrimary },
  subtitle: { fontSize: Typography.size.md, color: Colors.textSecondary, marginBottom: 20 },
  emptyCard: { backgroundColor: Colors.white, padding: 40, borderRadius: Radii.card, alignItems: 'center', ...Shadows.card },
  emptyText: { fontSize: Typography.size.lg, color: Colors.textSecondary, marginTop: 12 },
  certCard: { backgroundColor: Colors.white, padding: 16, borderRadius: Radii.card, marginBottom: 12, ...Shadows.card },
  certHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  certToken: { fontSize: Typography.size.md, fontWeight: Typography.weight.bold, color: Colors.textPrimary, fontFamily: 'monospace' },
  gradeBadge: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: Radii.badge },
  gradeText: { fontSize: Typography.size.sm, fontWeight: Typography.weight.bold },
  certDetails: { backgroundColor: '#FAFAFA', padding: 12, borderRadius: 8, marginBottom: 8 },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  detailLabel: { fontSize: Typography.size.sm, color: Colors.textSecondary },
  detailValue: { fontSize: Typography.size.sm, fontWeight: Typography.weight.semibold, color: Colors.textPrimary },
  txRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  txText: { fontSize: Typography.size.xs, color: Colors.greenMuted, fontFamily: 'monospace' },
  notes: { fontSize: Typography.size.sm, color: Colors.textSecondary, marginTop: 8, fontStyle: 'italic' },
});
