import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Animated, Easing } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { Colors, Typography, Radii } from '../../theme';
import { MockDataService } from '../../services/mockDataService';

export default function OtpScreen({ route, navigation }: any) {
  const { t } = useTranslation();
  const { phone, isTrader, license } = route.params || {};

  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const inputs = useRef<TextInput[]>([]);
  const [timer, setTimer] = useState(60);
  const [error, setError] = useState('');
  const shakeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let interval: any;
    if (timer > 0) {
      interval = setInterval(() => setTimer((t) => t - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [timer]);

  const handleChange = (text: string, index: number) => {
    const newOtp = [...otp];
    newOtp[index] = text;
    setOtp(newOtp);
    setError('');

    if (text && index < 5) {
      inputs.current[index + 1].focus();
    }
  };

  const handleBackspace = (text: string, index: number) => {
    if (!text && index > 0) {
      inputs.current[index - 1].focus();
    }
  };

  const handleVerify = async () => {
    const otpValue = otp.join('');
    if (otpValue.length === 6) {
      const valid = MockDataService.verifyOtp(phone || license, otpValue);
      if (valid) {
        // Navigate to role selection
        navigation.navigate('RoleSelect', { phone: phone || license });
      } else {
        setError('Invalid OTP. Try any 6 digits.');
        // Shake animation
        Animated.sequence([
          Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
          Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: true }),
          Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
          Animated.timing(shakeAnim, { toValue: 0, duration: 50, useNativeDriver: true }),
        ]).start();
      }
    }
  };

  const displayTarget = phone || license || 'XXXXXXXXXX';

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        {/* Back button */}
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>

        <View style={styles.headerSection}>
          <Text style={styles.title}>Verify OTP</Text>
          <Text style={styles.subtitle}>
            Enter the 6-digit code sent to{'\n'}
            <Text style={styles.phoneHighlight}>{displayTarget}</Text>
          </Text>
        </View>

        <Animated.View style={[styles.otpContainer, { transform: [{ translateX: shakeAnim }] }]}>
          {otp.map((digit, index) => (
            <TextInput
              key={index}
              ref={(ref) => (inputs.current[index] = ref as TextInput)}
              style={[
                styles.otpInput,
                digit ? styles.otpInputFilled : {},
                error ? styles.otpInputError : {},
              ]}
              keyboardType="number-pad"
              maxLength={1}
              value={digit}
              onChangeText={(text) => handleChange(text, index)}
              onKeyPress={({ nativeEvent }) => {
                if (nativeEvent.key === 'Backspace') {
                  handleBackspace(digit, index);
                }
              }}
            />
          ))}
        </Animated.View>

        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        {/* Demo hint */}
        <View style={styles.demoHint}>
          <Text style={styles.demoHintText}>💡 Demo: Enter any 6 digits (e.g., 123456)</Text>
        </View>

        <TouchableOpacity
          style={[styles.button, otp.join('').length < 6 && styles.buttonDisabled]}
          onPress={handleVerify}
          disabled={otp.join('').length < 6}
          activeOpacity={0.8}
        >
          <Text style={styles.buttonText}>Verify & Continue</Text>
        </TouchableOpacity>

        <View style={styles.resendContainer}>
          {timer > 0 ? (
            <Text style={styles.timerText}>Resend OTP in {timer}s</Text>
          ) : (
            <TouchableOpacity onPress={() => setTimer(60)}>
              <Text style={styles.resendText}>Resend OTP</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bgLight,
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
  },
  backBtn: {
    position: 'absolute',
    top: 16,
    left: 24,
  },
  backText: {
    fontSize: Typography.size.lg,
    color: Colors.greenPrimary,
    fontWeight: Typography.weight.semibold,
  },
  headerSection: {
    marginBottom: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: Typography.weight.bold,
    color: Colors.textPrimary,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: Typography.size.lg,
    color: Colors.textSecondary,
    lineHeight: 24,
  },
  phoneHighlight: {
    color: Colors.greenPrimary,
    fontWeight: Typography.weight.bold,
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  otpInput: {
    width: 50,
    height: 60,
    borderWidth: 2,
    borderColor: Colors.border,
    borderRadius: Radii.input,
    backgroundColor: Colors.white,
    fontSize: 24,
    textAlign: 'center',
    fontWeight: Typography.weight.bold,
    color: Colors.textPrimary,
  },
  otpInputFilled: {
    borderColor: Colors.greenPrimary,
    backgroundColor: Colors.greenLight,
  },
  otpInputError: {
    borderColor: Colors.red,
    backgroundColor: Colors.redBg,
  },
  errorText: {
    color: Colors.red,
    fontSize: Typography.size.sm,
    textAlign: 'center',
    marginBottom: 16,
    fontWeight: Typography.weight.semibold,
  },
  demoHint: {
    backgroundColor: Colors.amberBg,
    padding: 12,
    borderRadius: Radii.input,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#FFE0B2',
  },
  demoHintText: {
    fontSize: Typography.size.sm,
    color: '#E65100',
    textAlign: 'center',
  },
  button: {
    backgroundColor: Colors.greenPrimary,
    padding: 16,
    borderRadius: Radii.button,
    alignItems: 'center',
  },
  buttonDisabled: {
    backgroundColor: '#A5D6A7',
  },
  buttonText: {
    color: Colors.white,
    fontSize: Typography.size.lg,
    fontWeight: Typography.weight.bold,
  },
  resendContainer: {
    marginTop: 24,
    alignItems: 'center',
  },
  timerText: {
    color: Colors.textSecondary,
  },
  resendText: {
    color: Colors.greenPrimary,
    fontWeight: Typography.weight.bold,
  },
});
