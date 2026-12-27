import { Notice } from "@/components/pwa/Notice";
import { OfflineBanner } from "@/components/pwa/OfflineBanner";
import { ServiceWorkerRegister } from "@/components/pwa/ServiceWorkerRegister";
import { ReaderView } from "@/components/reader/ReaderView";
import { books } from "@/data/books";
import { Suspense } from "react";

// Une page préparée au build pour chaque livre
export function generateStaticParams() {
  // "import" : la page des livres importés
  return [...books.map((book) => ({ id: book.id })), { id: "import" }];
}

export default async function ReadPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return (
    <>
      <ServiceWorkerRegister />
      <OfflineBanner />
      <Suspense fallback={<p className="p-8">Chargement…</p>}>
        <ReaderView id={id} />
      </Suspense>
      <Notice />
    </>
  );
}