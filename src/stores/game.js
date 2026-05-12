import { defineStore } from 'pinia'
import { ref } from 'vue'
import { supabase } from '@/lib/supabase'

export const useGameStore = defineStore('game', () => {
  const state = ref(null)
  const alerts = ref([])
  const activeVotes = ref([])

  let alertsChannel = null

  async function fetchState() {
    const { data } = await supabase
      .from('game_state')
      .select('*')
      .single()
    state.value = data
  }

  async function fetchAlerts() {
    const { data } = await supabase
      .from('alerts')
      .select('*')
      .eq('resolved', false)
      .order('created_at', { ascending: false })
    alerts.value = data ?? []
  }

  async function fetchActiveVotes() {
    const { data } = await supabase
      .from('votes')
      .select('*, vote_options(*), vote_responses(count)')
      .eq('closed', false)
      .gt('closes_at', new Date().toISOString())
      .order('closes_at', { ascending: true })
    activeVotes.value = data ?? []
  }

  function subscribeToAlerts() {
    alertsChannel = supabase
      .channel('alerts-live')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'alerts' },
        () => fetchAlerts(),
      )
      .subscribe()
  }

  function unsubscribe() {
    if (alertsChannel) supabase.removeChannel(alertsChannel)
  }

  async function resolveAlert(alertId, playerId) {
    await supabase
      .from('alerts')
      .update({ resolved: true, resolved_by: playerId, resolved_at: new Date().toISOString() })
      .eq('id', alertId)
  }

  async function castVote(voteId, optionId, playerId) {
    await supabase.from('vote_responses').upsert(
      { vote_id: voteId, option_id: optionId, player_id: playerId },
      { onConflict: 'vote_id,player_id' },
    )
  }

  return {
    state,
    alerts,
    activeVotes,
    fetchState,
    fetchAlerts,
    fetchActiveVotes,
    subscribeToAlerts,
    unsubscribe,
    resolveAlert,
    castVote,
  }
})
