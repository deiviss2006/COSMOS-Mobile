import { Switch, Text, View } from 'react-native';

import { color, space, styles } from '../../design/theme';
import { FeaturePage } from '../../ui/FeaturePage';
import { useMotionPreference } from '../../ui/MotionPreference';

export default function Settings() {
  const { preference, isReady, error, setPreference } = useMotionPreference();
  const reduced = preference === 'reduced';

  return (
    <FeaturePage
      code="SISTEMA / AJUSTES"
      title="Configuración"
      intro="Ajusta el movimiento decorativo. Los controles y la simulación siguen disponibles."
    >
      <View style={[styles.section, { marginTop: space.md }]}>
        <View style={{
          minHeight: 76,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: space.md,
        }}>
          <View style={{ flex: 1, gap: space.xs }}>
            <Text style={styles.actionText}>Reducir movimiento</Text>
            <Text style={styles.body}>
              {reduced ? 'Movimiento decorativo reducido.' : 'Seguir el ajuste de accesibilidad del sistema.'}
            </Text>
          </View>
          <Switch
            accessibilityLabel="Reducir movimiento decorativo"
            accessibilityHint="Activa o desactiva animaciones decorativas"
            value={reduced}
            disabled={!isReady}
            trackColor={{ false: color.line, true: color.orbit }}
            thumbColor={reduced ? color.ice : color.text}
            onValueChange={enabled => {
              void setPreference(enabled ? 'reduced' : 'system');
            }}
          />
        </View>
        {error && (
          <Text accessibilityRole="alert" style={styles.body}>{error}</Text>
        )}
      </View>
    </FeaturePage>
  );
}
