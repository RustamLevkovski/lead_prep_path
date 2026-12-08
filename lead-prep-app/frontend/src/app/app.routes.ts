import { Routes } from '@angular/router';
import { authGuard } from './core/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/dashboard/dashboard.component').then((m) => m.DashboardComponent),
  },
  {
    path: 'study/:deckId',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/study/study.component').then((m) => m.StudyComponent),
  },
  {
    path: 'glossary',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/glossary/glossary.component').then((m) => m.GlossaryComponent),
  },
  {
    path: 'cards',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/cards/cards.component').then((m) => m.CardsBankComponent),
  },
  {
    path: 'quiz',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/quiz/quiz.component').then((m) => m.QuizComponent),
  },
  {
    path: 'reader',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/reader/reader.component').then((m) => m.ReaderComponent),
  },
  {
    path: 'reader/:chapterId',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/reader/reader.component').then((m) => m.ReaderComponent),
  },
  {
    path: 'podcasts',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/podcasts/podcasts.component').then((m) => m.PodcastsComponent),
  },
  {
    path: 'whitelist',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/whitelist/whitelist.component').then((m) => m.WhitelistComponent),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
