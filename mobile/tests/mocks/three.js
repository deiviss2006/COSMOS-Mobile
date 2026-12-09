class BufferGeometry {
  setAttribute() {}
}

class Float32BufferAttribute {
  constructor(_array, _itemSize) {}
}

class LoadingManager {}

class Texture {
  dispose() {}
}

class TextureLoader {
  constructor(_manager) {}

  load(_uri, onLoad) {
    if (onLoad) onLoad(new Texture());
  }
}

class Group {}

module.exports = {
  AdditiveBlending: 2,
  BackSide: 1,
  DoubleSide: 2,
  FrontSide: 0,
  SRGBColorSpace: 'srgb',
  BufferGeometry,
  Float32BufferAttribute,
  Group,
  LoadingManager,
  Texture,
  TextureLoader,
};
