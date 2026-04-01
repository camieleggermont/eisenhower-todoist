import { redirect } from "next/navigation";
import { getAccessToken } from "@/lib/auth";

export default async function MatrixLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const token = await getAccessToken();

  if (!token) {
    redirect("/");
  }

  return <>{children}</>;
}
