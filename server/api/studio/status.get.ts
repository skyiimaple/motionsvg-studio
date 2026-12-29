import { defineEventHandler } from 'h3';
import {
  isStudioArtifactsConfigured,
  isVorkAssetsConfigured,
  isVorkStorageConfigured,
} from '../../utils/vork-storage';

export default defineEventHandler(() => {
  return {
    configured: isVorkStorageConfigured(),
    artifactsConfigured: isStudioArtifactsConfigured(),
    artifactsProvider: isVorkAssetsConfigured()
      ? 'vork-assets'
      : isVorkStorageConfigured()
        ? 'vork-server'
        : null,
  };
});
