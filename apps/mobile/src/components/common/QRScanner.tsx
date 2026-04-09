import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useCameraPermissions, CameraView } from 'expo-camera';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, Radii } from '../../theme';

interface QRScannerProps {
  onScan: (data: string) => void;
  title?: string;
  subtitle?: string;
}

export default function QRScanner({ onScan, title = 'Scan QR Code', subtitle = 'Align QR within frame' }: QRScannerProps) {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);

  useEffect(() => {
    if (!permission?.granted && permission?.canAskAgain) {
      requestPermission();
    }
  }, [permission]);

  const handleBarcodeScanned = ({ data }: { data: string }) => {
    if (!scanned) {
      setScanned(true);
      onScan(data);
    }
  };

  const handleDemoScan = () => {
    setScanned(true);
    // Simulating scanning a batch token for demo purposes
    onScan('RAGI-TK-2026-001');
  };

  if (!permission) {
    return <View style={styles.centered} />;
  }

  if (!permission.granted) {
    return (
      <View style={styles.centered}>
        <Ionicons name="camera-outline" size={48} color={Colors.red} style={{ marginBottom: 16 }} />
        <Text style={styles.permissionText}>Camera access restricted</Text>
        <TouchableOpacity style={styles.demoBtn} onPress={handleDemoScan}>
          <Text style={styles.demoBtnText}>Use Demo Scan Instead</Text>
        </TouchableOpacity>
        <TouchableOpacity style={{ marginTop: 24 }} onPress={requestPermission}>
          <Text style={{ color: Colors.blue }}>Grant Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView
        style={StyleSheet.absoluteFillObject}
        barcodeScannerSettings={{
          barcodeTypes: ['qr'],
        }}
        onBarcodeScanned={scanned ? undefined : handleBarcodeScanned}
      >
        <View style={styles.overlay}>
          <View style={styles.header}>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.subtitle}>{subtitle}</Text>
          </View>
          
          <View style={styles.scanBox}>
            <View style={[styles.corner, styles.tl]} />
            <View style={[styles.corner, styles.tr]} />
            <View style={[styles.corner, styles.bl]} />
            <View style={[styles.corner, styles.br]} />
            <View style={styles.scanLine} />
          </View>

          <View style={styles.footer}>
            <TouchableOpacity style={styles.demoBtn} onPress={handleDemoScan}>
              <Ionicons name="phone-portrait-outline" size={20} color={Colors.white} />
              <Text style={styles.demoBtnText}>Simulator Demo Scan</Text>
            </TouchableOpacity>

            {scanned && (
              <TouchableOpacity
                style={styles.rescanBtn}
                onPress={() => setScanned(false)}
              >
                <Text style={styles.rescanText}>Tap to Scan Again</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </CameraView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bgDark,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.bgDark,
    padding: 24,
  },
  permissionText: {
    color: Colors.white,
    fontSize: Typography.size.lg,
    marginBottom: 24,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  header: {
    marginTop: 80,
    alignItems: 'center',
  },
  title: {
    color: '#FFF',
    fontSize: Typography.size.xl,
    fontWeight: Typography.weight.bold,
    marginBottom: 8,
  },
  subtitle: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: Typography.size.md,
  },
  scanBox: {
    width: 250,
    height: 250,
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
  },
  corner: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderColor: Colors.greenPrimary,
  },
  tl: { top: 0, left: 0, borderTopWidth: 4, borderLeftWidth: 4, borderTopLeftRadius: 16 },
  tr: { top: 0, right: 0, borderTopWidth: 4, borderRightWidth: 4, borderTopRightRadius: 16 },
  bl: { bottom: 0, left: 0, borderBottomWidth: 4, borderLeftWidth: 4, borderBottomLeftRadius: 16 },
  br: { bottom: 0, right: 0, borderBottomWidth: 4, borderRightWidth: 4, borderBottomRightRadius: 16 },
  scanLine: {
    width: '100%',
    height: 2,
    backgroundColor: Colors.greenPrimary,
    shadowColor: Colors.greenPrimary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 10,
    elevation: 4,
  },
  footer: {
    paddingBottom: 60,
    alignItems: 'center',
    gap: 16,
  },
  demoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: Radii.button,
    gap: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  demoBtnText: {
    color: Colors.white,
    fontWeight: Typography.weight.bold,
    fontSize: Typography.size.md,
  },
  rescanBtn: {
    padding: 16,
  },
  rescanText: {
    color: Colors.greenPrimary,
    fontWeight: Typography.weight.bold,
  },
});
