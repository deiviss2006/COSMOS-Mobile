import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { styles } from '../design/theme';
export { default } from '../features/credits/Credits';

export function ErrorBoundary() {
  return <View style={[styles.page, styles.content]}><Text style={styles.body}>No se pudieron abrir los créditos.</Text>
    <Pressable accessibilityRole="button" style={styles.action} onPress={() => router.dismissTo('/')}><Text style={styles.actionText}>Volver al centro</Text></Pressable>
  </View>;
}
