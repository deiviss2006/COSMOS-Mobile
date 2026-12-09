import { Asset } from 'expo-asset';

import {
  Skia,
  AlphaType,
  ColorType,
} from '@shopify/react-native-skia';

import {
  DataTexture,
  RGBAFormat,
  UnsignedByteType,
  SRGBColorSpace,
  LinearFilter,
  ClampToEdgeWrapping,
} from 'three';

export async function loadPlanetTexture(
  source: number,
): Promise<DataTexture> {
  // Resolver el recurso local de Expo.
  const asset = Asset.fromModule(source);

  await asset.downloadAsync();

  const uri = asset.localUri ?? asset.uri;

  if (!uri) {
    throw new Error(
      'No se encontró la textura local.',
    );
  }

  // Decodificar la imagen utilizando Skia.
  const data = await Skia.Data.fromURI(uri);

  const image =
    Skia.Image.MakeImageFromEncoded(data);

  if (!image) {
    throw new Error(
      'Skia no pudo decodificar la imagen.',
    );
  }

  const width = image.width();
  const height = image.height();

  // Obtener los píxeles RGBA de la imagen.
  const pixels = image.readPixels(0, 0, {
    width,
    height,
    colorType: ColorType.RGBA_8888,
    alphaType: AlphaType.Unpremul,
  });

  if (!(pixels instanceof Uint8Array)) {
    throw new Error(
      'No se pudieron obtener los píxeles RGBA.',
    );
  }

  // Crear una textura directamente desde
  // los píxeles, sin utilizar TextureLoader.
  const texture = new DataTexture(
    pixels,
    width,
    height,
    RGBAFormat,
    UnsignedByteType,
  );

  texture.colorSpace = SRGBColorSpace;

  texture.wrapS = ClampToEdgeWrapping;
  texture.wrapT = ClampToEdgeWrapping;

  texture.minFilter = LinearFilter;
  texture.magFilter = LinearFilter;

  texture.generateMipmaps = false;
  texture.flipY = true;
  texture.unpackAlignment = 1;
  texture.needsUpdate = true;

  console.log(
    '[COSMOS] Textura nativa:',
    width,
    height,
    pixels.length,
  );

  return texture;
}