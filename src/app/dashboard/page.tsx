'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

export default function Dashboard() {
  const [websites, setWebsites] = useState<any[]>([])
  const [newUrl, setNewUrl] = useState('')
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    checkUser()
    fetchWebsites()
  }, [])

  const checkUser = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      window.location.href = '/login'
      return
    }
    setUser(user)
    setLoading(false)
  }

  const fetchWebsites = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data } = await supabase
      .from('websites')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
    
    setWebsites(data || [])
  }

  const addWebsite = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newUrl) return

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    await supabase.from('websites').insert({
      url: newUrl,
      user_id: user.id
    })

    setNewUrl('')
    fetchWebsites()
  }

  const logout = async () => {
    await supabase.auth.signOut()
    window.location.href = '/login'
  }

  if (loading) return <div className="p-8">Loading...</div>

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow p-4 flex justify-between items-center">
        <h1 className="text-xl font-bold text-blue-600">ScanovaAI Dashboard</h1>
        <button onClick={logout} className="text-gray-600 hover:text-gray-800">
          Logout
        </button>
      </nav>

      <main className="max-w-4xl mx-auto p-8">
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-lg font-bold mb-4">Add Website</h2>
          <form onSubmit={addWebsite} className="flex gap-2">
            <input
              type="url"
              placeholder="https://example.com"
              value={newUrl}
              onChange={(e) => setNewUrl(e.target.value)}
              className="flex-1 p-2 border rounded"
              required
            />
            <button
              type="submit"
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
            >
              Add
            </button>
          </form>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-bold mb-4">Your Websites</h2>
          {websites.length === 0 ? (
            <p className="text-gray-500">No websites added yet.</p>
          ) : (
            <div className="space-y-2">
              {websites.map((site) => (
                <div
                  key={site.id}
                  className="flex justify-between items-center p-3 border rounded hover:bg-gray-50"
                >
                  <span className="font-medium">{site.url}</span>
                  <button className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700">
                    Scan
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}