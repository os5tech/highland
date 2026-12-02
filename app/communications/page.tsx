import { redirect } from "next/navigation";
import { CommunicationCenterPage } from "@/app/_components/communications/CommunicationCenterPage";
import { getCurrentSession } from "@/src/server/auth/current-session";
import { getDashboardSecurityContext } from "@/src/server/controllers/dashboardController";

export const dynamic = "force-dynamic";

type CommunicationsRouteProps = {
  searchParams?: Promise<{ perspective?: string; view?: string }>;
};

export default async function CommunicationsRoute({ searchParams }: CommunicationsRouteProps) {
  const session = await getCurrentSession();

  if (!session) {
    redirect("/login");
  }

  const resolvedSearchParams = await searchParams;
  const security = getDashboardSecurityContext(session, resolvedSearchParams?.perspective);

  if (!security.permissions.canManagePayroll) {
    redirect("/");
  }

  const requestedView = resolvedSearchParams?.view;
  const initialView = requestedView === "teams" || requestedView === "exceptions" ? requestedView : "email";

  return <CommunicationCenterPage initialView={initialView} security={security} />;
}
