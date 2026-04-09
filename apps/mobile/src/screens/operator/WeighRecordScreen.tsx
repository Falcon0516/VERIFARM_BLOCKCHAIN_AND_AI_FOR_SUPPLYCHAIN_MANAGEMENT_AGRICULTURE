import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAppSelector } from '../../store/hooks';
import { Colors, Typography, Radii, Shadows } from '../../theme';
import { MockDataService, BatchData } from '../../services/mockDataService';

export default function WeighRecordScreen({ route, navigation }: any) {
  const user = useAppSelector((state) => state.auth.user);
  const { tokenId, newBatchFromToken } = route.params || {};

  const [batch, setBatch] = useState<BatchData | null>(null);
  const [farmerPhone, setFarmerPhone] = useState('');
  const [crop, setCrop] = useState('Ragi');
  const [declaredQty, setDeclaredQty] = useState('');
  
  const [weight, setWeight] = useState('');
  const [moisture, setMoisture] = useState('');
  const [bags, setBags] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (tokenId) {
      const b = MockDataService.getBatchByToken(tokenId);
      if (b) {
        setBatch(b);
        setCrop(b.crop);
        setDeclaredQty(b.declared_qty_kg.toString());
      }
    }
  }, [tokenId]);

  const handleSubmit = () => {
    if (!weight) return;
    
    setIsSubmitting(true);
    
    // Simulate API/IoT call delay
    setTimeout(() => {
      let targetToken = tokenId;
      
      // If we are creating a new batch from a freshly scanned token
      if (newBatchFromToken && !batch) {
        // Find user by phone to get their ID
        const farmers = MockDataService.getAllDemoUsers().filter(u => u.role === 'FARMER');
        const farmer = farmers.find(f => f.phone === farmerPhone) || farmers[0]; // fallback to first farmer
        
        const newBatch = MockDataService.createBatch({
          farmer_id: farmer.entity_id,
          farmer_name: farmer.name,
          crop: crop,
          declared_qty_kg: parseFloat(declaredQty),
        });
        targetToken = newBatch.token_id;
      }
      
      if (targetToken) {
        MockDataService.verifyBatchWeight(targetToken, {
          verified_qty_kg: parseFloat(weight),
          verified_by: user?.name || 'Operator',
          weighbridge_id: user?.entity_id || 'WB-TMK-1',
          moisture_pct: parseFloat(moisture) || undefined,
          bag_count: parseInt(bags) || undefined,
        });
        
        Alert.alert(
          'Weight Verified',
          `Batch ${targetToken} has been successfully verified and updated on the blockchain.`,
          [{ text: 'OK', onPress: () => navigation.navigate('Home') }]
        );
      }
      setIsSubmitting(false);
    }, 1000);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Weighment</Text>
        <View style={{ width: 24 }} />
      </View>

      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scroll}>
          {batch ? (
            <View style={styles.infoCard}>
              <View style={styles.infoHeader}>
                <Ionicons name="document-text" size={20} color={Colors.blue} />
                <Text style={styles.infoTitle}>Batch Details</Text>
              </View>
              <Text style={styles.infoToken}>{batch.token_id}</Text>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Farmer:</Text>
                <Text style={styles.infoValue}>{batch.farmer_name}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Crop:</Text>
                <Text style={styles.infoValue}>{batch.crop}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Declared Qty:</Text>
                <Text style={styles.infoValue}>{batch.declared_qty_kg} kg</Text>
              </View>
            </View>
          ) : (
            <View style={styles.infoCard}>
              <Text style={styles.sectionTitle}>New Arrival</Text>
              <Text style={styles.instruction}>Scan didn't match an existing token. Enter details manually.</Text>
              
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Farmer Mobile</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. 9876543210"
                  keyboardType="phone-pad"
                  value={farmerPhone}
                  onChangeText={setFarmerPhone}
                />
              </View>
              
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Crop</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. Ragi"
                  value={crop}
                  onChangeText={setCrop}
                />
              </View>
              
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Declared Qty (kg)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. 500"
                  keyboardType="numeric"
                  value={declaredQty}
                  onChangeText={setDeclaredQty}
                />
              </View>
            </View>
          )}

          <View style={styles.weighBox}>
            <View style={styles.weighHeader}>
              <Ionicons name="scale" size={24} color={Colors.greenPrimary} />
              <Text style={styles.weighTitle}>Scale Integration</Text>
              <View style={styles.weighStatus}>
                <View style={styles.statusDot} />
                <Text style={styles.statusText}>IoT Connected</Text>
              </View>
            </View>

            <View style={styles.scaleDisplay}>
              <TextInput
                style={styles.scaleInput}
                keyboardType="decimal-pad"
                value={weight}
                onChangeText={setWeight}
                placeholder="0.0"
                placeholderTextColor="rgba(0,0,0,0.3)"
              />
              <Text style={styles.scaleUnit}>KG</Text>
            </View>
            
            <View style={styles.extraRow}>
              <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
                <Text style={styles.label}>Moisture %</Text>
                <TextInput
                  style={styles.smallInput}
                  keyboardType="decimal-pad"
                  value={moisture}
                  onChangeText={setMoisture}
                  placeholder="12.5"
                />
              </View>
              <View style={[styles.inputGroup, { flex: 1, marginLeft: 8 }]}>
                <Text style={styles.label}>Bag Count</Text>
                <TextInput
                  style={styles.smallInput}
                  keyboardType="number-pad"
                  value={bags}
                  onChangeText={setBags}
                  placeholder="10"
                />
              </View>
            </View>
          </View>

          <TouchableOpacity 
            style={[
              styles.submitBtn, 
              (!weight || isSubmitting) && styles.submitBtnDisabled
            ]}
            onPress={handleSubmit}
            disabled={!weight || isSubmitting}
          >
            <Ionicons name="checkmark-circle" size={20} color={Colors.white} style={{ marginRight: 8 }} />
            <Text style={styles.submitBtnText}>
              {isSubmitting ? 'Verifying on Blockchain...' : 'Verify Content'}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bgLight },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, backgroundColor: Colors.white, ...Shadows.card },
  backBtn: { padding: 4 },
  headerTitle: { fontSize: Typography.size.xl, fontWeight: Typography.weight.bold, color: Colors.textPrimary },
  scroll: { padding: 16, paddingBottom: 40 },
  sectionTitle: { fontSize: Typography.size.lg, fontWeight: Typography.weight.bold, color: Colors.textPrimary, marginBottom: 8 },
  instruction: { fontSize: Typography.size.sm, color: Colors.textSecondary, marginBottom: 16 },
  infoCard: { backgroundColor: Colors.white, padding: 16, borderRadius: Radii.card, marginBottom: 20, ...Shadows.card },
  infoHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  infoTitle: { fontSize: Typography.size.md, fontWeight: Typography.weight.bold, color: Colors.blue },
  infoToken: { fontSize: Typography.size.lg, fontWeight: Typography.weight.bold, fontFamily: 'monospace', color: Colors.textPrimary, marginBottom: 16 },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  infoLabel: { fontSize: Typography.size.md, color: Colors.textSecondary },
  infoValue: { fontSize: Typography.size.md, fontWeight: Typography.weight.semibold, color: Colors.textPrimary },
  weighBox: { backgroundColor: '#F0FDF4', padding: 16, borderRadius: Radii.card, marginBottom: 24, borderWidth: 1, borderColor: '#BBF7D0' },
  weighHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  weighTitle: { fontSize: Typography.size.lg, fontWeight: Typography.weight.bold, color: Colors.greenPrimary, flex: 1, marginLeft: 8 },
  weighStatus: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.greenLight, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  statusDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.greenPrimary, marginRight: 6 },
  statusText: { fontSize: Typography.size.xs, fontWeight: Typography.weight.bold, color: Colors.greenPrimary },
  scaleDisplay: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', backgroundColor: Colors.white, padding: 20, borderRadius: Radii.input, borderWidth: 2, borderColor: Colors.greenPrimary, marginBottom: 16 },
  scaleInput: { fontSize: 48, fontWeight: Typography.weight.bold, color: Colors.textPrimary, textAlign: 'center', minWidth: 120, letterSpacing: 2 },
  scaleUnit: { fontSize: Typography.size.xl, fontWeight: Typography.weight.bold, color: Colors.greenPrimary, marginLeft: 8, marginBottom: 8 },
  extraRow: { flexDirection: 'row' },
  inputGroup: { marginBottom: 16 },
  label: { fontSize: Typography.size.sm, fontWeight: Typography.weight.bold, color: Colors.textSecondary, marginBottom: 6 },
  input: { backgroundColor: Colors.white, borderWidth: 1, borderColor: Colors.border, borderRadius: Radii.input, padding: 12, fontSize: Typography.size.md },
  smallInput: { backgroundColor: Colors.white, borderWidth: 1, borderColor: Colors.border, borderRadius: Radii.input, padding: 12, fontSize: Typography.size.md, textAlign: 'center' },
  submitBtn: { flexDirection: 'row', backgroundColor: Colors.greenPrimary, padding: 16, borderRadius: Radii.button, alignItems: 'center', justifyContent: 'center' },
  submitBtnDisabled: { backgroundColor: '#A5D6A7' },
  submitBtnText: { color: Colors.white, fontSize: Typography.size.lg, fontWeight: Typography.weight.bold },
});
