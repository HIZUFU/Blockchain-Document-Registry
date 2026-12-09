"use client";

import { ChangeEvent, useRef, useState } from "react";
import { Hex } from "viem";

const digestPattern = /^(0x)?[0-9a-f]{64}$/i;
const maxFileSize = 16 * 1024 * 1024;

export function parseDigest(value: string): Hex | null {
  const clean = value.trim().toLowerCase();
  if (!digestPattern.test(clean)) return null;
  return ("0x" + clean.replace(/^0x/, "")) as Hex;
}

export function DocumentDigest({ value, onChange, disabled }: {
  value: string;
  onChange: (digest: string) => void;
  disabled?: boolean;
}) {
  const [fileStatus, setFileStatus] = useState("");
  const [isHashing, setIsHashing] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  async function digestFile(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    onChange("");
    if (file.size > maxFileSize) {
      input.value = "";
      setFileStatus("Для расчёта хеша выберите файл до 16 МиБ.");
      return;
    }
    setIsHashing(true);
    setFileStatus("Вычисляется SHA-256…");
    try {
      const digest = await crypto.subtle.digest("SHA-256", await file.arrayBuffer());
      const hex = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
      onChange("0x" + hex);
      setFileStatus("Хеш рассчитан для файла «" + file.name + "».");
    } catch {
      input.value = "";
      setFileStatus("Браузер не смог вычислить SHA-256.");
    } finally {
      setIsHashing(false);
    }
  }

  function editDigest(event: ChangeEvent<HTMLInputElement>) {
    if (fileInput.current) fileInput.current.value = "";
    setFileStatus("");
    onChange(event.currentTarget.value);
  }

  return (
    <>
      <label className="registry-label">Документ
        <input aria-label="Документ" className="file-input registry-file" type="file" onChange={digestFile}
          ref={fileInput} disabled={disabled || isHashing} />
      </label>
      {fileStatus && <p className="registry-help" role="status">{fileStatus}</p>}
      <label className="registry-label">Хеш SHA-256
        <input className="input registry-hash" value={value}
          onChange={editDigest} placeholder="64 шестнадцатеричных символа"
          autoComplete="off" spellCheck={false} disabled={disabled || isHashing} />
      </label>
    </>
  );
}
