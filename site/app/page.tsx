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
        {/* Zone 4 replaces this strip once the finished cup is approved. */}
        <section className="next"><p>כאן יבוא אזור 4, החטיף. הוא ייבנה אחרי אישור הכוס המוכנה.</p></section>
      </main>
    </>
  );
}
