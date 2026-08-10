import { createBrowserRouter, Navigate } from 'react-router-dom';
import Login from '@/pages/Login';
import AdminLayout from '@/layouts/AdminLayout';
import Dashboard from '@/pages/Dashboard';
import ZoneList from '@/pages/Zones';
import ConsumerList from '@/pages/Consumers';
import BillingSummary from '@/pages/Billing';
import Settings from '@/pages/Settings';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Navigate to="/login" replace />,
  },
  {
    path: '/login',
    element: <Login />,
  },
  {
    path: '/admin',
    element: <AdminLayout />,
    children: [
      {
        path: '',
        element: <Navigate to="/admin/dashboard" replace />,
      },
      {
        path: 'dashboard',
        element: <Dashboard />,
      },
      {
        path: 'zones',
        element: <ZoneList />,
      },
      {
        path: 'consumers',
        element: <ConsumerList />,
      },
      {
        path: 'billing',
        element: <BillingSummary />,
      },
      {
        path: 'settings',
        element: <Settings />,
      },
    ]
  },
  {
    path: '*',
    element: <Navigate to="/login" replace />,
  }
]);
