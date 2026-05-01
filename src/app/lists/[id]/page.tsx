import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import ListClient from './ListClient'

export default async function ListPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/')

  const { data: list } = await supabase
    .from('lists')
    .select('*')
    .eq('id', id)
    .eq('user_id', user.id)
    .single()

  if (!list) redirect('/dashboard')

  const { data: items } = await supabase
    .from('list_items')
    .select('*')
    .eq('list_id', id)
    .order('created_at', { ascending: true })

  const { data: groceryItems } = await supabase
    .from('grocery_items')
    .select('name')
    .order('name', { ascending: true })

  return (
    <ListClient
      list={list}
      initialItems={items ?? []}
      groceryItems={(groceryItems ?? []).map(g => g.name)}
    />
  )
}
