import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Customers from './pages/Customers';
import PosPartners from './pages/PosPartners';
import Production from './pages/Production';
import Purchases from './pages/Purchases';
import Inventory from './pages/Inventory';
import Schedule from './pages/Schedule';
import Finance from './pages/Finance';
import Sales from './pages/Sales';

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/customers" element={<Customers />} />
        <Route path="/pos-partners" element={<PosPartners />} />
        <Route path="/sales" element={<Sales />} />
        <Route path="/production" element={<Production />} />
        <Route path="/purchases" element={<Purchases />} />
        <Route path="/inventory" element={<Inventory />} />
        <Route path="/schedule" element={<Schedule />} />
        <Route path="/finance" element={<Finance />} />
      </Routes>
    </Layout>
  );
}
