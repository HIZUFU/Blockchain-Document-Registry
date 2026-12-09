"use client";

import { type SubmitEvent, useState } from "react";
import { Address } from "@scaffold-ui/components";
import Link from "next/link";
import { Hex, zeroAddress } from "viem";
import { DocumentDigest, parseDigest } from "~~/components/DocumentDigest";
import { useScaffoldReadContract } from "~~/hooks/scaffold-eth";

export default function Home() {
  const [digest, setDigest] = useState("");
  const [requested, setRequested] = useState<Hex>();
  const [error, setError] = useState("");
  const query = useScaffoldReadContract({
    contractName: "DocumentRegistry", functionName: "lookup", args: [requested],
    query: { enabled: requested !== undefined },
  });
  const { data: count } = useScaffoldReadContract({ contractName: "DocumentRegistry", functionName: "recordCount" });

  function lookup(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = parseDigest(digest);
    if (!parsed) {
      setError("Укажите 64 шестнадцатеричных символа или выберите документ.");
      setRequested(undefined);
      return;
    }
    setError("");
    if (parsed === requested) void query.refetch();
    else setRequested(parsed);
  }

  return (
    <div className="registry-main">
      <section className="registry-intro">
        <div><p className="registry-kicker">Проверка целостности</p><h1>Проверить документ</h1>
          <p>Найдите запись по SHA-256. Файл обрабатывается в браузере.</p></div>
        <aside className="registry-count"><span>Записей в реестре</span><strong>{count?.toString() ?? "—"}</strong></aside>
      </section>
      <section className="card registry-card">
        <h2>Поиск записи</h2>
        <form onSubmit={lookup}>
          <DocumentDigest value={digest} onChange={(value) => { setDigest(value); setError(""); setRequested(undefined); }} />
          <button className="btn btn-primary registry-submit" disabled={query.isFetching && !!requested}>Найти запись</button>
        </form>
        {error && <p className="registry-result registry-error" role="alert">{error}</p>}
        {requested && query.isFetching && <p className="registry-result" role="status">Читаем данные контракта…</p>}
        {requested && !query.isFetching && query.isError && <p className="registry-result registry-error" role="alert">Узел реестра сейчас недоступен.</p>}
        {requested && !query.isFetching && query.data && (
          query.data[0] !== zeroAddress
            ? <div className="registry-result registry-success" role="status">
                <strong>Запись найдена</strong>
                <dl><dt>Зарегистрировал</dt><dd><Address address={query.data[0]} /></dd>
                  <dt>Время блока</dt><dd>{new Date(Number(query.data[1]) * 1000).toLocaleString("ru-RU")}</dd></dl>
              </div>
            : <p className="registry-result" role="status">Для этого хеша записей нет. <Link href="/register">Зарегистрировать документ</Link></p>
        )}
      </section>
    </div>
  );
}
