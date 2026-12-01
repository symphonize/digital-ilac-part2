import { requireUser } from "@/lib/session";
import { Dashboard } from "@/screens/dashboard";

export default async function DashboardPage() {
  return <Dashboard user={await requireUser()} query={{}} />;
}
