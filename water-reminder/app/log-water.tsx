import { View, Text, StyleSheet } from 'react-native';

export default function LogWaterScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>💧 Log Your Water</Text>
      <Text>You got here by tapping a notification!</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 },
  title: { fontSize: 22, fontWeight: '600' },
});