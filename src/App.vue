<template>
  <div id="game">
    <RouterView />
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { RouterView } from 'vue-router'
import { usePlayerStore } from '@/stores/player'

const player = usePlayerStore()
onMounted(() => player.init())
</script>
