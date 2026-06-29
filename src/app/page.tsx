import { fetchAllIntelligence, fetchHistoryOnThisDay, fetchDailyBlogs } from "@/lib/api";
import { HomeClient } from "@/components/HomeClient";

// Revalidate data every 10 minutes
export const revalidate = 600;

export default async function Home() {
  const [intelligence, history, blogs] = await Promise.all([
    fetchAllIntelligence(),
    fetchHistoryOnThisDay(),
    fetchDailyBlogs()
  ]);

  const data = {
    ...intelligence,
    history,
    blogs
  };

  return <HomeClient data={data} />;
}
