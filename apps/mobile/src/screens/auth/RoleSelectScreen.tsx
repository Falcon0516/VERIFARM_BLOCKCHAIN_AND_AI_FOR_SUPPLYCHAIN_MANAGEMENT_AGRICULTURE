import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppDispatch } from '../../store/hooks';
import { setCredentials } from '../../store/authSlice';
import * as SecureStore from 'expo-secure-store';
import { Colors, Typography, Radii, Shadows, RoleColors } from '../../theme';
import { MockDataService, DemoUser, UserRole } from '../../services/mockDataService';

const ROLE_DISPLAY: Record<UserRole, { title: string; subtitle: string }> = {
  FARMER: { title: 'Farmer', subtitle: 'Farmer Passport' },
  OPERATOR: { title: 'Mandi Operator', subtitle: 'APMC / Mandi License' },
  TRADER: { title: 'Trader / Middleman', subtitle: 'GST / Trade License' },
  TRANSPORTER: { title: 'Transporter', subtitle: 'Vehicle / Permit No.' },
  PROCESSOR: { title: 'Processor / Mill', subtitle: 'FSSAI / Mill Reg No.' },
  RETAILER: { title: 'Retailer', subtitle: 'Shop / Retail License' },
  QC_INSPECTOR: { title: 'Quality Inspector', subtitle: 'FSSAI Inspector ID' },
  GOVERNMENT: { title: 'Government Officer', subtitle: 'Govt. Officer ID' },
};

export default function RoleSelectScreen({ route }: any) {
  const dispatch = useAppDispatch();
  const { phone } = route?.params || {};

  // Get ALL demo users for demo mode — show all roles for selection
  const allUsers = MockDataService.getAllDemoUsers();

  const handleSelectRole = async (user: DemoUser) => {
    const token = `vf_demo_${user.role}_${Date.now()}`;

    await SecureStore.setItemAsync('userToken', token);
    await SecureStore.setItemAsync('userRole', user.role);

    dispatch(
      setCredentials({
        token,
        role: user.role as any,
        user: {
          phone: user.phone,
          name: user.name,
          entity_id: user.entity_id,
          license_id: user.license_id,
          district: user.district,
          mandi_name: user.mandi_name,
          vehicle_number: user.vehicle_number,
          fssai_number: user.fssai_number,
          gst_number: user.gst_number,
          trust_score: user.trust_score,
        },
      })
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>Select Your Role</Text>
        <Text style={styles.subtitle}>
          Choose a role to continue. In production, only your assigned roles would appear.
        </Text>

        {allUsers.map((user) => {
          const roleConfig = RoleColors[user.role] || RoleColors.FARMER;
          const display = ROLE_DISPLAY[user.role] || { title: user.role, subtitle: '' };

          return (
            <TouchableOpacity
              key={user.role}
              style={[styles.roleCard, { borderLeftColor: roleConfig.primary }]}
              onPress={() => handleSelectRole(user)}
              activeOpacity={0.7}
            >
              <View style={[styles.iconCircle, { backgroundColor: roleConfig.bg }]}>
                <Text style={styles.iconText}>{roleConfig.icon}</Text>
              </View>
              <View style={styles.roleInfo}>
                <Text style={[styles.roleName, { color: roleConfig.primary }]}>
                  {display.title}
                </Text>
                <Text style={styles.roleSubtitle}>{display.subtitle}</Text>
                <Text style={styles.roleUser}>{user.name}</Text>
              </View>
              <View style={[styles.arrow, { backgroundColor: roleConfig.bg }]}>
                <Text style={{ color: roleConfig.primary, fontWeight: '700', fontSize: 16 }}>→</Text>
              </View>
            </TouchableOpacity>
          );
        })}

        <View style={styles.demoNote}>
          <Text style={styles.demoNoteText}>
            🔑 Demo Mode: OTP = any 6 digits{'\n'}
            All roles pre-loaded with pipeline data
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bgLight,
  },
  scroll: {
    padding: 20,
    paddingBottom: 40,
  },
  title: {
    fontSize: Typography.size.xxl,
    fontWeight: Typography.weight.bold,
    color: Colors.textPrimary,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: Typography.size.md,
    color: Colors.textSecondary,
    marginBottom: 24,
    lineHeight: 20,
  },
  roleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: Radii.card,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    ...Shadows.card,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  iconText: {
    fontSize: 24,
  },
  roleInfo: {
    flex: 1,
  },
  roleName: {
    fontSize: Typography.size.lg,
    fontWeight: Typography.weight.bold,
  },
  roleSubtitle: {
    fontSize: Typography.size.sm,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  roleUser: {
    fontSize: Typography.size.xs,
    color: Colors.greenMuted,
    marginTop: 4,
    fontStyle: 'italic',
  },
  arrow: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  demoNote: {
    marginTop: 16,
    padding: 16,
    backgroundColor: Colors.amberBg,
    borderRadius: Radii.card,
    borderWidth: 1,
    borderColor: '#FFE0B2',
  },
  demoNoteText: {
    fontSize: Typography.size.sm,
    color: '#E65100',
    textAlign: 'center',
    lineHeight: 20,
  },
});
