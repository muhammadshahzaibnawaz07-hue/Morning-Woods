import HouseTour from "@/components/home/HouseTour";
import CollectionsRail from "@/components/home/CollectionsRail";
import FeaturedPieces from "@/components/home/FeaturedPieces";
import Stats from "@/components/home/Stats";
import ReviewsCarousel from "@/components/reviews/ReviewsCarousel";
import ReelsSection from "@/components/reels/ReelsSection";
import { dataSource } from "@/lib/data/repository";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [categories, reviews, homeContent, featuredPieces] = await Promise.all([
    dataSource.getCategories(),
    dataSource.getReviews(),
    dataSource.getHomeContent(),
    dataSource.getFeaturedPieces()
  ]);

  return (
    <div id="index">
      <HouseTour />
      <CollectionsRail categories={categories.filter((category) => category.status === "published")} />
      <FeaturedPieces pieces={featuredPieces} />
      <Stats items={homeContent.stats} />
      <ReviewsCarousel reviews={reviews} />
      <ReelsSection />
    </div>
  );
}
