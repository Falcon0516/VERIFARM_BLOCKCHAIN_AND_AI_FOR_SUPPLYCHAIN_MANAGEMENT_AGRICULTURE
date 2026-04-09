import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useAppSelector } from '../../store/hooks';
import { Ionicons } from '@expo/vector-icons';

export default function OfflineIndicator() {
  const { isOffline, pendingSyncCount } = useAppSelector((state) => state.offline);

  if (!isOffline && pendingSyncCount === 0) {
    return null;
  }

  return (
    <View style={[styles.container, isOffline ? styles.offline : styles.syncing]}>
      <Ionicons 
        name={isOffline ? "cloud-offline" : "cloud-upload"} 
        size={16} 
        color="#FFF" 
        style={styles.icon} 
      />
      <Text style={styles.text}>
        {isOffline 
          ? `Offline — ${pendingSyncCount} pending syncs` 
          : `Syncing ${pendingSyncCount} items...`}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
    paddingHorizontal: 16,
    width: '100%',
  },
  offline: {
    backgroundColor: '#F57C00', // Warning Orange
  },
  syncing: {
    backgroundColor: '#1565C0', // Syncing Blue
  },
  icon: {
    marginRight: 6,
  },
  text: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
});
