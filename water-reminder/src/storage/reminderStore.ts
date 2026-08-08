import AsyncStorage from "@react-native-async-storage/async-storage";

const STORAGE_KEY = 'water-reminder:active-reminder';

export type StoredReminder = {
    intervalSeconds : number;
    notificationId : string
}

export async function saveActiveReminder(reminder:StoredReminder):Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEY,JSON.stringify(reminder));
    console.log('[Store] Saved active reminder:', reminder);
}

export async function getActiveReminder():Promise<StoredReminder | null> {
    const raw =await AsyncStorage.getItem(STORAGE_KEY);

    if(!raw) return null;

    try{
        return JSON.parse(raw) as StoredReminder;
    }catch(err){
        console.warn('[Store] Corrupted reminder data, clearing:', err);
        await clearActiveReminder();
        return null;
    }
}

export async function clearActiveReminder():Promise<void> {
    await AsyncStorage.removeItem(STORAGE_KEY);
    console.log('[Store] Cleared active reminder');
}