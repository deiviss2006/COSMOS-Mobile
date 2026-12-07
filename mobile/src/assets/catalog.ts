export const resources = [
  { id: 'earth', source: require('../../assets/tierra.webp'), title: 'Retrato de la Tierra', author: 'COSMOS · NASA Earth Observatory / Goddard', origin: 'COSMOS Web · Blue Marble y Black Marble', terms: 'Imágenes NASA con atribución a sus autores. Composición e iluminación artística de COSMOS.' },
  { id: 'mission', source: require('../../assets/icon.png'), title: 'Insignia de misión', author: 'COSMOS', origin: 'COSMOS Web · mission-icon.svg', terms: 'Recurso de identidad del proyecto COSMOS. Adaptado de SVG a PNG para Android.' },
] as const;

export function resourceById(id: string) {
  return resources.find(resource => resource.id === id);
}
