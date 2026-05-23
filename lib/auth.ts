import { cookies } from 'next/headers';
import { supabaseClient } from './supabase-client';

export async function getCurrentUser() {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get('sb-access-token')?.value;

  if (!accessToken) {
    return null;
  }

  const { data, error } = await supabaseClient.auth.getUser(accessToken);

  if (error) {
    return null;
  }

  return data.user;
}
