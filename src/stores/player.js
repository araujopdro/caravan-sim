import { defineStore } from 'pinia'
import { ref } from 'vue'
import { supabase } from '@/lib/supabase'

export const usePlayerStore = defineStore('player', () => {
  const session = ref(null)
  const profile = ref(null)

  async function init() {
    const { data } = await supabase.auth.getSession()
    session.value = data.session

    supabase.auth.onAuthStateChange((_event, s) => {
      session.value = s
      if (!s) profile.value = null
    })

    if (session.value) await fetchProfile()
  }

  async function fetchProfile() {
    const { data } = await supabase
      .from('players')
      .select('*')
      .eq('id', session.value.user.id)
      .single()
    profile.value = data
  }

  async function signInAnonymously(callsign) {
    const { data, error } = await supabase.auth.signInAnonymously()
    if (error) throw error

    await supabase.from('players').upsert({
      id: data.user.id,
      callsign,
      joined_at: new Date().toISOString(),
    })

    await fetchProfile()
  }

  async function signOut() {
    await supabase.auth.signOut()
    session.value = null
    profile.value = null
  }

  return { session, profile, init, signInAnonymously, signOut }
})
