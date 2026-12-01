import type { ImageSourcePropType } from 'react-native';
import type { GlassPhotoBackgroundId } from './backgrounds';

export const GLASS_BACKGROUND_IMAGES: Record<GlassPhotoBackgroundId, ImageSourcePropType> = {
  starsMountains: require('../../assets/backgrounds/stars-mountains.webp'),
  churchWinter: require('../../assets/backgrounds/church-winter.webp'),
  sunsetGrass: require('../../assets/backgrounds/sunset-grass.webp'),
  snowMountainHouse: require('../../assets/backgrounds/snow-mountain-house.webp'),
  treeReflection: require('../../assets/backgrounds/tree-reflection.webp'),
};
