import { defineEventHandler } from 'h3';
import { isPraxisStorageConfigured } from '../../utils/praxis-storage';

export default defineEventHandler(() => {
  return {
    configured: isPraxisStorageConfigured(),
  };
});
