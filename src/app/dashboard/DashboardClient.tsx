'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

type List = {
  id: string
  name: string
  type: 'grocery' | 'recipe'
  created_at: string
}

export default function DashboardClient({ initialLists }: { initialLists: List[] }) {
  const [lists, setLists] = useState<List[]>(initialLists)
  const [newName, setNewName] = useState('')
  const [newType, setNewType] = useState<'grocery' | 'recipe'>('grocery')
  const [creating, setCreating] = useState(false)
  const supabase = createClient()
  const router = useRouter()

  async function createList(e: React.FormEvent) {
    e.preventDefault()
    if (!newName.trim()) return
    setCreating(true)

    const { data: { user } } = await supabase.auth.getUser()
    const { data, error } = await supabase
      .from('lists')
      .insert({ name: newName.trim(), type: newType, user_id: user!.id })
      .select()
      .single()

    if (!error && data) {
      setLists([data, ...lists])
      setNewName('')
    }
    setCreating(false)
  }

  async function deleteList(id: string) {
    await supabase.from('list_items').delete().eq('list_id', id)
    await supabase.from('lists').delete().eq('id', id)
    setLists(lists.filter(l => l.id !== id))
  }

  async function signOut() {
    await supabase.auth.signOut()
    router.push('/')
  }

  return (
    <main className="min-h-screen bg-green-50 p-4">
      <div className="max-w-lg mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-green-700">🛒 My Lists</h1>
          <button onClick={signOut} className="text-sm text-gray-500 hover:text-gray-700">
            Sign out
          </button>
        </div>

        <form onSubmit={createList} className="bg-white rounded-xl shadow-sm p-4 mb-4 flex gap-2">
          <input
            value={newName}
            onChange={e => setNewName(e.target.value)}
            placeholder="New list name…"
            className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
          />
          <select
            value={newType}
            onChange={e => setNewType(e.target.value as 'grocery' | 'recipe')}
            className="border border-gray-300 rounded-lg px-2 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
          >
            <option value="grocery">Grocery</option>
            <option value="recipe">Recipe</option>
          </select>
          <button
            type="submit"
            disabled={creating}
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition disabled:opacity-50"
          >
            Add
          </button>
        </form>

        <div className="space-y-3">
          {lists.length === 0 && (
            <p className="text-center text-gray-400 text-sm py-8">No lists yet — create one above.</p>
          )}
          {lists.map(list => (
            <div key={list.id} className="bg-white rounded-xl shadow-sm p-4 flex items-center justify-between">
              <Link href={`/lists/${list.id}`} className="flex-1 min-w-0">
                <p className="font-medium text-gray-800 truncate">{list.name}</p>
                <span className={`text-xs px-2 py-0.5 rounded-full mt-1 inline-block ${
                  list.type === 'recipe'
                    ? 'bg-orange-100 text-orange-600'
                    : 'bg-green-100 text-green-600'
                }`}>
                  {list.type === 'recipe' ? '🍳 Recipe' : '🛒 Grocery'}
                </span>
              </Link>
              <button
                onClick={() => deleteList(list.id)}
                className="ml-3 text-gray-300 hover:text-red-400 text-lg transition"
                title="Delete list"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}
