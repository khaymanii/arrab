import { AdminShell } from "@/components/admin/AdminShell";
import { requireAdmin } from "@/lib/auth";
import { getProfile } from "@/lib/content/store";

export default async function StudioAdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const profile = await getProfile();

  return (
    <AdminShell studioName={profile.name} sampleContent={profile.sampleContent}>
      {children}
    </AdminShell>
  );
}
