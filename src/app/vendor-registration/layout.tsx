import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Vendor Registration | Ankesh Infrastructure",
  robots: {
    index: false,
    follow: false,
  },
};

export default function VendorRegistrationLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
