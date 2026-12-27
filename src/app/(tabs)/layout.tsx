import { AmbientBackground } from "@/components/layout/AmbientBackground";
import { TabBar } from "@/components/layout/TabBar";
import { ConfirmDeleteModal } from "@/components/library/ConfirmDeleteModal";
import { Notice } from "@/components/pwa/Notice";
import { OfflineBanner } from "@/components/pwa/OfflineBanner";
import { ServiceWorkerRegister } from "@/components/pwa/ServiceWorkerRegister";

export default function TabsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <AmbientBackground />
      <ServiceWorkerRegister />
      <OfflineBanner />
      <main className="mx-auto max-w-5xl px-5 pt-8 pb-28">{children}</main>
      <Notice />
      <ConfirmDeleteModal />
      <TabBar />
    </>
  );
}