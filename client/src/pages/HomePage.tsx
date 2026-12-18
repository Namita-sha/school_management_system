import HeroSlider from '../components/HeroSlider';
import TalentSection from '../components/TalentSection';
import LearningSection from '../components/LearningSection';
import AdmissionsSection from '../components/AdmissionsSection';
import useDocumentTitle from '../hooks/useDocumentTitle';

export default function HomePage() {
  useDocumentTitle();
  return (
    <div>
      <HeroSlider />
      <LearningSection />
      <TalentSection />
      <AdmissionsSection />
    </div>
  );
}