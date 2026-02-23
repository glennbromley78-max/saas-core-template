'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'

type Project = {
  id: string
  user_id: string
  name: string
  created_at: string
}

export default function ProjectsPage() {
  const [name, setName] = useState('')
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [status, setStatus] = useState<string | null>(null)

  async function loadProjects() {
    setError(null)
    setLoading(true)

    const { data, error } = await supabase
      .from('Projects')
      .select('id, user_id, name, created_at')
      .order('created_at', { ascending: false })

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    setProjects((data as Project[]) ?? [])
    setLoading(false)
  }

  useEffect(() => {
    loadProjects()
  }, [])

  async function addProject(e: React.FormEvent) {
    e.preventDefault()

    const trimmed = name.trim()
    if (!trimmed) {
      setStatus('Please enter a project name.')
      return
    }

    setSaving(true)
    setError(null)
    setStatus('Saving project…')

    const { data: userData, error: userError } = await supabase.auth.getUser()

    if (userError || !userData?.user) {
      setError('Not authenticated.')
      setSaving(false)
      return
    }

    const { data, error } = await supabase
      .from('Projects')
      .insert({
        user_id: userData.user.id,
        name: trimmed,
      })
      .select()

    if (error) {
      setStatus(`Insert failed: ${error.message}`)
      setError(error.message)
      setSaving(false)
      return
    }

    setStatus('Project added.')
    setName('')
    await loadProjects()
    setSaving(false)
    setTimeout(() => setStatus(null), 1500)
  }

  async function removeProject(id: string) {
    setError(null)

    const { error } = await supabase
      .from('Projects')
      .delete()
      .eq('id', id)

    if (error) {
      setError(error.message)
      return
    }

    setProjects((prev) => prev.filter((p) => p.id !== id))
  }

  return (
    <div className="max-w-3xl">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Projects</h1>
        <button
          className="border rounded-lg px-3 py-2 text-sm"
          onClick={loadProjects}
        >
          Refresh
        </button>
      </div>

      <form onSubmit={addProject} className="mt-6 flex gap-2">
        <input
          className="flex-1 border rounded-lg p-2"
          placeholder="New project name…"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <button
          className="border rounded-lg px-4 py-2 font-medium disabled:opacity-60"
          type="submit"
          disabled={saving}
        >
          {saving ? 'Saving…' : 'Add'}
        </button>
      </form>

      {error && (
        <div className="mt-4 text-sm text-red-600 border border-red-200 bg-red-50 rounded-lg p-2">
          {error}
        </div>
      )}

      {status && (
        <div className="mt-4 text-sm text-gray-700 border border-gray-200 bg-gray-50 rounded-lg p-2">
          {status}
        </div>
      )}

      <div className="mt-6 space-y-2">
        {loading ? (
          <div className="text-sm text-gray-600 border rounded-xl p-4">
            Loading projects…
          </div>
        ) : projects.length === 0 ? (
          <div className="text-sm text-gray-600 border rounded-xl p-4">
            No projects yet. Add one above.
          </div>
        ) : (
          projects.map((p) => (
            <div
              key={p.id}
              className="border rounded-xl p-4 flex items-center justify-between"
            >
              <div>
                <div className="font-medium">{p.name}</div>
                <div className="text-xs text-gray-500">
                  Created: {new Date(p.created_at).toLocaleString()}
                </div>
              </div>
              <button
                className="text-sm border rounded-lg px-3 py-2"
                onClick={() => removeProject(p.id)}
              >
                Remove
              </button>
            </div>
          ))
        )}
      </div>

      <p className="mt-6 text-xs text-gray-500">
        Projects are stored in Supabase and scoped to the logged-in user.
      </p>
    </div>
  )
}