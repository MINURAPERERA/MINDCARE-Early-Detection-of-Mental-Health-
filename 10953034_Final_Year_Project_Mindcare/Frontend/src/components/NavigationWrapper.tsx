"use client";
import { usePathname } from "next/navigation";
import SideNav from "./SideNav";
import BottomNav from "./BottomNav";
const AUTH_ROUTES = ["/login", "/register"];

export default function NavigationWrapper() {
  const pathname = usePathname();

  if (AUTH_ROUTES.includes(pathname)) return null;

  return (
    <>
      {/* Desktop sidebar */}
      <SideNav />
      {/* Mobile bottom nav */}
      <BottomNav />
    </>
  );
}
