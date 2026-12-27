import { ProfileView } from "@/components/profile/ProfileView";
import { PageHeader } from "@/components/ui/PageHeader";

export default function ProfilePage() {
  return (
    <>
      <PageHeader title="Profil" />
      <ProfileView />
    </>
  );
}