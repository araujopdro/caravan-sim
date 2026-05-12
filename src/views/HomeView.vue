<template>
  <main class="home">
    <h1>CARAVAN</h1>
    <p class="subtitle">A community journey through the stars.</p>

    <form v-if="!player.session" @submit.prevent="board">
      <input
        v-model="callsign"
        type="text"
        placeholder="Enter your callsign"
        maxlength="24"
        required
      />
      <button type="submit" :disabled="loading">Board the ship</button>
      <p v-if="error" class="error">{{ error }}</p>
    </form>

    <div v-else>
      <p>Welcome back, <strong>{{ player.profile?.callsign }}</strong>.</p>
      <RouterLink to="/ship">
        <button>Return to ship</button>
      </RouterLink>
    </div>
  </main>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import { usePlayerStore } from '@/stores/player'

const player = usePlayerStore()
const router = useRouter()
const callsign = ref('')
const loading = ref(false)
const error = ref('')

async function board() {
  loading.value = true
  error.value = ''
  try {
    await player.signInAnonymously(callsign.value.trim())
    router.push('/ship')
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}
</script>
