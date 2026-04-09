import { database } from './database'
import { store } from '../store/store'
import { setOfflineStatus, setPendingSyncCount, decrementSyncCount } from '../store/offlineSlice'
import NetInfo from '@react-native-community/netinfo';
import axios from 'axios';

class SyncService {
  private isProcessing = false;

  constructor() {
    NetInfo.addEventListener(state => {
      const isOffline = !state.isConnected;
      store.dispatch(setOfflineStatus(isOffline));
      if (!isOffline) {
        this.processQueue();
      }
    });
  }

  async queueRequest(endpoint: string, method: string, payload: any) {
    // Mock queueing directly to Redux for this implementation (WatermelonDB models omitted for brevity)
    // Conceptually we insert a row into `sync_queue` table here.
    const isOffline = store.getState().offline.isOffline;
    if (isOffline) {
      console.log('Offline. Queuing request:', endpoint);
      // await database.write(async () => { ...insert... })
      store.dispatch({ type: 'offline/incrementSyncCount' });
      return { success: true, queued: true };
    } else {
      // Execute immediately if online
      return this.executeRequest(endpoint, method, payload);
    }
  }

  async processQueue() {
    if (this.isProcessing) return;
    this.isProcessing = true;

    try {
       // Mock retrieving queued items
       // const queuedItems = await database.get('sync_queue').query().fetch();
       const pendingCount = store.getState().offline.pendingSyncCount;
       if (pendingCount > 0) {
         console.log(`Processing ${pendingCount} queued items...`);
         // Simulate successful sync
         setTimeout(() => {
           store.dispatch(setPendingSyncCount(0));
           console.log('Queue processed successfully.');
         }, 2000);
       }
    } catch (e) {
      console.error('Queue processing failed', e);
    } finally {
      this.isProcessing = false;
    }
  }

  private async executeRequest(endpoint: string, method: string, payload: any) {
     try {
       const token = store.getState().auth.token;
       const res = await axios({
         url: `https://api.verifarm.in/api/v1${endpoint}`,
         method,
         data: payload,
         headers: {
           Authorization: `Bearer ${token}`
         }
       });
       return { success: true, data: res.data };
     } catch (e) {
       console.error('API request failed:', e);
       // Re-queue if network error
       return { success: false, error: e };
     }
  }
}

export const syncService = new SyncService();
