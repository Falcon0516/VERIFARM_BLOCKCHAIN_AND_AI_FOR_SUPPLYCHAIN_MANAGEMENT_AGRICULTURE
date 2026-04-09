import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, Radii, Shadows } from '../../theme';

interface BatchCardProps {
  tokenId: string;
  crop: string;
  quantityStr: string;
  status: string;
  statusColor?: string;
  statusBg?: string;
  onPress?: () => void;
  subtitle?: string;
}

export default function BatchCard({
  tokenId,
  crop,
  quantityStr,
  status,
  statusColor = Colors.greenPrimary,
  statusBg = Colors.greenLight,
  onPress,
  subtitle,
}: BatchCardProps) {
  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      disabled={!onPress}
      activeOpacity={0.7}
    >
      <View style={styles.header}>
        <View style={styles.cropRow}>
          <Text style={styles.crop}>{crop}</Text>
          <Text style={styles.qty}>{quantityStr}</Text>
        </View>
        <View style={[styles.badge, { backgroundColor: statusBg }]}>
          <Text style={[styles.badgeText, { color: statusColor }]}>{status}</Text>
        </View>
      </View>

      {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}

      <View style={styles.footer}>
        <Ionicons name="link" size={14} color={Colors.textSecondary} />
        <Text style={styles.token}>{tokenId}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.white,
    padding: 16,
    borderRadius: Radii.card,
    marginBottom: 12,
    borderLeftWidth: 3,
    borderLeftColor: Colors.greenPrimary,
    ...Shadows.card,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  cropRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  crop: {
    fontSize: Typography.size.lg,
    fontWeight: Typography.weight.bold,
    color: Colors.textPrimary,
  },
  qty: {
    fontSize: Typography.size.md,
    fontWeight: Typography.weight.semibold,
    color: Colors.greenPrimary,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: Radii.badge,
  },
  badgeText: {
    fontSize: Typography.size.xs,
    fontWeight: Typography.weight.bold,
  },
  subtitle: {
    fontSize: Typography.size.sm,
    color: Colors.textSecondary,
    marginBottom: 12,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: 12,
    marginTop: 4,
  },
  token: {
    fontSize: Typography.size.sm,
    fontFamily: 'monospace',
    color: Colors.textSecondary,
  },
});
