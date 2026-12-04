import { Admissions } from "@/components/Admissions";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { SmoothScroll } from "@/components/SmoothScroll";
import { Timeline } from "@/components/timeline/Timeline";

export default function Page() {
  return (
    <SmoothScroll>
      <Header />
      <main>
        <Timeline />
        <Admissions />
      </main>
      <Footer />
    </SmoothScroll>
  );
}
