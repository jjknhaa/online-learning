import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import LandingPage from "@/components/LandingPage";

export default async function Home() {
  const { userId } = await auth();

  if (userId) {
    // Redirect logged-in users to the new Welcome page
    redirect("/welcome");
  }

  return <LandingPage />;
}