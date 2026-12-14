import type { ReactNode } from "react";

export default function UserLayout({
  children,
  modal,
}: {
  children: ReactNode;
  modal: ReactNode;
}) {
  return <>{children}{modal}</>;
}
