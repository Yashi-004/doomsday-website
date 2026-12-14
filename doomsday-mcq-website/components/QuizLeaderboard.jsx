import useSWR from 'swr'
import { Trophy } from 'lucide-react'
import { supabase } from '../lib/supabase.js'

async function fetchLeaderboard([, token]) {
  const { data, error } = await supabase.rpc('dd_quiz_leaderboard', { p_token: token })
  if (error || !Array.isArray(data)) throw new Error('Leaderboard unavailable')
  return data
}

export default function QuizLeaderboard({ token }) {
  const { data, error, mutate } = useSWR(token ? ['quiz-leaderboard', token] : null, fetchLeaderboard, { revalidateOnFocus: true })

  return <section className="student-leaderboard" aria-labelledby="leaderboard-title">
    <div className="student-leaderboard-heading"><div><div className="section-label"><span /> TOP PERFORMERS <em>/ LIVE RESULTS</em></div><h2 id="leaderboard-title">LEADERBOARD</h2></div><Trophy size={24} aria-hidden="true" /></div>
    <p>Top three completed attempts, ranked by correct answers. Earlier submissions break ties.</p>
    {error ? <div role="alert">The leaderboard could not be loaded. <button className="student-leaderboard-retry" onClick={() => mutate()}>Try again</button></div> : !data ? <p role="status">Loading leaderboard…</p> : data.length ? <ol className="student-leaderboard-list">{data.map((entry, index) => <li key={index}><span className="student-leaderboard-rank">{String(index + 1).padStart(2, '0')}</span><span className="student-leaderboard-name">{entry.name}</span><strong>{entry.score} <span>/ {entry.total}</span></strong></li>)}</ol> : <p>No completed named attempts yet.</p>}
  </section>
}
