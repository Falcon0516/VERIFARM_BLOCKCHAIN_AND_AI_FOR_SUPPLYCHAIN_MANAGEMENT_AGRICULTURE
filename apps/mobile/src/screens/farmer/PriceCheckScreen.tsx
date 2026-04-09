import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, Radii, Shadows } from '../../theme';
import { MockDataService } from '../../services/mockDataService';

export default function PriceCheckScreen({ navigation }: any) {
  const [search, setSearch] = useState('');
  const mspRates = MockDataService.getMSPRates();
  const mandiRates = MockDataService.getMandiPrices();

  // Combine MSP and Mandi data
  const combinedData = mspRates.map(msp => {
    const mandi = mandiRates.find(m => m.crop === msp.crop);
    return {
      crop: msp.crop,
      msp: msp.price,
      mandiMax: mandi ? mandi.max_price : msp.price * 1.05,
      mandiMin: mandi ? mandi.min_price : msp.price * 0.95,
      isUp: mandi ? mandi.max_price > msp.price : true,
    };
  }).filter(item => item.crop.toLowerCase().includes(search.toLowerCase()));

  const renderItem = ({ item }: any) => {
    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.cropName}>{item.crop}</Text>
          <View style={[styles.trendBadge, { backgroundColor: item.isUp ? Colors.greenLight : Colors.redBg }]}>
            <Ionicons name={item.isUp ? 'trending-up' : 'trending-down'} size={14} color={item.isUp ? Colors.greenPrimary : Colors.red} />
            <Text style={[styles.trendText, { color: item.isUp ? Colors.greenPrimary : Colors.red }]}>
              {item.isUp ? 'Above MSP' : 'Below MSP'}
            </Text>
          </View>
        </View>
        
        <View style={styles.priceRow}>
          <View style={styles.priceCol}>
            <Text style={styles.priceLabel}>Govt MSP</Text>
            <Text style={styles.priceValueBold}>₹{item.msp.toLocaleString()}</Text>
            <Text style={styles.priceUnit}>per quintal</Text>
          </View>
          <View style={styles.divider} />
          <View style={[styles.priceCol, { alignItems: 'flex-end' }]}>
            <Text style={styles.priceLabel}>Mandi Range</Text>
            <Text style={styles.priceValue}>₹{item.mandiMin} - ₹{item.mandiMax}</Text>
            <Text style={[styles.priceUnit, { color: Colors.textSecondary }]}>Live Estimates</Text>
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={Colors.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Agri Prices (CACP)</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.searchBox}>
          <Ionicons name="search" size={20} color={Colors.textSecondary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search crop (e.g., Ragi, Tomato)"
            value={search}
            onChangeText={setSearch}
            placeholderTextColor={Colors.textSecondary}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Ionicons name="close-circle" size={20} color={Colors.textSecondary} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <FlatList
        data={combinedData}
        keyExtractor={(item) => item.crop}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bgLight },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, backgroundColor: Colors.greenPrimary },
  backBtn: { padding: 4 },
  headerTitle: { fontSize: Typography.size.xl, fontWeight: Typography.weight.bold, color: Colors.white },
  searchContainer: { backgroundColor: Colors.greenPrimary, paddingHorizontal: 16, paddingBottom: 16 },
  searchBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.white, borderRadius: Radii.input, paddingHorizontal: 12, height: 48 },
  searchInput: { flex: 1, marginLeft: 8, fontSize: Typography.size.md, color: Colors.textPrimary },
  list: { padding: 16, paddingBottom: 40 },
  card: { backgroundColor: Colors.white, borderRadius: Radii.card, padding: 16, marginBottom: 12, ...Shadows.card },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  cropName: { fontSize: Typography.size.lg, fontWeight: Typography.weight.bold, color: Colors.textPrimary },
  trendBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 4, borderRadius: Radii.badge, gap: 4 },
  trendText: { fontSize: Typography.size.xs, fontWeight: Typography.weight.bold },
  priceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#F8F9FA', padding: 12, borderRadius: Radii.input },
  priceCol: { flex: 1 },
  divider: { width: 1, height: '80%', backgroundColor: Colors.border, marginHorizontal: 12 },
  priceLabel: { fontSize: Typography.size.xs, color: Colors.textSecondary, marginBottom: 4 },
  priceValueBold: { fontSize: Typography.size.lg, fontWeight: Typography.weight.bold, color: Colors.greenPrimary },
  priceValue: { fontSize: Typography.size.md, fontWeight: Typography.weight.bold, color: Colors.textPrimary },
  priceUnit: { fontSize: 10, color: Colors.greenMuted, marginTop: 2 },
});
