import { supabase } from "../lib/supabase"

type CreateUserInput = {
    googleId: string
    email: string
    name: string
    givenName: string
    familyName: string
    picture: string
}

export async function createUser(input: CreateUserInput) {
    const { data, error } = await supabase.from('users').insert([
        {
            google_id: input.googleId,
            email: input.email,
            name: input.name,
            given_name: input.givenName,
            family_name: input.familyName,
            picture: input.picture,
        },
    ])

    if (error) {
        console.error('Error creating user:', error)
        throw error
    }

    return data
}
