<script setup>
defineProps({
  title: String,
  value: [String, Number],
  hint: String,
})
</script>

<template>
  <section class="metric-card">
    <p>{{ title }}</p>
    <strong>{{ value }}</strong>
    <span>{{ hint }}</span>
  </section>
</template>
