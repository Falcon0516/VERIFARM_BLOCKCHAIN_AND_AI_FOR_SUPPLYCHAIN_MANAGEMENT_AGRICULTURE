import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface StatusBadgeProps {
  status: 'APPROVED' | 'BLOCKED' | 'FLAGGED' | 'PENDING';
}

export default function StatusBadge({ status }: StatusBadgeProps) {
  let backgroundColor = '#546E7A'; // PENDING

  switch (status) {
    case 'APPROVED':
      backgroundColor = '#2E7D32';
      break;
    case 'BLOCKED':
      backgroundColor = '#C62828';
      break;
    case 'FLAGGED':
      backgroundColor = '#F57C00';
      break;
  }

  return (
    <View style={[styles.badge, { backgroundColor }]}>
      <Text style={styles.text}>{status}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  text: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 12,
  },
});
