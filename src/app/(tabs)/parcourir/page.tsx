import { BrowseView } from "@/components/browse/BrowseView";
import { PageHeader } from "@/components/ui/PageHeader";

export default function BrowsePage() {
  return (
    <>
      <PageHeader title="Parcourir" />
      <BrowseView />
    </>
  );
}