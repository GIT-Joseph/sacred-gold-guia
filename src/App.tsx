import React from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { ScrollToTop } from './components/common/ScrollToTop';
import { WikiModalProvider } from './context/WikiModalContext';
import { HomePage } from './pages/HomePage';
import { PokedexPage } from './pages/PokedexPage';
import { PokemonDetailPage } from './pages/PokemonDetailPage';
import { GymsPage } from './pages/GymsPage';
import { LocationsPage } from './pages/LocationsPage';
import { EvolutionsPage } from './pages/EvolutionsPage';
import { ItemsPage } from './pages/ItemsPage';
import { EventsPage } from './pages/EventsPage';
import { TradesPage } from './pages/TradesPage';
import { ActionReplayPage } from './pages/ActionReplayPage';

export const App: React.FC = () => {
  return (
    <Router>
      <WikiModalProvider>
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<AppLayout />}>
            <Route index element={<HomePage />} />
            <Route path="pokedex" element={<PokedexPage />} />
            <Route path="pokedex/:id" element={<PokemonDetailPage />} />
            <Route path="gyms" element={<GymsPage />} />
            <Route path="locations" element={<LocationsPage />} />
            <Route path="evolutions" element={<EvolutionsPage />} />
            <Route path="items" element={<ItemsPage />} />
            <Route path="trades" element={<TradesPage />} />
            <Route path="events" element={<EventsPage />} />
            <Route path="action-replay" element={<ActionReplayPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </WikiModalProvider>
    </Router>
  );
};

export default App;
