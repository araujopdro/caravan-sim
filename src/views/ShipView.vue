<template>
  <main class="ship">
    <header class="ship-header">
      <span>{{ player.profile?.callsign }}</span>
      <span class="phase">{{ game.state?.phase ?? '—' }}</span>
      <button class="sign-out" @click="player.signOut">Leave ship</button>
    </header>

    <section class="alerts" v-if="game.alerts.length">
      <h2>Ship Alerts</h2>
      <AlertCard
        v-for="alert in game.alerts"
        :key="alert.id"
        :alert="alert"
        @resolve="game.resolveAlert(alert.id, player.profile.id)"
      />
    </section>

    <section class="votes" v-if="game.activeVotes.length">
      <h2>Open Votes</h2>
      <VoteCard
        v-for="vote in game.activeVotes"
        :key="vote.id"
        :vote="vote"
        @cast="(optionId) => game.castVote(vote.id, optionId, player.profile.id)"
      />
    </section>

    <p v-if="!game.alerts.length && !game.activeVotes.length" class="quiet">
      All systems nominal. The caravan drifts on.
    </p>
  </main>
</template>

<script setup>
import { onMounted, onUnmounted } from 'vue'
import { usePlayerStore } from '@/stores/player'
import { useGameStore } from '@/stores/game'
import AlertCard from '@/components/AlertCard.vue'
import VoteCard from '@/components/VoteCard.vue'

const player = usePlayerStore()
const game = useGameStore()

onMounted(async () => {
  await Promise.all([game.fetchState(), game.fetchAlerts(), game.fetchActiveVotes()])
  game.subscribeToAlerts()
})

onUnmounted(() => game.unsubscribe())
</script>
