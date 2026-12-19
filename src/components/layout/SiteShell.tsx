import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { ScrollProgress } from "@/components/motion/ScrollProgress";
import { getNavigation, getPageContent, getSettings } from "@/lib/data";

/** Server-rendered navbar + footer around a public page's content. */
export default async function SiteShell({ children }: { children: React.ReactNode }) {
  const [navigation, settings, home] = await Promise.all([getNavigation(), getSettings(), getPageContent("home")]);

  return (
    <>
      <ScrollProgress />
      <Navbar navigation={navigation} settings={settings} />
      {children}
      <Footer navigation={navigation} settings={settings} portfolio={home.portfolio.items ?? []} />
    </>
  );
}
