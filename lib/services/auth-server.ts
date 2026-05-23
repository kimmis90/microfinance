import { supabaseAdmin } from '@/lib/supabase-admin';
import { supabaseClient } from '@/lib/supabase-client';
import { prisma } from '@/lib/db';
import { env } from '@/lib/env';

export async function createUserWithEmail({ email, password, fullName }: { email: string; password: string; fullName?: string }) {
  if (!env.SUPABASE_SERVICE_KEY) throw new Error('SUPABASE_SERVICE_KEY not configured');

  // Create user via Supabase admin
  const { data, error } = await supabaseAdmin.auth.admin.createUser({
    email,
    password,
    user_metadata: { fullName }
  } as any);

  if (error) throw error;

  const supabaseId = (data?.user as any)?.id;

  // Create a record in our DB
  const user = await prisma.user.create({
    data: {
      email,
      name: fullName,
      supabaseId: supabaseId ?? undefined
    }
  });

  return user;
}

export async function signInWithEmail({ email, password }: { email: string; password: string }) {
  // Use public client to sign in and obtain session
  const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password } as any);

  if (error) throw error;

  return data;
}
