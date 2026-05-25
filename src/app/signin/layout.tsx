import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sign In | Raymond Gray",
  description: "Sign in to access the Raymond Gray administration portal.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
