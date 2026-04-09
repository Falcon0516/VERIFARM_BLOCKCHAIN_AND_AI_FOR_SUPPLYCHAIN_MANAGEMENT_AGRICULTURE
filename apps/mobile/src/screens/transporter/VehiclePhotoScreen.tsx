import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Camera, CameraView } from 'expo-camera';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function VehiclePhotoScreen({ navigation }: any) {
  // We already handle camera permissions in QRScanner usually, but assuming permission is granted here for simplicity.
  const [photo, setPhoto] = useState<any>(null);
  const cameraRef = useRef<CameraView>(null);

  const takePicture = async () => {
    if (cameraRef.current) {
      const pic = await cameraRef.current.takePictureAsync();
      setPhoto(pic);
    }
  };

  const submit = () => {
    // Upload logic here...
    alert('Pickup recorded successfully!');
    navigation.navigate('Home');
  };

  if (photo) {
    return (
      <SafeAreaView style={styles.container}>
        <Image source={{ uri: photo.uri }} style={styles.preview} />
        <View style={styles.actions}>
          <TouchableOpacity style={styles.retakeBtn} onPress={() => setPhoto(null)}>
            <Text style={styles.retakeText}>Retake</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.submitBtn} onPress={submit}>
            <Text style={styles.submitText}>Submit</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <CameraView style={styles.camera} ref={cameraRef}>
        <View style={styles.overlay}>
           <Text style={styles.overlayText}>Capture Vehicle Number Plate</Text>
        </View>
        <View style={styles.camActions}>
           <TouchableOpacity style={styles.captureBtn} onPress={takePicture}>
             <View style={styles.captureInner} />
           </TouchableOpacity>
        </View>
      </CameraView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  camera: { flex: 1 },
  overlay: { position: 'absolute', top: 40, width: '100%', alignItems: 'center' },
  overlayText: { color: '#FFF', fontSize: 18, fontWeight: 'bold', backgroundColor: 'rgba(0,0,0,0.5)', padding: 12, borderRadius: 8 },
  camActions: { position: 'absolute', bottom: 40, width: '100%', alignItems: 'center' },
  captureBtn: { width: 70, height: 70, borderRadius: 35, backgroundColor: 'rgba(255,255,255,0.3)', justifyContent: 'center', alignItems: 'center' },
  captureInner: { width: 60, height: 60, borderRadius: 30, backgroundColor: '#FFF' },
  preview: { flex: 1, resizeMode: 'cover' },
  actions: { flexDirection: 'row', padding: 24, justifyContent: 'space-between', backgroundColor: '#000' },
  retakeBtn: { padding: 16, flex: 1, alignItems: 'center' },
  submitBtn: { padding: 16, flex: 1, alignItems: 'center', backgroundColor: '#1B6B2F', borderRadius: 8 },
  retakeText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
  submitText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
});
