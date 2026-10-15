import { createBrowserRouter, Navigate } from 'react-router-dom';
import Login from '@/pages/Login';
import AdminLayout from '@/layouts/AdminLayout';
import Dashboard from '@/pages/Dashboard';
import ZoneList from '@/pages/Zones';
import ConsumerList from '@/pages/Consumers';
import BillingSummary from '@/pages/Billing';
import Settings from '@/pages/Settings';
import RequireAuth from '@/components/RequireAuth';
import Landing from '@/pages/Landing';
import ConsumerLogin from '@/pages/ConsumerLogin';
import PublicDashboardPage from '@/pages/PublicDashboard';
import TestReportConsumerPage from '@/pages/TestReportConsumer';
import TestReportWTPPage from '@/pages/TestReportWTP';
import TrackApplicationStatus from '@/pages/TrackApplicationStatus';
import ThirdPartyVerification from '@/pages/ThirdPartyVerification';
import ConsumerLayout from '@/layouts/ConsumerLayout';
import RequireConsumerAuth from '@/components/RequireConsumerAuth';
import ConsumerDashboard from '@/pages/ConsumerDashboard';
import ConsumerPayBill from '@/pages/ConsumerPayBill';
import ConsumerProfile from '@/pages/ConsumerProfile';
import ConsumerApplicationStatus from '@/pages/ConsumerApplicationStatus';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Landing />,
  },
  {
    path: '/login',
    element: <Login />,
  },
  {
    path: '/consumer-login',
    element: <ConsumerLogin />,
  },
  {
    path: '/public-dashboard',
    element: <PublicDashboardPage />,
  },
  {
    path: '/water-quality/consumer-connections',
    element: <TestReportConsumerPage />,
  },
  {
    path: '/water-quality/wtps',
    element: <TestReportWTPPage />,
  },
  {
    path: '/track-application',
    element: <TrackApplicationStatus />,
  },
  {
    path: '/third-party-verification',
    element: <ThirdPartyVerification />,
  },
  {
    path: '/admin',
    element: <RequireAuth><AdminLayout /></RequireAuth>,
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
    path: '/consumer',
    element: <RequireConsumerAuth><ConsumerLayout /></RequireConsumerAuth>,
    children: [
      {
        path: '',
        element: <Navigate to="/consumer/dashboard" replace />,
      },
      {
        path: 'dashboard',
        element: <ConsumerDashboard />,
      },
      {
        path: 'pay-bill',
        element: <ConsumerPayBill />,
      },
      {
        path: 'profile',
        element: <ConsumerProfile />,
      },
      {
        path: 'application-status',
        element: <ConsumerApplicationStatus />,
      }
    ]
  },
  {
    path: '*',
    element: <Navigate to="/login" replace />,
  }
]);

