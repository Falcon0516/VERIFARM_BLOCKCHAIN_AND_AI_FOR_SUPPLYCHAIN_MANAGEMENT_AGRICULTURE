import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

export default function PrintQRLabelScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Print QR Label</Text>
        <View style={styles.labelPreview}>
          <Ionicons name="qr-code" size={100} color="#000" />
          <Text style={styles.labelTitle}>Ragi - 50kg Bag</Text>
          <Text style={styles.labelToken}>ID: HT-2026-999</Text>
          <Text style={styles.labelDate}>Date: 2026-04-01</Text>
        </View>

        <TouchableOpacity style={styles.printBtn}>
          <Ionicons name="print" size={24} color="#FFF" style={{marginRight: 8}} />
          <Text style={styles.printText}>Print Labels (Bluetooth)</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.pdfBtn}>
          <Ionicons name="download-outline" size={24} color="#1B6B2F" style={{marginRight: 8}} />
          <Text style={styles.pdfText}>Download as PDF (Fallback)</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F0', justifyContent: 'center', padding: 16 },
  card: { backgroundColor: '#FFF', padding: 24, borderRadius: 16, elevation: 2, alignItems: 'center' },
  title: { fontSize: 24, fontWeight: 'bold', color: '#1B6B2F', marginBottom: 24 },
  labelPreview: { width: 250, padding: 24, borderWidth: 1, borderStyle: 'dashed', borderColor: '#333', alignItems: 'center', marginBottom: 32 },
  labelTitle: { fontWeight: 'bold', fontSize: 16, marginTop: 12 },
  labelToken: { fontSize: 12, marginTop: 4 },
  labelDate: { fontSize: 10, marginTop: 4, color: '#666' },
  printBtn: { flexDirection: 'row', backgroundColor: '#1B6B2F', width: '100%', padding: 16, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  printText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
  pdfBtn: { flexDirection: 'row', backgroundColor: '#E8F5E9', width: '100%', padding: 16, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  pdfText: { color: '#1B6B2F', fontWeight: 'bold', fontSize: 16 },
});
