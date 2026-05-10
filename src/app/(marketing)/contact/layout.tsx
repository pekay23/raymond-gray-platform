import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact Us | Raymond Gray",
  description: "Get in touch with Raymond Gray for tailored facility management solutions, 24/7 technical support, and emergency repairs in Ghana.",
  openGraph: {
    title: "Contact Us | Raymond Gray",
    description: "Get in touch with Raymond Gray for tailored facility management solutions, 24/7 technical support, and emergency repairs in Ghana.",
    url: "https://raymond-gray.netlify.app/contact",
  }
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
