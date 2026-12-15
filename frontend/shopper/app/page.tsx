import HeroSlider from "@/components/pagesUI/homeUI/hero";
import NewArrivalSlider from "@/components/pagesUI/homeUI/newArrival";
import ReviewSection from "@/components/pagesUI/homeUI/review";
import Section1 from "@/components/pagesUI/homeUI/section1";

export default function Home() {

  // const router = useRouter()
  return (
    <div className="dark:bg-black">
      <div>
        <HeroSlider />
      </div>
      <main className=" w-full px-15 max-mobile:px-7 bg-[#F7F7F7] dark:bg-black sm:items-start">
        <Section1 />
        <NewArrivalSlider />
        <ReviewSection />
      </main>
    </div>
  );
}
