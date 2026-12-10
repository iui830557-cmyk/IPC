import { Routes } from '@angular/router';
import { DashboardShell } from './layout/dashboard-shell';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: '/overview',
  },
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login').then((m) => m.LoginPage),
  },
  {
    path: '',
    component: DashboardShell,
    children: [
      {
        path: 'overview',
        loadComponent: () => import('./pages/overview/overview').then((m) => m.OverviewPage),
      },
      {
        path: 'overview/filter-result',
        loadComponent: () =>
          import('./pages/filter-result/filter-result').then((m) => m.FilterResultPage),
      },
      {
        path: 'overview/critical-alerts',
        loadComponent: () =>
          import('./pages/critical-alerts/critical-alerts').then((m) => m.CriticalAlertsPage),
      },
      {
        path: 'overview/critical-alerts/details',
        pathMatch: 'full',
        redirectTo: '/overview/critical-alerts',
      },
      {
        path: 'survey-level',
        loadComponent: () =>
          import('./pages/survey-level/survey-level').then((m) => m.SurveyLevelPage),
      },
      {
        path: 'survey-level/domains',
        loadComponent: () =>
          import('./pages/survey-level/survey-domains').then((m) => m.SurveyDomainsPage),
      },
      {
        path: 'survey-level/subdomains',
        loadComponent: () =>
          import('./pages/survey-level/survey-subdomains').then(
            (m) => m.SurveySubdomainsPage
          ),
      },
      {
        path: 'survey-level/questions',
        loadComponent: () =>
          import('./pages/survey-level/survey-questions').then((m) => m.SurveyQuestionsPage),
      },
      {
        path: 'sector-level',
        loadComponent: () =>
          import('./pages/sector-level/sector-level').then((m) => m.SectorLevelPage),
      },
      {
        path: 'sector-level/governorate',
        loadComponent: () =>
          import('./pages/sector-level/sector-governorate').then(
            (m) => m.SectorGovernoratePage
          ),
      },
      {
        path: 'sector-level/facilities',
        loadComponent: () =>
          import('./pages/sector-level/sector-facilities').then(
            (m) => m.SectorFacilitiesPage
          ),
      },
      {
        path: 'sector-level/facility-surveys',
        loadComponent: () =>
          import('./pages/sector-level/sector-facility-surveys').then(
            (m) => m.SectorFacilitySurveysPage
          ),
      },
      {
        path: 'sector-level/survey-submissions',
        loadComponent: () =>
          import('./pages/sector-level/sector-survey-submissions').then(
            (m) => m.SectorSurveySubmissionsPage
          ),
      },
      {
        path: 'visit-results',
        loadComponent: () =>
          import('./pages/visit-results/visit-results').then((m) => m.VisitResultsPage),
      },
      {
        path: 'visit-results/directorate',
        loadComponent: () =>
          import('./pages/visit-results/visit-directorate').then(
            (m) => m.VisitDirectoratePage
          ),
      },
      {
        path: 'visit-results/hospitals',
        loadComponent: () =>
          import('./pages/visit-results/visit-hospitals').then((m) => m.VisitHospitalsPage),
      },
      {
        path: 'surveyor-statistics',
        loadComponent: () =>
          import('./pages/surveyor-statistics/surveyor-statistics').then(
            (m) => m.SurveyorStatisticsPage
          ),
      },
      {
        path: 'surveyor-statistics/surveys',
        loadComponent: () =>
          import('./pages/surveyor-statistics/surveyor-surveys').then(
            (m) => m.SurveyorSurveysPage
          ),
      },
      {
        path: 'surveyor-statistics/details',
        loadComponent: () =>
          import('./pages/surveyor-statistics/surveyor-survey-details').then(
            (m) => m.SurveyorSurveyDetailsPage
          ),
      },
      {
        path: 'surveyor-statistics/submissions',
        loadComponent: () =>
          import('./pages/surveyor-statistics/surveyor-submissions').then(
            (m) => m.SurveyorSubmissionsPage
          ),
      },
      {
        path: 'survey-details/:surveyId',
        loadComponent: () =>
          import('./pages/survey-details/survey-details').then((m) => m.SurveyDetailsPage),
      },
      {
        path: 'survey-details',
        loadComponent: () =>
          import('./pages/survey-details/survey-details').then((m) => m.SurveyDetailsPage),
      },
      {
        path: 'action-plan',
        loadComponent: () =>
          import('./pages/action-plan/action-plan').then((m) => m.ActionPlanPage),
      },
      {
        path: 'action-plan/details/:id',
        loadComponent: () =>
          import('./pages/action-plan-details/action-plan-details').then(
            (m) => m.ActionPlanDetailsPage
          ),
      },
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'overview',
      },
    ],
  },
  {
    path: '**',
    redirectTo: '/overview',
  },
];
