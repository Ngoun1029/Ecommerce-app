import { getAdminsOverview } from "@/services/admins/overviews";
import OverviewClient from "./OverviewClientPage";

export default async function AdminOverviewPage() {
  const { data } = await getAdminsOverview(); // server fetch

  return <OverviewClient data={data} />;
}
