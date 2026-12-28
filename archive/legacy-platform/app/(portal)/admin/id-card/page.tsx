import { MyIdCardViewer } from "@/components/portal/MyIdCardViewer";

export const metadata = {
  title: "My Digital ID | Admin Hub",
  description: "View your digital ID card.",
};

export default function AdminIdCardPage() {
  return <MyIdCardViewer />;
}
