import { useEffect } from 'react';
import { Button, View } from 'react-native';
import { requestNotificationPermission } from '../src/notifications/permissions';
import {  cancelRepeatingReminder, listScheduledNotifications, scheduleRepeatingReminder } from '../src/notifications/scheduler';

export default function App() {

  useEffect(()=>{
    requestNotificationPermission().then((result)=>{
      console.log('[Permissions]', result);
    })
  },[])


  return (
     <View style={{ flex: 1, justifyContent: 'center', gap: 12, padding: 20 }}>
      <Button
        title="Start repeating (60s)"
        onPress={() => scheduleRepeatingReminder(60)}
      />
      <Button
        title="Change to repeating (90s)"
        onPress={() => scheduleRepeatingReminder(90)}
      />
      <Button title="Cancel repeating" onPress={() => cancelRepeatingReminder()} />
      <Button title="List scheduled" onPress={() => listScheduledNotifications()} />
    </View>
  );
}

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#fff',
//     alignItems: 'center',
//     justifyContent: 'center',
//   },
// });
