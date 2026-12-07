import { ScrollView, Text, View } from 'react-native';
import { resources } from '../../assets/catalog';
import { styles } from '../../design/theme';
import { TickRule } from '../../ui/TickRule';

function Field({ label, value }: { label: string; value: string }) {
  return <View style={styles.field}>
    <Text style={styles.label}>{label}</Text>
    <Text style={styles.body}>{value}</Text>
  </View>;
}

export default function Credits() {
  return <ScrollView style={styles.page} contentContainerStyle={styles.content}>
    <View style={styles.topbar}>
      <Text style={styles.code}>COSMOS / ARCHIVO</Text>
      <Text style={styles.codeMuted}>{`${resources.length} RECURSOS`}</Text>
    </View>
    <TickRule />
    <Text accessibilityRole="header" style={styles.title}>Créditos</Text>
    <Text style={styles.body}>Cada recurso incluido en la app conserva su autor, su origen y sus condiciones de uso.</Text>
    {resources.map(item => <View key={item.id} style={styles.card}>
      <Text accessibilityRole="header" style={styles.cardTitle}>{item.title}</Text>
      <Field label="AUTOR" value={item.author} />
      <Field label="ORIGEN" value={item.origin} />
      <Field label="CONDICIONES" value={item.terms} />
    </View>)}
  </ScrollView>;
}
