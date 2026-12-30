import { CvScreen } from "@/features/resume/cv-screen";
import { cvMetadata } from "@/lib/metadata";

export const generateMetadata = () => cvMetadata("lo");

export default function Page() {
  return <CvScreen lang="lo" />;
}
