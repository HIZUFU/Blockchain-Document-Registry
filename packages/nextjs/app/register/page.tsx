"use client";

import { type SubmitEvent, useState } from "react";
import { Hex, zeroHash } from "viem";
import { useAccount } from "wagmi";
import { DocumentDigest, parseDigest } from "~~/components/DocumentDigest";
import { useScaffoldWriteContract } from "~~/hooks/scaffold-eth";
import { getParsedError } from "~~/utils/scaffold-eth";

type Result = { state: "pending" | "success" | "error"; message: string; hash?: Hex };

export default function Register() {
  const [digest, setDigest] = useState("");
  const [result, setResult] = useState<Result>();
  const { isConnected, chainId } = useAccount();
  const { writeContractAsync, isMining } = useScaffoldWriteContract({ contractName: "DocumentRegistry" });

  async function register(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = parseDigest(digest);
    if (!parsed || parsed === zeroHash) {
      setResult({ state: "error", message: "Укажите ненулевой хеш SHA-256." });
      return;
    }
    if (!isConnected || chainId !== 31337) {
      setResult({ state: "error", message: "Подключите кошелёк к локальной сети Hardhat." });
      return;
    }
    setResult({ state: "pending", message: "Подтвердите транзакцию в кошельке." });
    try {
      const hash = await writeContractAsync({ functionName: "register", args: [parsed] }, {
        onBlockConfirmation: receipt => {
          if (receipt.status === "success") {
            setResult({ state: "success", message: "Документ зарегистрирован", hash: receipt.transactionHash });
          } else {
            setResult({ state: "error", message: "Блокчейн отклонил транзакцию." });
          }
        },
      });
      if (!hash) setResult({ state: "error", message: "Транзакция не была отправлена." });
    } catch (error) {
      const message = getParsedError(error);
      setResult({ state: "error", message: message.includes("Digest already registered")
        ? "Этот хеш уже зарегистрирован." : message });
    }
  }

  return (
    <div className="registry-main">
      <section className="registry-intro">
        <div><p className="registry-kicker">Запись в блокчейн</p><h1>Зарегистрировать документ</h1>
          <p>Выберите файл или введите готовый SHA-256. Подпись подтвердит, какой кошелёк добавил запись.</p></div>
      </section>
      <section className="card registry-card">
        <h2>Новая запись</h2>
        <form onSubmit={register}>
          <DocumentDigest value={digest} onChange={(value) => { setDigest(value); setResult(undefined); }}
            disabled={isMining || result?.state === "pending"} />
          <button className="btn btn-primary registry-submit" disabled={isMining || result?.state === "pending"}>
            {isMining ? "Обработка транзакции…" : "Зарегистрировать"}
          </button>
        </form>
        {result && <div role={result.state === "error" ? "alert" : "status"} className={"registry-result registry-" + result.state}>
          <strong>{result.message}</strong>
          {result.hash && <dl><dt>Транзакция</dt><dd><code>{result.hash}</code></dd></dl>}
        </div>}
      </section>
    </div>
  );
}
