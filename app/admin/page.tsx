import type { Metadata } from 'next';
import { getAdmin } from '@/lib/admin-auth';
import AdminApp from './AdminApp';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Admin', robots: { index: false, follow: false } };

export default async function AdminPage() {
  // Only decides which screen to show first. Every /api/admin call re-checks the session itself.
  const admin = await getAdmin();
  return <AdminApp initialEmail={admin ? admin.email ?? '' : null} />;
}
