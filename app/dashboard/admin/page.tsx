// app/dashboard/consultant/page.tsx

import { redirect } from 'next/navigation';

function HomeAdmin() {
  return redirect('/dashboard/admin/dashboard');
}

export default HomeAdmin;
