import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Button, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { checkNotificationPermission, requestNotificationPermission } from '../src/notifications/permissions';
import { cancelRepeatingReminder, listScheduledNotifications, reconcileActiveReminder, scheduleRepeatingReminder } from '../src/notifications/scheduler';
import { SafeAreaView } from 'react-native-safe-area-context';


const INTERVAL_OPTIONS = [
  { label: '30 min', seconds: 30 * 60 },
  { label: '1 hour', seconds: 60 * 60 },
  { label: '2 hours', seconds: 2 * 60 * 60 },
  { label: '3 hours', seconds: 3 * 60 * 60 },
];

type ScreenState = {
  loading : boolean;
  permissionGranted : boolean;
  canAskAgain : boolean;
  activeIntervalSeconds : number | null;
  selectIntervalSeconds : number;
}

export default function App() {

  const [state,setState] = useState<ScreenState>({
    loading : true,
    permissionGranted: false,
    canAskAgain: true,
    activeIntervalSeconds : null,
    selectIntervalSeconds : INTERVAL_OPTIONS[0].seconds
  })

  const loadInitialState = useCallback(async () => {
    const [permission,activeReminder] = await Promise.all([
      checkNotificationPermission(),
      reconcileActiveReminder()
    ])

    setState((prev) => ({
      ...prev,
      loading : false,
      permissionGranted : permission.granted,
      canAskAgain : permission.canAskAgain,
      activeIntervalSeconds:activeReminder?.intervalSeconds ?? null,
      selectIntervalSeconds : activeReminder?.intervalSeconds ?? prev.selectIntervalSeconds
    }))
  },[])

  useEffect(()=>{
    requestNotificationPermission().then((result)=>{
      console.log('[Permissions]', result);
    })
  },[])

  useEffect(() => {
    loadInitialState();
  },[loadInitialState]);


  const handleStart = async () => {
    const permission = await checkNotificationPermission();

    if(!permission.granted){
      if(!permission.canAskAgain){
        setState((prev) => ({...prev,permissionGranted : false,canAskAgain : false}));
        return;
      }

      const result = await requestNotificationPermission();
      setState((prev) => ({
        ...prev,
        permissionGranted : result.granted,
        canAskAgain : result.canAskAgain
      }));

      if(!result.granted) return;
    }

    await scheduleRepeatingReminder(state.selectIntervalSeconds);

    setState((prev)=>({
      ...prev,
      permissionGranted : true,
      activeIntervalSeconds : prev.selectIntervalSeconds
    }))
  };

  const handleStop = async () => {
    await cancelRepeatingReminder();
    setState((prev) => ({
      ...prev,
      activeIntervalSeconds : null
    }))
  }

  if(state.loading){
    return 
    <SafeAreaView>
      <ActivityIndicator size="large" />
    </SafeAreaView>
  }

  const isActive = state.activeIntervalSeconds !== null;

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.emoji}>💧</Text>
      <Text style={styles.title}>Water Reminder</Text>

      <View style={styles.statusBadge}>
        <View style={[styles.dot, isActive ? styles.dotActive : styles.dotInactive]} />
        <Text style={styles.statusText}>
          {isActive
            ? `Active — every ${formatInterval(state.activeIntervalSeconds!)}`
            : 'No reminder set'}
        </Text>
      </View>

      {!state.permissionGranted && !state.canAskAgain && (
        <View style={styles.warningBox}>
          <Text style={styles.warningText}>
            Notifications are blocked for this app. Enable them in Settings
            to receive reminders.
          </Text>
          <Pressable onPress={() => Linking.openSettings()} style={styles.settingsButton}>
            <Text style={styles.settingsButtonText}>Open Settings</Text>
          </Pressable>
        </View>
      )}

      <Text style={styles.sectionLabel}>Remind me every</Text>
      <View style={styles.optionsRow}>
        {INTERVAL_OPTIONS.map((opt) => {
          const selected = state.selectIntervalSeconds === opt.seconds;
          return (
            <Pressable
              key={opt.seconds}
              onPress={() =>
                setState((prev) => ({ ...prev, selectIntervalSeconds: opt.seconds }))
              }
              style={[styles.optionChip, selected && styles.optionChipSelected]}
              // Disabling selection changes while a DIFFERENT interval is
              // active avoids a confusing state: selecting a new interval
              // doesn't reschedule anything by itself — the user must
              // press Start again. We keep it simple by always allowing
              // selection, and let Start be the explicit "apply" action.
            >
              <Text style={selected ? styles.optionTextSelected : styles.optionText}>
                {opt.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Pressable
        onPress={isActive ? handleStop : handleStart}
        style={[styles.actionButton, isActive && styles.actionButtonStop]}
      >
        <Text style={styles.actionButtonText}>
          {isActive ? 'Stop Reminders' : 'Start Reminders'}
        </Text>
      </Pressable>
    </SafeAreaView>
  );
}

function formatInterval(seconds: number): string {
  const match = INTERVAL_OPTIONS.find((o) => o.seconds === seconds);
  return match?.label ?? `${Math.round(seconds / 60)} min`;
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', paddingTop: 60, paddingHorizontal: 24, gap: 16 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emoji: { fontSize: 48 },
  title: { fontSize: 24, fontWeight: '700' },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 14,
    backgroundColor: '#F1F5F9',
    borderRadius: 20,
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  dotActive: { backgroundColor: '#22C55E' },
  dotInactive: { backgroundColor: '#94A3B8' },
  statusText: { fontSize: 14, color: '#334155' },
  warningBox: {
    backgroundColor: '#FEF2F2',
    borderRadius: 12,
    padding: 14,
    gap: 10,
    width: '100%',
  },
    warningText: { color: '#B91C1C', fontSize: 13, lineHeight: 18 },
  settingsButton: {
    backgroundColor: '#B91C1C',
    borderRadius: 8,
    paddingVertical: 8,
    alignItems: 'center',
  },
  settingsButtonText: { color: 'white', fontWeight: '600', fontSize: 13 },
  sectionLabel: { fontSize: 14, color: '#64748B', marginTop: 12, alignSelf: 'flex-start' },
  optionsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, width: '100%' },
  optionChip: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  optionChipSelected: { backgroundColor: '#2196F3', borderColor: '#2196F3' },
  optionText: { color: '#334155', fontSize: 14 },
  optionTextSelected: { color: 'white', fontSize: 14, fontWeight: '600' },
  actionButton: {
    marginTop: 'auto',
    marginBottom: 40,
    width: '100%',
    backgroundColor: '#2196F3',
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
  },
  actionButtonStop: { backgroundColor: '#EF4444' },
  actionButtonText: { color: 'white', fontSize: 16, fontWeight: '700' },
});