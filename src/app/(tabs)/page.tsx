import { HomeView } from "@/components/home/HomeView";
import { WelcomeBanner } from "@/components/home/WelcomeBanner";
import { PageHeader } from "@/components/ui/PageHeader";

export default function HomePage() {
  return (
    <>
      {/* relative z-20 : la liste de recherche reste au-dessus pendant l'apparition */}
      <div className="animate-fade-up relative z-20">
        <PageHeader title="Lyra" />
      </div>
      <WelcomeBanner />
      <HomeView />
    </>
  );
}