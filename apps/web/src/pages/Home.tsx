import { useNavigate } from 'react-router-dom';
import { loadConfig } from '@wr/shared';
import { useGameStore } from '../store/gameStore';
import { HomeView } from './HomeView';

export function Home() {
  const navigate = useNavigate();
  const start = useGameStore((s) => s.start);
  const config = loadConfig();

  return (
    <HomeView
      onStart={() => {
        start();
        navigate('/game');
      }}
      companyCount={config.naming_table.companies.length}
      backgroundRows={config.background_probability.rows.length}
    />
  );
}
