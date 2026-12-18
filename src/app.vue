<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>

<script setup lang="ts">
import { NuxtLayout, NuxtPage } from '#components';

defineOptions({
  name: 'MotionApp',
});
</script>
