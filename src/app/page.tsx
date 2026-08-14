"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    router.replace(localStorage.getItem("token") ? "/dashboard" : "/auth/login");
  }, [router]);

  return <main className="p-8">Loading...</main>;
}
