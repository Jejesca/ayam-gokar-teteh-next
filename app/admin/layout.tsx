import { redirect } from 'next/navigation';
import AdminNav from './admin-nav';
import { getAdmin } from '@/lib/session';

export const dynamic = 'force-dynamic';

export default async function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const admin = await getAdmin();

  if (!admin) redirect('/login');

  return (
    <main id="main-content" className="page-shell">
      <div className="container">
        <div className="page-head admin-head">
          <div className="page-head-copy">
            <h1 className="page-title">Panel admin</h1>
            <p className="page-lede">{admin.email}</p>
          </div>
        </div>

        <AdminNav />
        {children}
      </div>
    </main>
  );
}
