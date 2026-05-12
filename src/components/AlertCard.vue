<template>
  <div class="alert-card" :class="alert.severity">
    <div class="alert-body">
      <span class="alert-title">{{ alert.title }}</span>
      <span class="alert-desc">{{ alert.description }}</span>
    </div>
    <button v-if="!alert.resolved" @click="$emit('resolve')">Fix it</button>
    <span v-else class="resolved-by">Fixed by {{ alert.resolved_by_callsign ?? 'crew' }}</span>
  </div>
</template>

<script setup>
defineProps({ alert: Object })
defineEmits(['resolve'])
</script>
