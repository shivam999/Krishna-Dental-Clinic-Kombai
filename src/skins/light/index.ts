import { lazy } from 'react';
import type { Skin } from '../types';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HomePage } from './pages/HomePage';

/**
 * Light skin: the v8 "clinical teal and crisp white" presentation layer.
 * It must stay prop-compatible with the dark skin (enforced by the Skin type).
 */
export const lightSkin: Skin = {
  Header,
  Footer,
  HomePage,
  AwardsPage: lazy(() => import('./pages/AwardsPage').then((m) => ({ default: m.AwardsPage }))),
  BookingPage: lazy(() => import('./pages/BookingPage').then((m) => ({ default: m.BookingPage }))),
  ClinicDeskPage: lazy(() => import('./pages/ClinicDeskPage').then((m) => ({ default: m.ClinicDeskPage }))),
  ShoutOutPage: lazy(() => import('./pages/ShoutOutPage').then((m) => ({ default: m.ShoutOutPage }))),
  TreatmentsPage: lazy(() => import('./pages/TreatmentsPage').then((m) => ({ default: m.TreatmentsPage }))),
  VisionPage: lazy(() => import('./pages/VisionPage').then((m) => ({ default: m.VisionPage }))),
};

export default lightSkin;
