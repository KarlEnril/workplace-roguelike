import { Navigate, useNavigate } from 'react-router-dom';
import { useGameStore } from '../store/gameStore';
import { CreateCharacterScreen } from '../screens/CreateCharacterScreen';
import { RollBackgroundScreen } from '../screens/RollBackgroundScreen';
import { ChooseRouteScreen } from '../screens/ChooseRouteScreen';
import { SelectTierScreen } from '../screens/SelectTierScreen';
import { InterviewScreen } from '../screens/InterviewScreen';
import { EmploymentScreen } from '../screens/EmploymentScreen';
import { CivilScreen } from '../screens/CivilScreen';
import { EnterCompanyScreen } from '../screens/EnterCompanyScreen';
import { EventScreen } from '../screens/EventScreen';
import { FreeActionScreen } from '../screens/FreeActionScreen';
import { Milestone3EndScreen } from '../screens/Milestone3EndScreen';
import { EndingScreen } from '../screens/EndingScreen';
import { ReporterScreen } from '../screens/ReporterScreen';
import { NewsReportScreen } from '../screens/NewsReportScreen';

export function GameFlow() {
  const phase = useGameStore((s) => s.phase);
  const restart = useGameStore((s) => s.restart);
  const navigate = useNavigate();

  if (phase === 'menu') return <Navigate to="/" replace />;

  const exitToMenu = () => {
    restart();
    navigate('/');
  };

  const screen = (() => {
    switch (phase) {
      case 'create_character':
        return <CreateCharacterScreen />;
      case 'roll_background':
        return <RollBackgroundScreen />;
      case 'choose_route':
        return <ChooseRouteScreen />;
      case 'select_company_tier':
        return <SelectTierScreen />;
      case 'employment_interview':
      case 'civil_interview':
        return <InterviewScreen />;
      case 'judge_employment':
        return <EmploymentScreen />;
      case 'civil_select_position':
      case 'civil_written':
      case 'civil_political_review':
        return <CivilScreen />;
      case 'enter_company':
        return <EnterCompanyScreen />;
      case 'event':
        return <EventScreen />;
      case 'free_action':
        return <FreeActionScreen />;
      case 'milestone3_end':
        return <Milestone3EndScreen />;
      case 'ending':
        return <EndingScreen />;
      case 'reporter_observe':
        return <ReporterScreen />;
      case 'news_report':
        return <NewsReportScreen />;
      default:
        return null;
    }
  })();

  return (
    <>
      <header className="topbar">
        <span className="brand">职场肉鸽</span>
        <button className="exit" onClick={exitToMenu}>
          返回菜单
        </button>
      </header>
      {screen}
    </>
  );
}
