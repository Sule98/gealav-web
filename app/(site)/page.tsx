import HomeExperience from "@/components/site/HomeExperience";
import { getNews } from "@/lib/news";

export default async function Home() {
  return <HomeExperience latestNews={(await getNews()).slice(0, 3)} />;
}
