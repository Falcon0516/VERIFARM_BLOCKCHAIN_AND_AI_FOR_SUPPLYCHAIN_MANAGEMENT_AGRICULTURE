import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Image, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import LanguagePicker from '../../components/common/LanguagePicker';

type LoginMethod = 'MOBILE' | 'AADHAAR' | 'LICENSE';

export default function LoginScreen({ navigation }: any) {
  const { t } = useTranslation();
  const [method, setMethod] = useState<LoginMethod>('MOBILE');
  const [inputValue, setInputValue] = useState('9999999999'); // Pre-filled for demo

  const handleSendOtp = () => {
    // Navigate to OTP screen with phone/aadhaar details
    if (method === 'MOBILE') {
      navigation.navigate('Otp', { phone: inputValue });
    } else if (method === 'AADHAAR') {
      navigation.navigate('AadhaarOtp', { uid: inputValue });
    } else {
      // License logic might be password based or OTP, assuming OTP for now
      navigation.navigate('Otp', { license: inputValue, isTrader: true });
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <LanguagePicker />
      </View>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.content}>
        <View style={styles.logoContainer}>
          <View style={styles.logoPlaceholder}>
            <Text style={styles.logoText}>VeriFarm</Text>
          </View>
          <Text style={styles.title}>{t('login.title')}</Text>
        </View>

        <View style={styles.tabsContainer}>
          <TouchableOpacity 
            style={[styles.tab, method === 'MOBILE' && styles.activeTab]} 
            onPress={() => setMethod('MOBILE')}
          >
            <Text style={[styles.tabText, method === 'MOBILE' && styles.activeTabText]}>{t('login.mobile_tab')}</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.tab, method === 'AADHAAR' && styles.activeTab]} 
            onPress={() => setMethod('AADHAAR')}
          >
            <Text style={[styles.tabText, method === 'AADHAAR' && styles.activeTabText]}>{t('login.aadhaar_tab')}</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.tab, method === 'LICENSE' && styles.activeTab]} 
            onPress={() => setMethod('LICENSE')}
          >
            <Text style={[styles.tabText, method === 'LICENSE' && styles.activeTabText]}>{t('login.license_tab')}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.inputContainer}>
          {method === 'MOBILE' && (
            <TextInput
              style={styles.input}
              placeholder="Enter 10-digit Mobile Number"
              keyboardType="phone-pad"
              maxLength={10}
              value={inputValue}
              onChangeText={setInputValue}
            />
          )}
          {method === 'AADHAAR' && (
            <TextInput
              style={styles.input}
              placeholder="Enter 12-digit Aadhaar Number"
              keyboardType="number-pad"
              maxLength={12}
              value={inputValue}
              onChangeText={setInputValue}
            />
          )}
          {method === 'LICENSE' && (
            <>
              <TextInput
                style={styles.input}
                placeholder="Enter Trader License / GST"
                autoCapitalize="characters"
                value={inputValue}
                onChangeText={setInputValue}
              />
              <Text style={styles.hint}>Traders: Use your Mandi Board License Number or GSTIN</Text>
            </>
          )}

          <TouchableOpacity 
            style={[styles.button, !inputValue && styles.buttonDisabled]} 
            onPress={handleSendOtp}
            disabled={!inputValue}
          >
            <Text style={styles.buttonText}>{t('login.send_otp')}</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F0',
  },
  header: {
    alignItems: 'flex-end',
    padding: 16,
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 48,
  },
  logoPlaceholder: {
    width: 100,
    height: 100,
    backgroundColor: '#1B6B2F',
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  logoText: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  tabsContainer: {
    flexDirection: 'row',
    marginBottom: 24,
    backgroundColor: '#EAEAEA',
    borderRadius: 8,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 6,
  },
  activeTab: {
    backgroundColor: '#FFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  tabText: {
    color: '#666',
    fontWeight: '600',
  },
  activeTabText: {
    color: '#1B6B2F',
  },
  inputContainer: {
    backgroundColor: '#FFF',
    padding: 24,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    padding: 16,
    fontSize: 16,
    marginBottom: 16,
    backgroundColor: '#FAFAFA',
  },
  hint: {
    fontSize: 12,
    color: '#546E7A',
    marginBottom: 16,
    textAlign: 'center',
  },
  button: {
    backgroundColor: '#1B6B2F',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonDisabled: {
    backgroundColor: '#A5D6A7',
  },
  buttonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
