import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { logout } from '../../store/authSlice';
import * as SecureStore from 'expo-secure-store';
import { Colors, Typography, Radii, Shadows, RoleColors } from '../../theme';

export default function ProfileScreen() {
  const dispatch = useAppDispatch();
  const { user, role } = useAppSelector((state) => state.auth);
  const roleConfig = RoleColors[role || 'FARMER'];

  const handleLogout = async () => {
    await SecureStore.deleteItemAsync('userToken');
    await SecureStore.deleteItemAsync('userRole');
    dispatch(logout());
  };

  const infoRows = [
    { label: 'Role', value: role?.replace('_', ' ') || 'N/A', icon: 'person-circle' },
    { label: 'Entity ID', value: user?.entity_id || 'N/A', icon: 'finger-print' },
    { label: 'License / ID', value: user?.license_id || 'N/A', icon: 'card' },
    { label: 'District', value: user?.district || 'N/A', icon: 'location' },
    { label: 'Phone', value: user?.phone || 'N/A', icon: 'call' },
  ];

  if (user?.mandi_name) infoRows.push({ label: 'Mandi', value: user.mandi_name, icon: 'business' });
  if (user?.vehicle_number) infoRows.push({ label: 'Vehicle', value: user.vehicle_number, icon: 'car' });
  if (user?.fssai_number) infoRows.push({ label: 'FSSAI', value: user.fssai_number, icon: 'shield-checkmark' });
  if (user?.gst_number) infoRows.push({ label: 'GST', value: user.gst_number, icon: 'receipt' });

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Avatar + Name */}
        <View style={styles.profileHeader}>
          <View style={[styles.avatar, { backgroundColor: roleConfig.bg }]}>
            <Text style={styles.avatarEmoji}>{roleConfig.icon}</Text>
          </View>
          <Text style={styles.name}>{user?.name || 'VeriFarm User'}</Text>
          <View style={[styles.roleBadge, { backgroundColor: roleConfig.bg }]}>
            <Text style={[styles.roleText, { color: roleConfig.primary }]}>
              {role?.replace('_', ' ')}
            </Text>
          </View>
          {user?.trust_score !== undefined && (
            <View style={styles.trustRow}>
              <Ionicons name="star" size={16} color="#F4A21C" />
              <Text style={styles.trustText}>Trust Score: {user.trust_score}/10</Text>
            </View>
          )}
        </View>

        {/* Info Card */}
        <View style={styles.infoCard}>
          {infoRows.map((row, i) => (
            <View key={i} style={[styles.infoRow, i < infoRows.length - 1 && styles.infoRowBorder]}>
              <View style={styles.infoLeft}>
                <Ionicons name={row.icon as any} size={18} color={Colors.greenMuted} />
                <Text style={styles.infoLabel}>{row.label}</Text>
              </View>
              <Text style={styles.infoValue}>{row.value}</Text>
            </View>
          ))}
        </View>

        {/* Blockchain badge */}
        <View style={styles.blockchainCard}>
          <Ionicons name="cube" size={20} color={Colors.greenPrimary} />
          <View style={{ marginLeft: 12, flex: 1 }}>
            <Text style={styles.blockchainTitle}>Blockchain Verified</Text>
            <Text style={styles.blockchainSub}>Identity secured on Hyperledger Fabric</Text>
          </View>
          <Ionicons name="checkmark-circle" size={20} color={Colors.greenPrimary} />
        </View>

        {/* Logout */}
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={20} color={Colors.red} />
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>

        <Text style={styles.version}>VeriFarm v2.1 · Karnataka Agriculture Dept.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bgLight },
  scroll: { padding: 16, paddingBottom: 80 },
  profileHeader: { alignItems: 'center', marginBottom: 24, paddingTop: 12 },
  avatar: { width: 80, height: 80, borderRadius: 40, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  avatarEmoji: { fontSize: 36 },
  name: { fontSize: Typography.size.xxl, fontWeight: Typography.weight.bold, color: Colors.textPrimary },
  roleBadge: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: Radii.badge, marginTop: 8 },
  roleText: { fontSize: Typography.size.sm, fontWeight: Typography.weight.bold, textTransform: 'uppercase' },
  trustRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 },
  trustText: { fontSize: Typography.size.md, color: Colors.textSecondary, fontWeight: Typography.weight.semibold },
  infoCard: { backgroundColor: Colors.white, borderRadius: Radii.card, padding: 4, marginBottom: 16, ...Shadows.card },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 14 },
  infoRowBorder: { borderBottomWidth: 1, borderBottomColor: Colors.border },
  infoLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  infoLabel: { fontSize: Typography.size.md, color: Colors.textSecondary },
  infoValue: { fontSize: Typography.size.md, fontWeight: Typography.weight.semibold, color: Colors.textPrimary, maxWidth: '50%', textAlign: 'right' },
  blockchainCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.greenLight, padding: 16, borderRadius: Radii.card, marginBottom: 24, borderWidth: 1, borderColor: '#C8E6C9' },
  blockchainTitle: { fontSize: Typography.size.md, fontWeight: Typography.weight.bold, color: Colors.greenPrimary },
  blockchainSub: { fontSize: Typography.size.xs, color: Colors.greenMuted, marginTop: 2 },
  logoutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: Colors.redBg, padding: 16, borderRadius: Radii.button, borderWidth: 1, borderColor: '#FFCDD2' },
  logoutText: { fontSize: Typography.size.lg, fontWeight: Typography.weight.bold, color: Colors.red },
  version: { textAlign: 'center', fontSize: Typography.size.xs, color: Colors.greenFaint, marginTop: 24 },
});
