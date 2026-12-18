<template>
  <svg
    class="brand-mark-svg"
    viewBox="0 0 40 40"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <defs>
      <linearGradient
        id="brandOrangeBg"
        x1="2"
        y1="2"
        x2="38"
        y2="38"
        gradientUnits="userSpaceOnUse"
      >
        <stop offset="0%" class="brand-stop-light" />
        <stop offset="55%" class="brand-stop-primary" />
        <stop offset="100%" class="brand-stop-deep" />
      </linearGradient>
    </defs>
    <rect x="2" y="2" width="36" height="36" rx="10" fill="url(#brandOrangeBg)" />
    <path
      class="brand-curve"
      d="M10.5 27.5 C10.5 16.5, 19 24.5, 21.5 14.5 C22.8 10, 26.5 10.5, 29 12"
      stroke-width="2.9"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
    <path
      class="brand-arrow"
      d="M25.5 9 L31.2 12.4 L26.2 16.8 Z"
      stroke-width="1"
      stroke-linejoin="round"
    />
    <circle class="brand-anchor-halo" cx="10.5" cy="27.5" r="5.2" stroke-width="1.4" />
    <circle class="brand-anchor-dot" cx="10.5" cy="27.5" r="3.1" />
    <circle class="brand-node-mid" cx="20" cy="19.5" r="1.9" />
  </svg>
</template>

<script setup lang="ts">
defineOptions({
  name: 'BrandLogoMark',
});
</script>

<style lang="scss" scoped>
.brand-mark-svg {
  width: 2rem;
  height: 2rem;
  display: block;
  border-radius: $radius-md;
  box-shadow: $shadow-glow;
  transition: transform $transition-fast;

  &:hover {
    transform: translateY(-1px) scale(1.03);
  }
}

.brand-stop-light {
  stop-color: $color-accent-light;
}

.brand-stop-primary {
  stop-color: $color-accent-primary;
}

.brand-stop-deep {
  stop-color: $color-accent-primary-hover;
}

.brand-curve {
  stroke: $color-text-inverse;
}

.brand-arrow {
  fill: $color-text-inverse;
  stroke: $color-text-inverse;
}

.brand-anchor-dot {
  fill: $color-text-inverse;
}

.brand-anchor-halo {
  stroke: $color-brand-badge-text;
  transform-box: fill-box;
  transform-origin: center;
  animation: brandNodePulse 2.6s ease-in-out infinite;
}

.brand-node-mid {
  fill: $color-brand-badge-text;
}

@keyframes brandNodePulse {
  0%,
  100% {
    transform: scale(0.92);
    opacity: 0.75;
  }

  50% {
    transform: scale(1.18);
    opacity: 0.25;
  }
}
</style>
