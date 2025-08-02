import { supabase } from "../lib/supabase"

export const getUserIdByEmail = async (email: string): Promise<string | null> => {
  const { data, error } = await supabase
    .from('users')
    .select('id')
    .eq('email', email)
    .single()

  if (error) {
    console.error('Failed to fetch user ID:', error.message)
    return null
  }

  return data?.id ?? null
}