import { ImportButton } from "@/components/library/ImportButton";
import { LibraryView } from "@/components/library/LibraryView";
import { PageHeader } from "@/components/ui/PageHeader";

export default function LibraryPage() {
  return (
    <>
      <PageHeader title="Bibliothèque" action={<ImportButton />} />
      <LibraryView />
    </>
  );
}
