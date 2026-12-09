import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto my-12 max-w-xl px-6">
      <h1 className="text-3xl font-semibold">Реестр документов</h1>
      <p className="my-4">Смарт-контракт записывает SHA-256 документа в локальной сети Hardhat.</p>
      <Link href="/debug" className="link">
        Открыть смарт-контракт
      </Link>
    </main>
  );
}
