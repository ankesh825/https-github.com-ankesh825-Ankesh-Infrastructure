import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Client Registration | Ankesh Infrastructure",
  robots: {
    index: false,
    follow: false,
  },
};

export default function RegisterLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
