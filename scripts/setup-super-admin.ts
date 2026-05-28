import { config } from 'dotenv';
config({ path: '.env.local', override: true });
config({ path: '.env', override: true });
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

async function main() {
  const email = 'admin1@raymondgray.org';
  const passwordText = 'Morph232#234';

  console.log(`Setting up super admin in Supabase Auth for ${email}...`);

  const { data: { users }, error: listError } = await supabase.auth.admin.listUsers();
  if (listError) {
    console.error('Error listing Supabase users:', listError);
    return;
  }

  const authUser = users.find(u => u.email === email);
  
  if (!authUser) {
    console.log('User not found in Supabase Auth, creating...');
    const { data, error } = await supabase.auth.admin.createUser({
      email: email,
      password: passwordText,
      email_confirm: true,
      user_metadata: { name: 'Super Admin' },
      app_metadata: { role: 'SUPER_ADMIN', status: 'APPROVED' }
    });

    if (error) {
      console.error('Failed to create user in Supabase Auth:', error);
      return;
    }
    console.log('Created Supabase Auth user:', data.user.id);
  } else {
    console.log('User already exists in Supabase Auth. Updating password and app_metadata...');
    await supabase.auth.admin.updateUserById(authUser.id, { 
      password: passwordText,
      app_metadata: { role: 'SUPER_ADMIN', status: 'APPROVED' }
    });
  }

  console.log('✅ Supabase Auth setup complete. Next, ensure SUPER_ADMIN_EMAIL is set in .env.local and restart the server.');
}

main().catch(console.error);
