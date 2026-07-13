<template>
  <a-config-provider
    :theme="{
      token: {
        colorPrimary: '#00a1d6',
        borderRadius: 4,
      },
    }"
  >
    <router-view />
  </a-config-provider>
</template>

<script setup>
</script>

<style>
#app {
  width: 100%;
  min-height: 100vh;
}
</style>
