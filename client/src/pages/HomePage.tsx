import HeroSlider from '../components/HeroSlider';
import TalentSection from '../components/TalentSection';
import LearningSection from '../components/LearningSection';
import AdmissionsSection from '../components/AdmissionsSection';

export default function HomePage() {
  return (
    <div>
      <HeroSlider />
      <LearningSection />
      <TalentSection />
      <AdmissionsSection />
    </div>
  );
}