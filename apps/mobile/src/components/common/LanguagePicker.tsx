import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';

interface LanguagePickerProps {
  color?: string;
}

export default function LanguagePicker({ color = '#1B6B2F' }: LanguagePickerProps) {
  const { i18n } = useTranslation();
  const [modalVisible, setModalVisible] = React.useState(false);

  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng);
    setModalVisible(false);
  };

  const getLangName = (code: string) => {
    switch (code) {
      case 'kn': return 'ಕನ್ನಡ';
      case 'hi': return 'हिंदी';
      default: return 'English';
    }
  };

  return (
    <>
      <TouchableOpacity style={styles.button} onPress={() => setModalVisible(true)}>
        <Ionicons name="language" size={20} color={color} style={styles.icon} />
        <Text style={[styles.text, { color }]}>{getLangName(i18n.language)}</Text>
      </TouchableOpacity>
      
      <Modal visible={modalVisible} transparent animationType="fade">
        <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setModalVisible(false)}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Choose Language</Text>
            <TouchableOpacity style={styles.optionBtn} onPress={() => changeLanguage('kn')}>
              <Text style={styles.optionText}>ಕನ್ನಡ (Kannada)</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.optionBtn} onPress={() => changeLanguage('hi')}>
              <Text style={styles.optionText}>हिंदी (Hindi)</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.optionBtn} onPress={() => changeLanguage('en')}>
              <Text style={styles.optionText}>English</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
  },
  icon: {
    marginRight: 4,
  },
  text: {
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 24,
    width: '80%',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#333',
  },
  optionBtn: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  optionText: {
    fontSize: 16,
    color: '#1B6B2F',
  },
});
