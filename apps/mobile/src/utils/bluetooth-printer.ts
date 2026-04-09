// Legacy support for Bluetooth ESC/POS printers
// NOTE: react-native-bluetooth-escpos-printer requires native modules and won't work in Expo Go.
// This is a stub wrapper to prevent crashes during Expo Go testing.

let BluetoothManager: any = null;
let BluetoothEscposPrinter: any = null;

try {
  const BleEscpos = require('react-native-bluetooth-escpos-printer');
  BluetoothManager = BleEscpos.BluetoothManager;
  BluetoothEscposPrinter = BleEscpos.BluetoothEscposPrinter;
} catch (e) {
  console.warn('Bluetooth printer native module not available. Mocking for dev.');
  BluetoothManager = {
    enableBluetooth: async () => [],
    scanDevices: async () => {},
    stopScan: async () => {},
    connect: async () => true,
  };
  BluetoothEscposPrinter = {
    printQRCode: async () => {},
    printText: async () => {},
  };
}

export const printLabel = async (qrData: string, text: string) => {
  try {
    await BluetoothEscposPrinter.printQRCode(qrData, 300, 1);
    await BluetoothEscposPrinter.printText(`\r\n${text}\r\n`, {});
    return true;
  } catch (e) {
    console.error('Failed to print', e);
    return false;
  }
};

export { BluetoothManager };
