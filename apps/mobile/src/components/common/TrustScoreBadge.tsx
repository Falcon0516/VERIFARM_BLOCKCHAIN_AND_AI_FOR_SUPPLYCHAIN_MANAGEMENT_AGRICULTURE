import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface TrustScoreBadgeProps {
  score: number;
}

export default function TrustScoreBadge({ score }: TrustScoreBadgeProps) {
  let color = '#C62828'; // Suspended
  let text = 'Suspended';
  let iconName: keyof typeof Ionicons.glyphMap = 'alert-circle';

  if (score >= 8.0) {
    color = '#2E7D32'; // Trusted
    text = 'Trusted';
    iconName = 'star';
  } else if (score >= 5.0) {
    color = '#1565C0'; // Standard
    text = 'Standard';
    iconName = 'checkmark-circle';
  } else if (score >= 2.0) {
    color = '#F57C00'; // Watch List
    text = 'Watch List';
    iconName = 'warning';
  }

  return (
    <View style={[styles.container, { borderColor: color }]}>
      <Ionicons name={iconName} size={16} color={color} />
      <Text style={[styles.text, { color }]}> {text} ({score})</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: '#fff',
  },
  text: {
    marginLeft: 4,
    fontWeight: 'bold',
    fontSize: 12,
  },
});
