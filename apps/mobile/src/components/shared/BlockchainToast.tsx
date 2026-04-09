import React, { useEffect, useRef } from 'react';
import {Animated, StyleSheet, Text, View} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, Radii, Shadows } from '../../theme';

interface BlockchainToastProps {
  message: string;
  txHash?: string;
  visible: boolean;
  onHide: () => void;
  duration?: number;
}

export default function BlockchainToast({
  message,
  txHash,
  visible,
  onHide,
  duration = 3000,
}: BlockchainToastProps) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(-20)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.spring(translateY, {
          toValue: 0,
          friction: 6,
          useNativeDriver: true,
        }),
      ]).start(() => {
        setTimeout(() => {
          hideToast();
        }, duration);
      });
    }
  }, [visible]);

  const hideToast = () => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: -20,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start(() => {
      onHide();
    });
  };

  if (!visible) return null;

  return (
    <Animated.View
      style={[
        styles.container,
        {
          opacity,
          transform: [{ translateY }],
        },
      ]}
    >
      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <Ionicons name="cube" size={20} color={Colors.white} />
        </View>
        <View style={styles.textContainer}>
          <Text style={styles.message}>{message}</Text>
          {txHash && (
            <Text style={styles.hash}>TX: {txHash.substring(0, 12)}...</Text>
          )}
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 60,
    left: 16,
    right: 16,
    zIndex: 9999,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#37474F', // Dark Slate
    padding: 16,
    borderRadius: Radii.card,
    ...Shadows.card,
    borderWidth: 1,
    borderColor: '#455A64',
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.greenPrimary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  textContainer: {
    flex: 1,
  },
  message: {
    color: Colors.white,
    fontSize: Typography.size.md,
    fontWeight: Typography.weight.bold,
  },
  hash: {
    color: '#90A4AE',
    fontSize: Typography.size.xs,
    fontFamily: 'monospace',
    marginTop: 4,
  },
});
