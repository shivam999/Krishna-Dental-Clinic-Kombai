import { lazy } from 'react';
import { Footer } from '../../components/Footer';
import { Header } from '../../components/Header';
import { HomePage } from '../../pages/HomePage';

/**
 * Dark skin: the v11 "obsidian" presentation layer.
 * Pages other than Home are lazy-loaded to keep the first load small.
 */
export const darkSkin = {
  Header,
  Footer,
  HomePage,
  AwardsPage: lazy(() => import('../../pages/AwardsPage').then((m) => ({ default: m.AwardsPage }))),
  BookingPage: lazy(() => import('../../pages/BookingPage').then((m) => ({ default: m.BookingPage }))),
  ClinicDeskPage: lazy(() =>
    import('../../pages/ClinicDeskPage').then((m) => ({ default: m.ClinicDeskPage })),
  ),
  ShoutOutPage: lazy(() => import('../../pages/ShoutOutPage').then((m) => ({ default: m.ShoutOutPage }))),
  TreatmentsPage: lazy(() =>
    import('../../pages/TreatmentsPage').then((m) => ({ default: m.TreatmentsPage })),
  ),
  VisionPage: lazy(() => import('../../pages/VisionPage').then((m) => ({ default: m.VisionPage }))),
};

export default darkSkin;
