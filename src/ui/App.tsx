import { Layout } from './Layout';
import { SettingsBar } from './settings/SettingsBar';
import { SolverView } from './solver/SolverView';

export function App() {
  return (
    <Layout settingsBar={<SettingsBar />}>
      <SolverView />
    </Layout>
  );
}
