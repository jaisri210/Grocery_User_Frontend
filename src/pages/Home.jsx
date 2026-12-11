import { Hero } from "../components/Hero";
import { Category } from "../components/Category";
import { FeaturedProducts } from "../components/FeaturedProducts.jsx";
import { OffersBanner } from "../components/OffersBanner";
import { TrustHighlights } from "../components/TrustHighlights";

export const Home = ({ searchQuery }) => (
  <>
    <Hero />
    <Category />
    <FeaturedProducts searchQuery={searchQuery} />
    <OffersBanner />
    <TrustHighlights />
  </>
);
