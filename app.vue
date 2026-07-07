<template>
  <div>
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
    <ToastHost />
  </div>
</template>

<script setup lang="ts">
// Root component — wraps pages in the default layout and renders the toast host.
import ToastHost from "~/components/ui/ToastHost.vue";
</script>
