import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, Easing } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Typography } from '../../theme';

export default function SplashScreen({ navigation }: any) {
  const loadingWidth = useRef(new Animated.Value(0)).current;
  const fadeIn = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Fade in
    Animated.timing(fadeIn, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();

    // Loading bar
    Animated.timing(loadingWidth, {
      toValue: 1,
      duration: 2500,
      easing: Easing.inOut(Easing.ease),
      useNativeDriver: false,
    }).start();

    // Pulse animation for the leaf
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.1,
          duration: 1500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safe}>
        <Animated.View style={[styles.content, { opacity: fadeIn }]}>
          {/* Logo */}
          <Animated.View style={[styles.logoCircle, { transform: [{ scale: pulseAnim }] }]}>
            <Text style={styles.leafIcon}>🌿</Text>
          </Animated.View>

          <Text style={styles.title}>VeriFarm</Text>
          <Text style={styles.subtitle}>AgriChain · Field App</Text>

          {/* Loading Bar */}
          <View style={styles.loadingTrack}>
            <Animated.View
              style={[
                styles.loadingFill,
                {
                  width: loadingWidth.interpolate({
                    inputRange: [0, 1],
                    outputRange: ['0%', '100%'],
                  }),
                },
              ]}
            />
          </View>

          {/* Get Started */}
          <TouchableOpacity
            style={styles.button}
            onPress={() => navigation.navigate('Login')}
            activeOpacity={0.8}
          >
            <Text style={styles.buttonText}>Get Started</Text>
          </TouchableOpacity>
        </Animated.View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>Karnataka Agriculture Dept. · v2.1</Text>
          <View style={styles.poweredRow}>
            <Text style={styles.poweredText}>Powered by </Text>
            <Text style={styles.fabricText}>Hyperledger Fabric</Text>
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bgDark,
  },
  safe: {
    flex: 1,
    justifyContent: 'space-between',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  logoCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(27, 107, 47, 0.3)',
    borderWidth: 2,
    borderColor: Colors.greenPrimary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  leafIcon: {
    fontSize: 52,
  },
  title: {
    fontSize: 42,
    fontWeight: Typography.weight.extrabold,
    color: Colors.white,
    letterSpacing: 2,
  },
  subtitle: {
    fontSize: Typography.size.lg,
    color: Colors.greenFaint,
    marginTop: 8,
    letterSpacing: 4,
    textTransform: 'uppercase',
  },
  loadingTrack: {
    width: '80%',
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 2,
    marginTop: 48,
    overflow: 'hidden',
  },
  loadingFill: {
    height: '100%',
    backgroundColor: Colors.greenMid,
    borderRadius: 2,
  },
  button: {
    marginTop: 40,
    backgroundColor: Colors.greenPrimary,
    paddingVertical: 16,
    paddingHorizontal: 48,
    borderRadius: 14,
  },
  buttonText: {
    color: Colors.white,
    fontSize: Typography.size.xl,
    fontWeight: Typography.weight.bold,
  },
  footer: {
    alignItems: 'center',
    paddingBottom: 24,
  },
  footerText: {
    color: Colors.greenFaint,
    fontSize: Typography.size.sm,
  },
  poweredRow: {
    flexDirection: 'row',
    marginTop: 4,
  },
  poweredText: {
    color: 'rgba(255,255,255,0.3)',
    fontSize: Typography.size.xs,
  },
  fabricText: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: Typography.size.xs,
    fontWeight: Typography.weight.bold,
  },
});
