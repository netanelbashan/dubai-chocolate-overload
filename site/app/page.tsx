import Header from "@/components/Header";
import Loader from "@/components/Loader";
import World from "@/components/World";

export default function Home() {
  return (
    <>
      <Loader />
      <Header />
      <main id="main">
        <World />
        {/* Zone 3, the finished cup, replaces this strip once the journey is approved. */}
        <section id="ready" className="next"><p>כאן תחכה הכוס המוכנה. האזור ייבנה אחרי אישור המסע.</p></section>
      </main>
    </>
  );
}
