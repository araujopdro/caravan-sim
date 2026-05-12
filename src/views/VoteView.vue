<template>
  <main class="vote-page" v-if="vote">
    <RouterLink to="/ship">← Back to ship</RouterLink>
    <h2>{{ vote.title }}</h2>
    <p class="vote-description">{{ vote.description }}</p>
    <p class="vote-deadline">Closes: {{ deadline }}</p>
    <VoteCard :vote="vote" @cast="cast" />
  </main>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import { supabase } from '@/lib/supabase'
import { useGameStore } from '@/stores/game'
import { usePlayerStore } from '@/stores/player'
import VoteCard from '@/components/VoteCard.vue'

const route = useRoute()
const game = useGameStore()
const player = usePlayerStore()
const vote = ref(null)

const deadline = computed(() =>
  vote.value ? new Date(vote.value.closes_at).toLocaleString() : '',
)

onMounted(async () => {
  const { data } = await supabase
    .from('votes')
    .select('*, vote_options(*), vote_responses(count)')
    .eq('id', route.params.id)
    .single()
  vote.value = data
})

async function cast(optionId) {
  await game.castVote(vote.value.id, optionId, player.profile.id)
}
</script>
