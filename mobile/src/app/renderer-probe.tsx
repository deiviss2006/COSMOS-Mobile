import { FeaturePage } from '../ui/FeaturePage';
import RendererProbe from '../features/renderers/RendererProbe';

export default function RendererProbeRoute() {
  return (
    <FeaturePage
      code="ARCHIVO / ENSAYO TÉCNICO"
      title="Motores gráficos"
      intro="Prueba comparativa aislada de las alternativas de renderizado."
    >
      <RendererProbe />
    </FeaturePage>
  );
}
