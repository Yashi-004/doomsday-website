import { createClient } from '@supabase/supabase-js'

const inviteInUrl = ['invite', 'recovery'].includes(new URLSearchParams(window.location.hash.slice(1)).get('type'))
if (inviteInUrl) window.sessionStorage.setItem('admin-invite-pending', '1')
export const isInvitationFlow = () => window.sessionStorage.getItem('admin-invite-pending') === '1'
export const clearInvitationFlow = () => {
  window.sessionStorage.removeItem('admin-invite-pending')
  if (['invite', 'recovery'].includes(new URLSearchParams(window.location.hash.slice(1)).get('type'))) {
    window.history.replaceState(null, '', window.location.pathname + window.location.search)
  }
}

const url = import.meta.env.NEXT_PUBLIC_SUPABASE_URL
const key = import.meta.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || import.meta.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

export const supabase = url && key ? createClient(url, key, {
  auth: { storage: window.sessionStorage, persistSession: true, autoRefreshToken: true },
}) : null
