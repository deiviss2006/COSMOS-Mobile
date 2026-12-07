import { useRouter } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { color, font, space, styles, typeScale } from '../../design/theme';
import { FeaturePage } from '../../ui/FeaturePage';

export default function Archive() {
  const router = useRouter();

  return (
    <FeaturePage
      code="ARCHIVO / LOCAL"
      title="Archivo"
      intro="Configuración de expedición y atribuciones de los recursos incluidos."
    >
      <View style={{ gap: space.md, marginTop: space.sm }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Configuración"
          accessibilityHint="Abre las preferencias locales de COSMOS Mobile"
          onPress={() => router.push('/settings')}
          style={({ pressed }) => [styles.action, pressed && styles.actionPressed]}
        >
          <View>
            <Text style={styles.code}>SISTEMA / 01</Text>
            <Text style={styles.actionText}>Configuración</Text>
          </View>
          <Text accessibilityElementsHidden style={styles.chevron}>›</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Sonda de renderizado"
          accessibilityHint="Abre prototipos de gráficos nativos, Skia y R3F; requieren validar el dispositivo"
          onPress={() => router.push('/renderer-probe')}
          style={({ pressed }) => [styles.action, pressed && styles.actionPressed]}
        >
          <View>
            <Text style={[styles.code, { color: color.warning }]}>ENSAYO / 03</Text>
            <Text style={styles.actionText}>Sonda de renderizado</Text>
          </View>
          <Text accessibilityElementsHidden style={styles.chevron}>›</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Créditos científicos"
          accessibilityHint="Abre las fuentes y licencias de los recursos incluidos"
          onPress={() => router.push('/credits')}
          style={({ pressed }) => [styles.action, pressed && styles.actionPressed]}
        >
          <View>
            <Text style={[styles.code, { color: color.ice }]}>PROCEDENCIA / 02</Text>
            <Text style={styles.actionText}>Créditos científicos</Text>
          </View>
          <Text accessibilityElementsHidden style={styles.chevron}>›</Text>
        </Pressable>
        <Text style={{
          color: color.muted,
          fontFamily: font.mono,
          fontSize: typeScale.label,
          lineHeight: 20,
        }}>
          Los datos y las misiones permanecen disponibles localmente.
        </Text>
      </View>
    </FeaturePage>
  );
}
