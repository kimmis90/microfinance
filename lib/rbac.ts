import { cookies } from 'next/headers';
import { supabaseClient } from './supabase-client';
import { getUserBySupabaseId } from './services/user-service';

export async function getCurrentLocalUser() {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get('sb-access-token')?.value;
  if (!accessToken) return null;

  const { data, error } = await supabaseClient.auth.getUser(accessToken);
  if (error || !data.user) return null;

  const local = await getUserBySupabaseId(data.user.id);
  return { supabaseUser: data.user, localUser: local };
}

export async function requireRole(allowed: string[]) {
  const result = await getCurrentLocalUser();
  if (!result?.localUser) return null;
  if (!allowed.includes(result.localUser.role)) return null;
  return result.localUser;
}
