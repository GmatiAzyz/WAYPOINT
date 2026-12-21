import CustomerNavbar from "@/components/customer/CustomerNavbar";
import type { ReactNode } from "react";


export default function CustomerLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <CustomerNavbar />
      <main className="min-h-screen pt-(--navbar-height)">{children}</main>
    </>
  );
}
