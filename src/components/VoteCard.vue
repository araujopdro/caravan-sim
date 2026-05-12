<template>
  <div class="vote-card">
    <h3>{{ vote.title }}</h3>
    <p class="closes-at">Closes {{ closesAt }}</p>
    <ul class="options">
      <li v-for="option in vote.vote_options" :key="option.id">
        <button
          class="option-btn"
          :class="{ selected: myVote === option.id }"
          @click="$emit('cast', option.id)"
        >
          {{ option.label }}
        </button>
      </li>
    </ul>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({ vote: Object, myVote: String })
defineEmits(['cast'])

const closesAt = computed(() => new Date(props.vote.closes_at).toLocaleString())
</script>
