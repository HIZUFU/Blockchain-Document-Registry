"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FingerPrintIcon } from "@heroicons/react/24/outline";
import { FaucetButton, RainbowKitCustomConnectButton } from "~~/components/scaffold-eth";

export const Header = () => {
  const pathname = usePathname();
  return (
    <header className="registry-header">
      <div className="registry-header-inner">
        <Link href="/" className="registry-brand">
          <FingerPrintIcon aria-hidden="true" />
          <span>Реестр документов</span>
        </Link>
        <nav className="registry-nav" aria-label="Разделы">
          <Link href="/" aria-current={pathname === "/" ? "page" : undefined}>Проверка</Link>
          <Link href="/register" aria-current={pathname === "/register" ? "page" : undefined}>Регистрация</Link>
        </nav>
        <div className="registry-wallet">
          <RainbowKitCustomConnectButton />
          <FaucetButton />
        </div>
      </div>
    </header>
  );
};
