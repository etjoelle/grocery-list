'use client'

import { useState, useRef, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'

type ListItem = {
  id: string
  list_id: string
  name: string
  checked: boolean
  created_at: string
}

type List = {
  id: string
  name: string
  type: 'grocery' | 'recipe'
}

export default function ListClient({
  list,
  initialItems,
  groceryItems,
}: {
  list: List
  initialItems: ListItem[]
  groceryItems: string[]
}) {
  const [items, setItems] = useState<ListItem[]>(initialItems)
  const [input, setInput] = useState('')
  const [suggestions, setSuggestions] = useState<string[]>([])
  const [highlightedIndex, setHighlightedIndex] = useState(-1)
  const [adding, setAdding] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const supabase = createClient()

  useEffect(() => {
    if (!input.trim()) {
      setSuggestions([])
      return
    }
    const q = input.toLowerCase()
    const matches = groceryItems
      .filter(item => item.toLowerCase().includes(q))
      .slice(0, 8)
    setSuggestions(matches)
    setHighlightedIndex(-1)
  }, [input, groceryItems])

  async function addItem(name: string) {
    const trimmed = name.trim()
    if (!trimmed) return
    setAdding(true)
    setSuggestions([])
    setInput('')

    const { data, error } = await supabase
      .from('list_items')
      .insert({ list_id: list.id, name: trimmed, checked: false })
      .select()
      .single()

    if (!error && data) setItems(prev => [...prev, data])
    setAdding(false)
    inputRef.current?.focus()
  }

  async function toggleItem(item: ListItem) {
    const { error } = await supabase
      .from('list_items')
      .update({ checked: !item.checked })
      .eq('id', item.id)

    if (!error) {
      setItems(prev => prev.map(i => i.id === item.id ? { ...i, checked: !i.checked } : i))
    }
  }

  async function deleteItem(id: string) {
    await supabase.from('list_items').delete().eq('id', id)
    setItems(prev => prev.filter(i => i.id !== id))
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (suggestions.length === 0) {
      if (e.key === 'Enter') { e.preventDefault(); addItem(input) }
      return
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setHighlightedIndex(i => Math.min(i + 1, suggestions.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setHighlightedIndex(i => Math.max(i - 1, -1))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (highlightedIndex >= 0) addItem(suggestions[highlightedIndex])
      else addItem(input)
    } else if (e.key === 'Escape') {
      setSuggestions([])
    }
  }

  const unchecked = items.filter(i => !i.checked)
  const checked = items.filter(i => i.checked)

  return (
    <main className="min-h-screen bg-green-50 p-4">
      <div className="max-w-lg mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <Link href="/dashboard" className="text-gray-400 hover:text-gray-600 text-lg">←</Link>
          <div>
            <h1 className="text-xl font-bold text-gray-800">{list.name}</h1>
            <span className={`text-xs px-2 py-0.5 rounded-full ${
              list.type === 'recipe'
                ? 'bg-orange-100 text-orange-600'
                : 'bg-green-100 text-green-600'
            }`}>
              {list.type === 'recipe' ? '🍳 Recipe' : '🛒 Grocery'}
            </span>
          </div>
        </div>

        {/* Add item input */}
        <div className="relative mb-4">
          <div className="bg-white rounded-xl shadow-sm p-3 flex gap-2">
            <input
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Add an item…"
              className="flex-1 text-sm focus:outline-none"
              autoComplete="off"
            />
            <button
              onClick={() => addItem(input)}
              disabled={adding || !input.trim()}
              className="bg-green-600 hover:bg-green-700 text-white px-3 py-1.5 rounded-lg text-sm font-medium transition disabled:opacity-40"
            >
              Add
            </button>
          </div>

          {suggestions.length > 0 && (
            <ul className="absolute left-0 right-0 top-full mt-1 bg-white rounded-xl shadow-lg border border-gray-100 z-10 overflow-hidden">
              {suggestions.map((s, i) => (
                <li
                  key={s}
                  onMouseDown={() => addItem(s)}
                  className={`px-4 py-2.5 text-sm cursor-pointer ${
                    i === highlightedIndex ? 'bg-green-50 text-green-700' : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {s}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Unchecked items */}
        <div className="space-y-2">
          {unchecked.map(item => (
            <ItemRow key={item.id} item={item} onToggle={toggleItem} onDelete={deleteItem} />
          ))}
        </div>

        {/* Checked items */}
        {checked.length > 0 && (
          <div className="mt-6">
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-2">Checked off</p>
            <div className="space-y-2 opacity-60">
              {checked.map(item => (
                <ItemRow key={item.id} item={item} onToggle={toggleItem} onDelete={deleteItem} />
              ))}
            </div>
          </div>
        )}

        {items.length === 0 && (
          <p className="text-center text-gray-400 text-sm py-8">No items yet — add one above.</p>
        )}
      </div>
    </main>
  )
}

function ItemRow({
  item,
  onToggle,
  onDelete,
}: {
  item: ListItem
  onToggle: (item: ListItem) => void
  onDelete: (id: string) => void
}) {
  return (
    <div className="bg-white rounded-xl shadow-sm px-4 py-3 flex items-center gap-3">
      <button
        onClick={() => onToggle(item)}
        className={`w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition ${
          item.checked
            ? 'bg-green-500 border-green-500 text-white'
            : 'border-gray-300 hover:border-green-400'
        }`}
      >
        {item.checked && <span className="text-xs">✓</span>}
      </button>
      <span className={`flex-1 text-sm ${item.checked ? 'line-through text-gray-400' : 'text-gray-800'}`}>
        {item.name}
      </span>
      <button
        onClick={() => onDelete(item.id)}
        className="text-gray-300 hover:text-red-400 transition text-base"
        title="Remove item"
      >
        ✕
      </button>
    </div>
  )
}
