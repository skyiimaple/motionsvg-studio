import { defineEventHandler } from 'h3';
import { isVorkStorageConfigured } from '../../utils/vork-storage';

export default defineEventHandler(() => {
  return {
    configured: isVorkStorageConfigured(),
  };
});
