import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Adipozhi Restaurant — Menu",
  description: "Digital menu catalog for Adipozhi Family Restaurant",
};

export default function MenuLayout({ children }: { children: React.ReactNode }) {
  return children;
}
