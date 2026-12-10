import { Injectable, computed, signal } from '@angular/core';

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  unread: boolean;
}

export interface HospitalTargetItem {
  name: string;
  percentage: number;
}

export interface CriticalAlertSummary {
  id: string;
  alert: string;
  hospitalsCount: number;
  surveysCount: number;
  lastRaised: string;
  hospitalLabel: string;
}

export interface CriticalAlertDetailRow {
  hospital: string;
  division: string;
  survey: string;
  question: string;
  surveyor: string;
  date: string;
}

export interface LatestSurveyRow {
  id: string;
  survey: string;
  surveyFull?: string;
  surveyor: string;
  surveyorFull?: string;
  submittedAt: string;
  relatedTo: string;
  relatedToFull?: string;
  score: string;
  sector: string;
  governorate: string;
  facility?: string;
  coSurveyors?: string[];
}

export interface OverviewFilterState {
  sector: string;
  governorate: string;
  facility: string;
  surveyor: string;
  date: string;
}

export const DEFAULT_OVERVIEW_FILTER: OverviewFilterState = {
  sector: 'Curative Sector',
  governorate: 'Cairo',
  facility: 'Kasr Al-Aini Hospital',
  surveyor: 'Hassan Mohamed',
  date: '01/01/2024 - 09/01/2024',
};

export const EMPTY_OVERVIEW_FILTER: OverviewFilterState = {
  sector: '',
  governorate: '',
  facility: '',
  surveyor: '',
  date: '',
};

export interface SurveyorSurveyRow {
  id: string;
  survey: string;
  surveyor: string;
  submittedAt: string;
  status: 'Pending' | 'Completed';
  percentage: number;
  sector: string;
  governorate: string;
  facility: string;
}

export interface ContributionEntry {
  id: string;
  author: string;
  date: string;
  text: string;
}

export interface ActionPlanItem {
  id: string;
  survey: string;
  surveyFull: string;
  surveyor: string;
  relatedTo: string;
  governorate: string;
  district: string;
  facility: string;
  division: string;
  domain: string;
  subdomain: string;
  question: string;
  questionFull: string;
  questionScore: string;
  selectedAnswer: string;
  creationDate: string;
  creationDateLong: string;
  submissionDate: string;
  status: 'In Progress' | 'Completed';
  sector: string;
  gapDescription: string;
  planDescription: string;
  contributions: ContributionEntry[];
}

export interface ActionPlanChartBar {
  label: string;
  value: number;
  color: string;
}

export interface HeaderActionButton {
  label: string;
  icon: string;
  action: () => void;
}

export interface SectorRow {
  id: string;
  sector: string;
  totalGovernorate: number;
  submission: number;
  average: number;
}

export interface GovernorateRow {
  id: string;
  governorate: string;
  totalHospitals: number;
  submission: number;
  average: number;
  facilitiesBelowTarget: string;
}

export interface FacilityRow {
  id: string;
  facility: string;
  totalSurveys: number;
  submission: number;
  average: number;
  vsTarget: string;
  status: 'Meets target' | 'Below target';
}

export interface FacilitySurveySummaryRow {
  id: string;
  survey: string;
  totalSubmission: number;
  average: number;
}

export interface SectorSurveySubmissionRow {
  id: string;
  survey: string;
  surveyor: string;
  submittedAt: string;
  status: 'In Progress' | 'Completed';
  percentage: number;
}

export interface SurveyLevelRow {
  id: string;
  survey: string;
  fullName: string;
  submission: number;
  completed: number;
  pending: number;
  average: number;
  domains: number;
  subdomains: number;
  questions: number;
  lastUpdated: string;
}

export interface SurveyStatusPairedBar {
  label: string;
  completed: number;
  pending: number;
}

export interface SurveyDomainRow {
  id: string;
  domain: string;
  average: number;
  subdomains: number;
  questions: number;
}

export interface SurveySubdomainRow {
  id: string;
  subdomain: string;
  average: number;
  questions: number;
}

export interface SurveyQuestionRow {
  id: string;
  question: string;
  fullQuestion: string;
  average: number;
}

export interface SurveyorSummaryRow {
  id: string;
  surveyor: string;
  role: string;
  submission: number;
  completed: number;
  pending: number;
  relatedTo: string;
  average: number;
  lastSubmission: string;
  sector: string;
  governorate: string;
  facility: string;
}

export interface SurveyorSurveySummaryRow {
  id: string;
  survey: string;
  totalSubmission: number;
  average: number;
}

export interface SurveyorDetailRow {
  id: string;
  survey: string;
  submission: number;
  completed: number;
  pending: number;
  expired: number;
  average: number;
  lastSubmission: string;
}

export interface VisitResultRow {
  id: string;
  name: string;
  average: number;
  jan: number;
  feb: number;
  mar: number;
  apr: number;
  may: number;
  jun: number;
}

@Injectable({ providedIn: 'root' })
export class HealthTrackStore {
  readonly sidebarCollapsed = signal(false);
  readonly mobileSidebarOpen = signal(false);
  readonly notificationsOpen = signal(false);
  readonly exportMenuOpen = signal(false);

  // Header dynamic controls set by active route page
  readonly breadcrumbs = signal<string[]>(['Reports', 'Overview']);
  readonly headerAction = signal<HeaderActionButton | null>(null);

  readonly notifications = signal<NotificationItem[]>([
    {
      id: 'n1',
      title: 'New Survey Submitted',
      message: 'A new survey has been successfully submitted and added to the performance dashboard.',
      unread: true,
    },
    {
      id: 'n2',
      title: 'New Survey Submitted',
      message: 'A new survey has been successfully submitted and added to the performance dashboard.',
      unread: false,
    },
    {
      id: 'n3',
      title: 'New Survey Submitted',
      message: 'A new survey has been successfully submitted and added to the performance dashboard.',
      unread: false,
    },
  ]);

  readonly unreadNotificationsCount = computed(
    () => this.notifications().filter((n) => n.unread).length
  );

  readonly hospitalsBelowTargetPage1: HospitalTargetItem[] = [
    { name: 'Al-Sofia Central', percentage: 62.8 },
    { name: 'Abu Kabir Central', percentage: 64.4 },
    { name: 'Zagazig General', percentage: 64.4 },
    { name: 'New Salhia Central', percentage: 65 },
    { name: 'Tellrak Central', percentage: 67 },
  ];

  readonly hospitalsBelowTargetPage2: HospitalTargetItem[] = [
    { name: 'Fakous Fever Hospital', percentage: 61.2 },
    { name: 'Belbeis Central', percentage: 63.5 },
    { name: 'Minya Al-Qamh Central', percentage: 66.1 },
    { name: 'Hehia Central', percentage: 68.4 },
    { name: 'Diarb Negm Central', percentage: 69.0 },
  ];

  readonly hospitalsMeetsTarget: HospitalTargetItem[] = [
    { name: 'Kasr Al-Aini Hospital', percentage: 88.4 },
    { name: 'El-Demerdash Hospital', percentage: 84.2 },
    { name: 'Alexandria Main', percentage: 81.5 },
    { name: 'Aswan University', percentage: 79.0 },
    { name: 'Mansoura Specialized', percentage: 76.8 },
  ];

  readonly criticalAlerts: CriticalAlertSummary[] = [
    {
      id: 'zero-stock-safety-supplies',
      alert: 'Zero stock of safety supplies',
      hospitalsCount: 4,
      surveysCount: 4,
      lastRaised: 'Jan 15, 2024',
      hospitalLabel: '4 hospitals',
    },
    {
      id: 'same-organism-cross-transmission',
      alert: 'Same-organism cross-transmission',
      hospitalsCount: 1,
      surveysCount: 1,
      lastRaised: 'Jan 15, 2024',
      hospitalLabel: '1 hospital',
    },
    {
      id: 'no-isolation-area',
      alert: 'No isolation area for droplet/airborne diseases',
      hospitalsCount: 1,
      surveysCount: 1,
      lastRaised: 'Jan 15, 2024',
      hospitalLabel: '1 hospital',
    },
    {
      id: 'inadequate-ppe',
      alert: 'Inadequate PPE for healthcare workers',
      hospitalsCount: 2,
      surveysCount: 1,
      lastRaised: 'Feb 20, 2024',
      hospitalLabel: '2 hospitals',
    },
    {
      id: 'lack-hand-sanitizing',
      alert: 'Lack of hand sanitizing stations',
      hospitalsCount: 3,
      surveysCount: 1,
      lastRaised: 'Mar 10, 2024',
      hospitalLabel: '3 hospitals',
    },
    {
      id: 'unclear-emergency-protocols',
      alert: 'Unclear emergency protocols for staff',
      hospitalsCount: 4,
      surveysCount: 2,
      lastRaised: 'Apr 05, 2024',
      hospitalLabel: '4 hospitals',
    },
    {
      id: 'insufficient-ventilation',
      alert: 'Insufficient ventilation in patient areas',
      hospitalsCount: 5,
      surveysCount: 1,
      lastRaised: 'May 25, 2024',
      hospitalLabel: '5 hospitals',
    },
    {
      id: 'delay-vaccination-rollout',
      alert: 'Delay in vaccination rollout',
      hospitalsCount: 6,
      surveysCount: 3,
      lastRaised: 'Jun 15, 2024',
      hospitalLabel: '6 hospitals',
    },
    {
      id: 'limited-telehealth-access',
      alert: 'Limited access to telehealth services',
      hospitalsCount: 7,
      surveysCount: 2,
      lastRaised: 'Jul 30, 2024',
      hospitalLabel: '7 hospitals',
    },
    {
      id: 'insufficient-virtual-options',
      alert: 'Insufficient availability of virtual healthcare options',
      hospitalsCount: 7,
      surveysCount: 2,
      lastRaised: 'Aug 15, 2024',
      hospitalLabel: '7 hospitals',
    },
  ];

  readonly alertDetailsRows: CriticalAlertDetailRow[] = [
    {
      hospital: 'Fakous Emergency',
      division: 'Emergency',
      survey: 'Patient Satisfaction',
      question: 'Safety supplies stock',
      surveyor: 'Hassan Mohamed',
      date: 'Jan 15, 2024',
    },
    {
      hospital: 'New Salhia Central',
      division: 'Emergency',
      survey: 'Patient Satisfaction',
      question: 'Safety supplies stock',
      surveyor: 'Hassan Mohamed',
      date: 'Jan 15, 2024',
    },
    {
      hospital: 'Al-Ashir (Health Insurance)',
      division: 'Emergency',
      survey: 'Patient Satisfaction',
      question: 'Safety supplies stock',
      surveyor: 'Hassan Mohamed',
      date: 'Jan 15, 2024',
    },
    {
      hospital: 'Senior Care',
      division: 'Checkup',
      survey: 'Experience Ratings',
      question: 'Supplies Review',
      surveyor: 'Grace Thompson',
      date: 'Jan 21, 2024',
    },
    {
      hospital: 'Fakous Fever',
      division: 'Emergency',
      survey: 'Patient Satisfaction',
      question: 'Safety supplies stock',
      surveyor: 'Hassan Mohamed',
      date: 'Jan 15, 2024',
    },
    {
      hospital: 'Healthy Hearts',
      division: 'Routine Checkup',
      survey: 'Patient Feedback',
      question: 'Equipment Maintenance',
      surveyor: 'Emily Carter',
      date: 'Jan 16, 2024',
    },
    {
      hospital: 'Vision Care',
      division: 'Follow-up',
      survey: 'Service Quality',
      question: 'Inventory Check',
      surveyor: 'James Smith',
      date: 'Jan 17, 2024',
    },
    {
      hospital: 'Diabetes Management',
      division: 'Consultation',
      survey: 'Care Ratings',
      question: 'Medication Supply',
      surveyor: 'Aisha Khan',
      date: 'Jan 18, 2024',
    },
    {
      hospital: "Women's Health",
      division: 'Annual Exam',
      survey: 'Satisfaction Survey',
      question: 'Resource Availability',
      surveyor: 'Lina Patel',
      date: 'Jan 19, 2024',
    },
    {
      hospital: "Children's Wellness",
      division: 'Vaccination',
      survey: 'Parental Feedback',
      question: 'Stock Levels',
      surveyor: 'David Lee',
      date: 'Jan 20, 2024',
    },
  ];

  readonly latestSurveys: LatestSurveyRow[] = [
    {
      id: 'ls1',
      survey: 'Patient Satisfac...',
      surveyor: 'Hassan Moham...',
      submittedAt: 'Jan 15, 2024',
      relatedTo: 'Cairo-Al S...',
      score: '84.7%',
      sector: 'Curative Sector',
      governorate: 'Cairo',
    },
    {
      id: 'ls2',
      survey: 'Patient Satisfac...',
      surveyor: 'Mohamed Ali',
      submittedAt: 'Jan 17, 2024',
      relatedTo: 'Giza-Dokk...',
      score: '91.5%',
      sector: 'Curative Sector',
      governorate: 'Giza',
    },
    {
      id: 'ls3',
      survey: 'Patient Satisfac...',
      surveyor: 'Sara Abdallah',
      submittedAt: 'Jan 18, 2024',
      relatedTo: 'Cairo-Kasr...',
      score: '88.0%',
      sector: 'University Hospitals',
      governorate: 'Cairo',
    },
    {
      id: 'ls4',
      survey: 'Patient Satisfac...',
      surveyor: 'Khaled Hassan',
      submittedAt: 'Jan 19, 2024',
      relatedTo: 'Aswan-As...',
      score: '76.2%',
      sector: 'Preventive Sector',
      governorate: 'Aswan',
    },
    {
      id: 'ls5',
      survey: 'Patient Satisfac...',
      surveyor: 'Rania El-Hossai...',
      submittedAt: 'Jan 20, 2024',
      relatedTo: 'Cairo-Nas...',
      score: '82.1%',
      sector: 'Curative Sector',
      governorate: 'Cairo',
    },
    {
      id: 'ls6',
      survey: 'Patient Satisfac...',
      surveyor: 'Hassan Moham...',
      submittedAt: 'Jan 15, 2024',
      relatedTo: 'Cairo-Al S...',
      score: '84.7%',
      sector: 'Curative Sector',
      governorate: 'Cairo',
    },
    {
      id: 'ls7',
      survey: 'Patient Satisfac...',
      surveyor: 'Youssef Ibrahim',
      submittedAt: 'Jan 21, 2024',
      relatedTo: 'Luxor-Lux...',
      score: '89.4%',
      sector: 'Health Insurance',
      governorate: 'Luxor',
    },
    {
      id: 'ls8',
      survey: 'Patient Satisfac...',
      surveyor: 'Amina El-Sayed',
      submittedAt: 'Jan 16, 2024',
      relatedTo: 'Alexandria...',
      score: '78.3%',
      sector: 'Preventive Sector',
      governorate: 'Alexandria',
    },
    {
      id: 'ls9',
      survey: 'Patient Satisfac...',
      surveyor: 'Dina Mohamed',
      submittedAt: 'Jan 22, 2024',
      relatedTo: 'Cairo-Maa...',
      score: '75.6%',
      sector: 'Curative Sector',
      governorate: 'Cairo',
    },
    {
      id: 'ls10',
      survey: 'Patient Satisfac...',
      surveyor: 'Tamer Nour',
      submittedAt: 'Jan 23, 2024',
      relatedTo: 'Cairo-Heli...',
      score: '90.8%',
      sector: 'Health Insurance',
      governorate: 'Cairo',
    },
  ];

  readonly filterResultSurveys: LatestSurveyRow[] = [
    // 12 rows matching DEFAULT_OVERVIEW_FILTER (Curative Sector > Cairo > Kasr Al-Aini Hospital, Hassan Mohamed, 01/01/2024 - 09/01/2024)
    {
      id: 'fr1',
      survey: 'Patient Satisfac...',
      surveyFull: 'Patient Satisfaction',
      surveyor: 'Hassan Moham...',
      surveyorFull: 'Hassan Mohamed',
      submittedAt: 'Jan 01, 2024',
      relatedTo: 'Cairo-Kasr...',
      relatedToFull: 'Cairo-Al Sayeda Zeinab-Kasr Al-Aini Hospital',
      score: '87.0%',
      sector: 'Curative Sector',
      governorate: 'Cairo',
      facility: 'Kasr Al-Aini Hospital',
      coSurveyors: ['Sara Abdallah'],
    },
    {
      id: 'fr2',
      survey: 'Infection Control',
      surveyFull: 'Infection Prevention & Control',
      surveyor: 'Hassan Moham...',
      surveyorFull: 'Hassan Mohamed',
      submittedAt: 'Jan 02, 2024',
      relatedTo: 'Cairo-Kasr...',
      relatedToFull: 'Cairo-Al Sayeda Zeinab-Kasr Al-Aini Hospital',
      score: '84.5%',
      sector: 'Curative Sector',
      governorate: 'Cairo',
      facility: 'Kasr Al-Aini Hospital',
      coSurveyors: ['Mohamed Ali'],
    },
    {
      id: 'fr3',
      survey: 'Medication Saf...',
      surveyFull: 'Medication Safety Audit',
      surveyor: 'Hassan Moham...',
      surveyorFull: 'Hassan Mohamed',
      submittedAt: 'Jan 03, 2024',
      relatedTo: 'Cairo-Kasr...',
      relatedToFull: 'Cairo-Al Sayeda Zeinab-Kasr Al-Aini Hospital',
      score: '89.2%',
      sector: 'Curative Sector',
      governorate: 'Cairo',
      facility: 'Kasr Al-Aini Hospital',
    },
    {
      id: 'fr4',
      survey: 'Emergency Care',
      surveyFull: 'Emergency Department Readiness',
      surveyor: 'Hassan Moham...',
      surveyorFull: 'Hassan Mohamed',
      submittedAt: 'Jan 04, 2024',
      relatedTo: 'Cairo-Kasr...',
      relatedToFull: 'Cairo-Al Sayeda Zeinab-Kasr Al-Aini Hospital',
      score: '81.0%',
      sector: 'Curative Sector',
      governorate: 'Cairo',
      facility: 'Kasr Al-Aini Hospital',
    },
    {
      id: 'fr5',
      survey: 'Surgical Safety',
      surveyFull: 'Surgical Safety Checklist',
      surveyor: 'Mohamed Ali',
      surveyorFull: 'Mohamed Ali',
      submittedAt: 'Jan 05, 2024',
      relatedTo: 'Cairo-Kasr...',
      relatedToFull: 'Cairo-Al Sayeda Zeinab-Kasr Al-Aini Hospital',
      score: '91.4%',
      sector: 'Curative Sector',
      governorate: 'Cairo',
      facility: 'Kasr Al-Aini Hospital',
      coSurveyors: ['Hassan Mohamed'],
    },
    {
      id: 'fr6',
      survey: 'Hand Hygiene',
      surveyFull: 'Hand Hygiene Compliance',
      surveyor: 'Hassan Moham...',
      surveyorFull: 'Hassan Mohamed',
      submittedAt: 'Jan 05, 2024',
      relatedTo: 'Cairo-Kasr...',
      relatedToFull: 'Cairo-Al Sayeda Zeinab-Kasr Al-Aini Hospital',
      score: '86.3%',
      sector: 'Curative Sector',
      governorate: 'Cairo',
      facility: 'Kasr Al-Aini Hospital',
    },
    {
      id: 'fr7',
      survey: 'Patient Rights',
      surveyFull: 'Patient Rights & Privacy',
      surveyor: 'Hassan Moham...',
      surveyorFull: 'Hassan Mohamed',
      submittedAt: 'Jan 06, 2024',
      relatedTo: 'Cairo-Kasr...',
      relatedToFull: 'Cairo-Al Sayeda Zeinab-Kasr Al-Aini Hospital',
      score: '88.1%',
      sector: 'Curative Sector',
      governorate: 'Cairo',
      facility: 'Kasr Al-Aini Hospital',
    },
    {
      id: 'fr8',
      survey: 'Lab Quality',
      surveyFull: 'Clinical Laboratory Quality',
      surveyor: 'Hassan Moham...',
      surveyorFull: 'Hassan Mohamed',
      submittedAt: 'Jan 07, 2024',
      relatedTo: 'Cairo-Kasr...',
      relatedToFull: 'Cairo-Al Sayeda Zeinab-Kasr Al-Aini Hospital',
      score: '85.8%',
      sector: 'Curative Sector',
      governorate: 'Cairo',
      facility: 'Kasr Al-Aini Hospital',
    },
    {
      id: 'fr9',
      survey: 'Waste Mgmt',
      surveyFull: 'Medical Waste Management',
      surveyor: 'Sara Abdallah',
      surveyorFull: 'Sara Abdallah',
      submittedAt: 'Jan 07, 2024',
      relatedTo: 'Cairo-Kasr...',
      relatedToFull: 'Cairo-Al Sayeda Zeinab-Kasr Al-Aini Hospital',
      score: '83.7%',
      sector: 'Curative Sector',
      governorate: 'Cairo',
      facility: 'Kasr Al-Aini Hospital',
      coSurveyors: ['Hassan Mohamed'],
    },
    {
      id: 'fr10',
      survey: 'Triage Protocol',
      surveyFull: 'Triage & Intake Protocol',
      surveyor: 'Hassan Moham...',
      surveyorFull: 'Hassan Mohamed',
      submittedAt: 'Jan 08, 2024',
      relatedTo: 'Cairo-Kasr...',
      relatedToFull: 'Cairo-Al Sayeda Zeinab-Kasr Al-Aini Hospital',
      score: '90.2%',
      sector: 'Curative Sector',
      governorate: 'Cairo',
      facility: 'Kasr Al-Aini Hospital',
    },
    {
      id: 'fr11',
      survey: 'ICU Monitoring',
      surveyFull: 'ICU Safety & Monitoring',
      surveyor: 'Hassan Moham...',
      surveyorFull: 'Hassan Mohamed',
      submittedAt: 'Jan 08, 2024',
      relatedTo: 'Cairo-Kasr...',
      relatedToFull: 'Cairo-Al Sayeda Zeinab-Kasr Al-Aini Hospital',
      score: '87.9%',
      sector: 'Curative Sector',
      governorate: 'Cairo',
      facility: 'Kasr Al-Aini Hospital',
    },
    {
      id: 'fr12',
      survey: 'Patient Satisfac...',
      surveyFull: 'Patient Satisfaction Follow-up',
      surveyor: 'Hassan Moham...',
      surveyorFull: 'Hassan Mohamed',
      submittedAt: 'Jan 09, 2024',
      relatedTo: 'Cairo-Kasr...',
      relatedToFull: 'Cairo-Al Sayeda Zeinab-Kasr Al-Aini Hospital',
      score: '92.0%',
      sector: 'Curative Sector',
      governorate: 'Cairo',
      facility: 'Kasr Al-Aini Hospital',
    },
    // Same facility & surveyor, OUTSIDE 01/01/2024 - 09/01/2024
    {
      id: 'fr13',
      survey: 'Radiology Audit',
      surveyFull: 'Radiology Safety Audit',
      surveyor: 'Hassan Moham...',
      surveyorFull: 'Hassan Mohamed',
      submittedAt: 'Jan 12, 2024',
      relatedTo: 'Cairo-Kasr...',
      relatedToFull: 'Cairo-Al Sayeda Zeinab-Kasr Al-Aini Hospital',
      score: '85.4%',
      sector: 'Curative Sector',
      governorate: 'Cairo',
      facility: 'Kasr Al-Aini Hospital',
    },
    {
      id: 'fr14',
      survey: 'Staff Safety',
      surveyFull: 'Staff Occupational Safety',
      surveyor: 'Hassan Moham...',
      surveyorFull: 'Hassan Mohamed',
      submittedAt: 'Jan 15, 2024',
      relatedTo: 'Cairo-Kasr...',
      relatedToFull: 'Cairo-Al Sayeda Zeinab-Kasr Al-Aini Hospital',
      score: '88.6%',
      sector: 'Curative Sector',
      governorate: 'Cairo',
      facility: 'Kasr Al-Aini Hospital',
    },
    {
      id: 'fr15',
      survey: 'Equipment Check',
      surveyFull: 'Biomedical Equipment Check',
      surveyor: 'Hassan Moham...',
      surveyorFull: 'Hassan Mohamed',
      submittedAt: 'Jan 18, 2024',
      relatedTo: 'Cairo-Kasr...',
      relatedToFull: 'Cairo-Al Sayeda Zeinab-Kasr Al-Aini Hospital',
      score: '84.0%',
      sector: 'Curative Sector',
      governorate: 'Cairo',
      facility: 'Kasr Al-Aini Hospital',
    },
    // Same facility, different surveyors (inside and outside default date range)
    {
      id: 'fr16',
      survey: 'Outpatient Care',
      surveyFull: 'Outpatient Care Experience',
      surveyor: 'Mohamed Ali',
      surveyorFull: 'Mohamed Ali',
      submittedAt: 'Jan 04, 2024',
      relatedTo: 'Cairo-Kasr...',
      relatedToFull: 'Cairo-Al Sayeda Zeinab-Kasr Al-Aini Hospital',
      score: '89.0%',
      sector: 'Curative Sector',
      governorate: 'Cairo',
      facility: 'Kasr Al-Aini Hospital',
    },
    {
      id: 'fr17',
      survey: 'Discharge Plan',
      surveyFull: 'Discharge Planning Quality',
      surveyor: 'Sara Abdallah',
      surveyorFull: 'Sara Abdallah',
      submittedAt: 'Jan 16, 2024',
      relatedTo: 'Cairo-Kasr...',
      relatedToFull: 'Cairo-Al Sayeda Zeinab-Kasr Al-Aini Hospital',
      score: '86.7%',
      sector: 'Curative Sector',
      governorate: 'Cairo',
      facility: 'Kasr Al-Aini Hospital',
    },
    // Curative Sector > Cairo > El-Demerdash Hospital
    {
      id: 'fr18',
      survey: 'Patient Satisfac...',
      surveyFull: 'Patient Satisfaction',
      surveyor: 'Mohamed Ali',
      surveyorFull: 'Mohamed Ali',
      submittedAt: 'Jan 04, 2024',
      relatedTo: 'Cairo-El D...',
      relatedToFull: 'Cairo-Abbassia-El-Demerdash Hospital',
      score: '84.2%',
      sector: 'Curative Sector',
      governorate: 'Cairo',
      facility: 'El-Demerdash Hospital',
    },
    {
      id: 'fr19',
      survey: 'Infection Control',
      surveyFull: 'Infection Prevention & Control',
      surveyor: 'Rania El-Hos...',
      surveyorFull: 'Rania El-Hossaini',
      submittedAt: 'Jan 14, 2024',
      relatedTo: 'Cairo-El D...',
      relatedToFull: 'Cairo-Abbassia-El-Demerdash Hospital',
      score: '82.1%',
      sector: 'Curative Sector',
      governorate: 'Cairo',
      facility: 'El-Demerdash Hospital',
    },
    {
      id: 'fr20',
      survey: 'Medication Saf...',
      surveyFull: 'Medication Safety Audit',
      surveyor: 'Mohamed Ali',
      surveyorFull: 'Mohamed Ali',
      submittedAt: 'Jan 22, 2024',
      relatedTo: 'Cairo-El D...',
      relatedToFull: 'Cairo-Abbassia-El-Demerdash Hospital',
      score: '87.5%',
      sector: 'Curative Sector',
      governorate: 'Cairo',
      facility: 'El-Demerdash Hospital',
    },
    // Curative Sector > Giza > Al-Sofia Central & Giza General Hospital
    {
      id: 'fr21',
      survey: 'Patient Satisfac...',
      surveyFull: 'Patient Satisfaction',
      surveyor: 'Mohamed Ali',
      surveyorFull: 'Mohamed Ali',
      submittedAt: 'Jan 03, 2024',
      relatedTo: 'Giza-Al S...',
      relatedToFull: 'Giza-Dokki-Al-Sofia Central',
      score: '74.5%',
      sector: 'Curative Sector',
      governorate: 'Giza',
      facility: 'Al-Sofia Central',
    },
    {
      id: 'fr22',
      survey: 'Emergency Care',
      surveyFull: 'Emergency Department Readiness',
      surveyor: 'Khaled Hassan',
      surveyorFull: 'Khaled Hassan',
      submittedAt: 'Jan 16, 2024',
      relatedTo: 'Giza-Al S...',
      relatedToFull: 'Giza-Dokki-Al-Sofia Central',
      score: '68.9%',
      sector: 'Curative Sector',
      governorate: 'Giza',
      facility: 'Al-Sofia Central',
    },
    {
      id: 'fr23',
      survey: 'Surgical Safety',
      surveyFull: 'Surgical Safety Checklist',
      surveyor: 'Khaled Hassan',
      surveyorFull: 'Khaled Hassan',
      submittedAt: 'Jan 06, 2024',
      relatedTo: 'Giza-Giza...',
      relatedToFull: 'Giza-Mohandessin-Giza General Hospital',
      score: '79.3%',
      sector: 'Curative Sector',
      governorate: 'Giza',
      facility: 'Giza General Hospital',
    },
    {
      id: 'fr24',
      survey: 'Hand Hygiene',
      surveyFull: 'Hand Hygiene Compliance',
      surveyor: 'Dina Mohamed',
      surveyorFull: 'Dina Mohamed',
      submittedAt: 'Jan 20, 2024',
      relatedTo: 'Giza-Giza...',
      relatedToFull: 'Giza-Mohandessin-Giza General Hospital',
      score: '80.4%',
      sector: 'Curative Sector',
      governorate: 'Giza',
      facility: 'Giza General Hospital',
    },
    // Curative Sector > Alexandria > Alexandria Main
    {
      id: 'fr25',
      survey: 'Patient Satisfac...',
      surveyFull: 'Patient Satisfaction',
      surveyor: 'Amina El-Sayed',
      surveyorFull: 'Amina El-Sayed',
      submittedAt: 'Jan 08, 2024',
      relatedTo: 'Alexandria...',
      relatedToFull: 'Alexandria-Shatby-Alexandria Main',
      score: '81.5%',
      sector: 'Curative Sector',
      governorate: 'Alexandria',
      facility: 'Alexandria Main',
    },
    {
      id: 'fr26',
      survey: 'ICU Monitoring',
      surveyFull: 'ICU Safety & Monitoring',
      surveyor: 'Tamer Nour',
      surveyorFull: 'Tamer Nour',
      submittedAt: 'Jan 25, 2024',
      relatedTo: 'Alexandria...',
      relatedToFull: 'Alexandria-Shatby-Alexandria Main',
      score: '83.2%',
      sector: 'Curative Sector',
      governorate: 'Alexandria',
      facility: 'Alexandria Main',
    },
    // Preventive Sector
    {
      id: 'fr27',
      survey: 'Immunization',
      surveyFull: 'Immunization Cold-Chain Audit',
      surveyor: 'Sara Abdallah',
      surveyorFull: 'Sara Abdallah',
      submittedAt: 'Jan 05, 2024',
      relatedTo: 'Cairo-Prev...',
      relatedToFull: 'Cairo-Nasr City-Cairo Preventive Center',
      score: '93.1%',
      sector: 'Preventive Sector',
      governorate: 'Cairo',
      facility: 'Cairo Preventive Center',
    },
    {
      id: 'fr28',
      survey: 'Water Quality',
      surveyFull: 'Facility Water & Sanitation',
      surveyor: 'Khaled Hassan',
      surveyorFull: 'Khaled Hassan',
      submittedAt: 'Jan 07, 2024',
      relatedTo: 'Aswan-Asw...',
      relatedToFull: 'Aswan-Central-Aswan University',
      score: '79.0%',
      sector: 'Preventive Sector',
      governorate: 'Aswan',
      facility: 'Aswan University',
    },
    {
      id: 'fr29',
      survey: 'Vaccination',
      surveyFull: 'Vaccination Coverage Review',
      surveyor: 'Hassan Moham...',
      surveyorFull: 'Hassan Mohamed',
      submittedAt: 'Jan 09, 2024',
      relatedTo: 'Sharqia-Ab...',
      relatedToFull: 'Sharqia-Abu Kabir-Abu Kabir Central',
      score: '72.4%',
      sector: 'Preventive Sector',
      governorate: 'Sharqia',
      facility: 'Abu Kabir Central',
      coSurveyors: ['Youssef Ibrahim'],
    },
    {
      id: 'fr30',
      survey: 'Sanitation Audit',
      surveyFull: 'Preventive Sanitation Audit',
      surveyor: 'Youssef Ibrah...',
      surveyorFull: 'Youssef Ibrahim',
      submittedAt: 'Jan 19, 2024',
      relatedTo: 'Sharqia-Za...',
      relatedToFull: 'Sharqia-Zagazig-Zagazig General',
      score: '75.8%',
      sector: 'Preventive Sector',
      governorate: 'Sharqia',
      facility: 'Zagazig General',
    },
    // Health Insurance
    {
      id: 'fr31',
      survey: 'Claim Quality',
      surveyFull: 'Patient Intake & Claims Quality',
      surveyor: 'Tamer Nour',
      surveyorFull: 'Tamer Nour',
      submittedAt: 'Jan 02, 2024',
      relatedTo: 'Cairo-Nasr...',
      relatedToFull: 'Cairo-Nasr City-Nasr City Insurance Hospital',
      score: '90.8%',
      sector: 'Health Insurance',
      governorate: 'Cairo',
      facility: 'Nasr City Insurance Hospital',
    },
    {
      id: 'fr32',
      survey: 'Patient Satisfac...',
      surveyFull: 'Patient Satisfaction',
      surveyor: 'Youssef Ibrah...',
      surveyorFull: 'Youssef Ibrahim',
      submittedAt: 'Jan 15, 2024',
      relatedTo: 'Luxor-Lux...',
      relatedToFull: 'Luxor-East Bank-Luxor International Hospital',
      score: '89.4%',
      sector: 'Health Insurance',
      governorate: 'Luxor',
      facility: 'Luxor International Hospital',
    },
    // University Hospitals
    {
      id: 'fr33',
      survey: 'Teaching Ward',
      surveyFull: 'Teaching Ward Supervision',
      surveyor: 'Sara Abdallah',
      surveyorFull: 'Sara Abdallah',
      submittedAt: 'Jan 04, 2024',
      relatedTo: 'Cairo-Teac...',
      relatedToFull: 'Cairo-Manial-Kasr Al-Aini Teaching Wing',
      score: '88.0%',
      sector: 'University Hospitals',
      governorate: 'Cairo',
      facility: 'Kasr Al-Aini Teaching Wing',
      coSurveyors: ['Hassan Mohamed'],
    },
    {
      id: 'fr34',
      survey: 'Clinical Audit',
      surveyFull: 'University Clinical Audit',
      surveyor: 'Dina Mohamed',
      surveyorFull: 'Dina Mohamed',
      submittedAt: 'Feb 05, 2024',
      relatedTo: 'Mansoura-M...',
      relatedToFull: 'Mansoura-Central-Mansoura Specialized',
      score: '76.8%',
      sector: 'University Hospitals',
      governorate: 'Mansoura',
      facility: 'Mansoura Specialized',
    },
  ];

  readonly surveyorSurveys: SurveyorSurveyRow[] = Array.from({ length: 10 }, (_, i) => ({
    id: `ss${i + 1}`,
    survey: 'Survey 1',
    surveyor: 'Hassan Moham...',
    submittedAt: 'Jan 15, 2024',
    status: i % 2 === 0 ? 'Pending' : 'Completed',
    percentage: 89,
    sector: 'Curative Sector',
    governorate: 'Cairo',
    facility: 'Kasr Al-Aini Hospital',
  }));

  readonly actionPlans = signal<ActionPlanItem[]>([
    {
      id: 'ap1',
      survey: 'Patient Satisf...',
      surveyFull: 'Patient Safety & Quality Assessment Q1 2024',
      surveyor: 'Hassan Mohamed',
      relatedTo: 'Cairo-Em...',
      governorate: 'Cairo Governorate',
      district: 'El Sayeda Zeinab',
      facility: 'Kasr Al-Aini Hospital',
      division: 'Emergency Division',
      domain: 'Patient Care',
      subdomain: 'Hand Hygi...',
      question: 'Are hand h...',
      questionFull:
        'Are there established protocols for medication reconciliation during patient transfers between departments?',
      questionScore: '87%',
      selectedAnswer: 'No - Protocols not established',
      creationDate: 'Jan 15, 2024',
      creationDateLong: 'Dec 15, 2024',
      submissionDate: 'January 15, 2024',
      status: 'In Progress',
      sector: 'Curative Sector',
      gapDescription:
        'Lack of standardized medication reconciliation protocols across departments leads to communication gaps during patient transfers, increasing risk of medication errors.',
      planDescription:
        'Develop and implement standardized medication reconciliation protocols for all patient transfers. Train staff on new procedures and establish verification checkpoints.',
      contributions: [
        {
          id: 'c1',
          author: 'Sarah Ahmed',
          date: 'Jan 15, 2024',
          text: 'Updated inventory tracking system implementation to 60% complete. Vendor training scheduled for next week.',
        },
        {
          id: 'c2',
          author: 'Sarah Ahmed',
          date: 'Jan 15, 2024',
          text: 'Updated inventory tracking system implementation to 60% complete. Vendor training scheduled for next week.',
        },
      ],
    },
    ...['Survey 2', 'Survey 3', 'Survey 4', 'Survey 5', 'Survey 6', 'Survey 7', 'Patient Satisf...', 'Patient Satisf...', 'Patient Satisf...'].map(
      (label, index): ActionPlanItem => {
        const statuses: ('In Progress' | 'Completed')[] = [
          'Completed',
          'In Progress',
          'Completed',
          'In Progress',
          'Completed',
          'In Progress',
          'In Progress',
          'In Progress',
          'Completed',
        ];
        return {
          id: `ap${index + 2}`,
          survey: label,
          surveyFull: 'Patient Safety & Quality Assessment Q1 2024',
          surveyor: 'Hassan Mohamed',
          relatedTo: 'Cairo-Em...',
          governorate: 'Cairo Governorate',
          district: 'El Sayeda Zeinab',
          facility: 'Kasr Al-Aini Hospital',
          division: 'Emergency Division',
          domain: 'Patient Care',
          subdomain: 'Hand Hygi...',
          question: 'Are hand h...',
          questionFull:
            'Are there established protocols for medication reconciliation during patient transfers between departments?',
          questionScore: '87%',
          selectedAnswer: 'No - Protocols not established',
          creationDate: 'Jan 15, 2024',
          creationDateLong: 'Dec 15, 2024',
          submissionDate: 'January 15, 2024',
          status: statuses[index],
          sector: index % 2 === 0 ? 'Curative Sector' : 'Preventive Sector',
          gapDescription:
            'Lack of standardized medication reconciliation protocols across departments leads to communication gaps during patient transfers, increasing risk of medication errors.',
          planDescription:
            'Develop and implement standardized medication reconciliation protocols for all patient transfers. Train staff on new procedures and establish verification checkpoints.',
          contributions: [
            {
              id: `c-${index}-1`,
              author: 'Sarah Ahmed',
              date: 'Jan 15, 2024',
              text: 'Updated inventory tracking system implementation to 60% complete. Vendor training scheduled for next week.',
            },
            {
              id: `c-${index}-2`,
              author: 'Sarah Ahmed',
              date: 'Jan 15, 2024',
              text: 'Updated inventory tracking system implementation to 60% complete. Vendor training scheduled for next week.',
            },
          ],
        };
      }
    ),
  ]);

  readonly actionPlanChartBars: ActionPlanChartBar[] = [
    { label: 'Action Plan 1', value: 47, color: '#001B44' },
    { label: 'Action Plan 2', value: 80, color: '#003366' },
    { label: 'Action Plan 3', value: 53, color: '#00558E' },
    { label: 'Action Plan 4', value: 65, color: '#5D8BA6' },
    { label: 'Action Plan 5', value: 36, color: '#B5CCE0' },
    { label: 'Action Plan 6', value: 102, color: '#0E3958' },
    { label: 'Action Plan 7', value: 8, color: '#0A548E' },
    { label: 'Action Plan 8', value: 93, color: '#29B29B' },
    { label: 'Action Plan 9', value: 59, color: '#ECD054' },
    { label: 'Action Plan 10', value: 22, color: '#ED583B' },
  ];

  // Computed KPI totals for Action Plan (reflects live Mark as Complete changes while matching baseline 247 / 47 / 200)
  readonly actionPlanStats = computed(() => {
    const items = this.actionPlans();
    const initialInProgressOrOpen = 6; // from baseline seed
    const currentCompleted = items.filter((p) => p.status === 'Completed').length;
    const baselineCompleted = 4;
    const delta = currentCompleted - baselineCompleted;
    const completed = 200 + delta;
    const inProgress = Math.max(0, 47 - delta);
    const total = completed + inProgress;
    const completedPct = Math.round((completed / total) * 100);
    const inProgressPct = 100 - completedPct;
    void initialInProgressOrOpen;
    return {
      total,
      inProgress,
      completed,
      completedPct: delta === 0 ? 60 : completedPct,
      inProgressPct: delta === 0 ? 40 : inProgressPct,
    };
  });

  // Active filter values for Overview -> Filter Result
  readonly overviewFilter = signal<OverviewFilterState>({ ...DEFAULT_OVERVIEW_FILTER });

  getSurveysInDateRange(date: string): LatestSurveyRow[] {
    const dateRange = this.parseDateRange(date);
    if (!dateRange) {
      return this.filterResultSurveys;
    }
    return this.filterResultSurveys.filter((row) => {
      const rowDateKey = this.parseDisplayDateKey(row.submittedAt);
      return rowDateKey !== null && rowDateKey >= dateRange.start && rowDateKey <= dateRange.end;
    });
  }

  getSectorOptions(date = ''): string[] {
    return Array.from(new Set(this.getSurveysInDateRange(date).map((row) => row.sector)));
  }

  getGovernorateOptions(date: string, sector: string): string[] {
    return Array.from(
      new Set(
        this.getSurveysInDateRange(date)
          .filter((row) => !sector || row.sector === sector)
          .map((row) => row.governorate)
      )
    );
  }

  getFacilityOptions(date: string, sector: string, governorate: string): string[] {
    return Array.from(
      new Set(
        this.getSurveysInDateRange(date)
          .filter(
            (row) =>
              (!sector || row.sector === sector) &&
              (!governorate || row.governorate === governorate)
          )
          .map((row) => row.facility ?? '')
          .filter(Boolean)
      )
    );
  }

  getSurveyorOptions(
    date: string,
    sector: string,
    governorate: string,
    facility: string
  ): string[] {
    return Array.from(
      new Set(
        this.getSurveysInDateRange(date)
          .filter(
            (row) =>
              (!sector || row.sector === sector) &&
              (!governorate || row.governorate === governorate) &&
              (!facility || (row.facility ?? '') === facility)
          )
          .flatMap((row) => [row.surveyorFull ?? row.surveyor, ...(row.coSurveyors ?? [])])
          .filter(Boolean)
      )
    );
  }

  reconcileCascadeFilter(state: OverviewFilterState): OverviewFilterState {
    const validSectors = this.getSectorOptions(state.date);
    const sector = state.sector && validSectors.includes(state.sector) ? state.sector : '';

    const validGovernorates = this.getGovernorateOptions(state.date, sector);
    const governorate =
      state.governorate && validGovernorates.includes(state.governorate) ? state.governorate : '';

    const validFacilities = this.getFacilityOptions(state.date, sector, governorate);
    const facility =
      state.facility && validFacilities.includes(state.facility) ? state.facility : '';

    const validSurveyors = this.getSurveyorOptions(state.date, sector, governorate, facility);
    const surveyor =
      state.surveyor && validSurveyors.includes(state.surveyor) ? state.surveyor : '';

    return {
      date: state.date,
      sector,
      governorate,
      facility,
      surveyor,
    };
  }

  getFilteredSurveys(filter: OverviewFilterState): LatestSurveyRow[] {
    const dateRange = this.parseDateRange(filter.date);

    return this.filterResultSurveys.filter((row) => {
      if (filter.sector && row.sector !== filter.sector) {
        return false;
      }
      if (filter.governorate && row.governorate !== filter.governorate) {
        return false;
      }
      if (filter.facility && (row.facility ?? '') !== filter.facility) {
        return false;
      }
      if (filter.surveyor) {
        const leadName = row.surveyorFull ?? row.surveyor;
        const isLead = leadName === filter.surveyor;
        const isCoSurveyor = row.coSurveyors?.includes(filter.surveyor) ?? false;
        if (!isLead && !isCoSurveyor) {
          return false;
        }
      }
      if (dateRange) {
        const rowDateKey = this.parseDisplayDateKey(row.submittedAt);
        if (rowDateKey === null || rowDateKey < dateRange.start || rowDateKey > dateRange.end) {
          return false;
        }
      }
      return true;
    });
  }

  private parseDisplayDateKey(displayDate: string): number | null {
    const parsed = new Date(displayDate);
    if (Number.isNaN(parsed.getTime())) {
      return null;
    }
    return parsed.getFullYear() * 10000 + (parsed.getMonth() + 1) * 100 + parsed.getDate();
  }

  private parseDateRange(raw: string): { start: number; end: number } | null {
    const trimmed = raw.trim();
    if (!trimmed) {
      return null;
    }

    const parts = trimmed.split(/\s*-\s*/).map((p) => p.trim()).filter(Boolean);
    if (parts.length === 0) {
      return null;
    }

    const startBound = this.parseDateToken(parts[0]);
    if (!startBound) {
      return null;
    }

    if (parts.length === 1) {
      return { start: startBound.start, end: startBound.end };
    }

    const endBound = this.parseDateToken(parts[1]);
    if (!endBound) {
      return { start: startBound.start, end: startBound.end };
    }

    return {
      start: Math.min(startBound.start, endBound.start),
      end: Math.max(startBound.end, endBound.end),
    };
  }

  private parseDateToken(token: string): { start: number; end: number } | null {
    const dmy = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(token);
    if (dmy) {
      const key = Number(dmy[3]) * 10000 + Number(dmy[2]) * 100 + Number(dmy[1]);
      return { start: key, end: key };
    }

    const shortMonths = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
    const my = /^([A-Za-z]{3})\s+(\d{4})$/.exec(token);
    if (my) {
      const mIdx = shortMonths.indexOf(my[1].toLowerCase());
      if (mIdx !== -1) {
        const yr = Number(my[2]);
        const monthNum = mIdx + 1;
        return {
          start: yr * 10000 + monthNum * 100 + 1,
          end: yr * 10000 + monthNum * 100 + 31,
        };
      }
    }

    const y = /^(\d{4})$/.exec(token);
    if (y) {
      const yr = Number(y[1]);
      return { start: yr * 10000 + 101, end: yr * 10000 + 1231 };
    }

    return null;
  }

  readonly sectorRows: SectorRow[] = Array.from({ length: 10 }, (_, i) => ({
    id: `sec-${i + 1}`,
    sector: `Sector ${i + 1}`,
    totalGovernorate: 12,
    submission: 234,
    average: 89,
  }));

  readonly governorateRows: GovernorateRow[] = [
    { id: 'gov-1', governorate: 'Governorate 1', totalHospitals: 12, submission: 234, average: 89, facilitiesBelowTarget: '1 of 12' },
    { id: 'gov-2', governorate: 'Governorate 2', totalHospitals: 10, submission: 300, average: 85, facilitiesBelowTarget: '3 of 10' },
    { id: 'gov-3', governorate: 'Governorate 3', totalHospitals: 14, submission: 210, average: 92, facilitiesBelowTarget: '2 of 14' },
    { id: 'gov-4', governorate: 'Governorate 4', totalHospitals: 15, submission: 310, average: 87, facilitiesBelowTarget: '3 of 15' },
    { id: 'gov-5', governorate: 'Governorate 5', totalHospitals: 12, submission: 234, average: 89, facilitiesBelowTarget: '1 of 12' },
    { id: 'gov-6', governorate: 'Governorate 6', totalHospitals: 13, submission: 230, average: 82, facilitiesBelowTarget: '4 of 13' },
    { id: 'gov-7', governorate: 'Governorate 7', totalHospitals: 18, submission: 150, average: 88, facilitiesBelowTarget: '4 of 18' },
    { id: 'gov-8', governorate: 'Governorate 8', totalHospitals: 19, submission: 190, average: 91, facilitiesBelowTarget: '1 of 19' },
    { id: 'gov-9', governorate: 'Governorate 9', totalHospitals: 16, submission: 280, average: 90, facilitiesBelowTarget: '1 of 16' },
    { id: 'gov-10', governorate: 'Governorate 10', totalHospitals: 20, submission: 400, average: 95, facilitiesBelowTarget: '2 of 20' },
  ];

  readonly facilityRows: FacilityRow[] = [
    { id: 'fac-1', facility: 'Facility 1', totalSurveys: 12, submission: 234, average: 89, vsTarget: '-0.4', status: 'Meets target' },
    { id: 'fac-2', facility: 'Facility 1', totalSurveys: 12, submission: 234, average: 89, vsTarget: '-0.4', status: 'Below target' },
    { id: 'fac-3', facility: 'Facility 2', totalSurveys: 15, submission: 300, average: 91, vsTarget: '+0.2', status: 'Meets target' },
    { id: 'fac-4', facility: 'Facility 4', totalSurveys: 10, submission: 280, average: 78, vsTarget: '+0.5', status: 'Meets target' },
    { id: 'fac-5', facility: 'Facility 5', totalSurveys: 22, submission: 400, average: 95, vsTarget: '+0.3', status: 'Meets target' },
    { id: 'fac-6', facility: 'Facility 6', totalSurveys: 16, submission: 220, average: 82, vsTarget: '-0.3', status: 'Below target' },
    { id: 'fac-7', facility: 'Facility 3', totalSurveys: 18, submission: 150, average: 85, vsTarget: '-0.1', status: 'Below target' },
    { id: 'fac-8', facility: 'Facility 8', totalSurveys: 13, submission: 250, average: 87, vsTarget: '-0.2', status: 'Below target' },
    { id: 'fac-9', facility: 'Facility 7', totalSurveys: 14, submission: 360, average: 90, vsTarget: '+0.1', status: 'Meets target' },
    { id: 'fac-10', facility: 'Facility 9', totalSurveys: 19, submission: 310, average: 93, vsTarget: '+0.4', status: 'Meets target' },
  ];

  readonly facilitySurveySummaryRows: FacilitySurveySummaryRow[] = Array.from({ length: 10 }, (_, i) => ({
    id: `fss-${i + 1}`,
    survey: `Survey ${i + 1}`,
    totalSubmission: 234,
    average: 89,
  }));

  readonly sectorSurveySubmissions: SectorSurveySubmissionRow[] = Array.from({ length: 10 }, (_, i) => {
    const statuses: ('In Progress' | 'Completed')[] = ['In Progress', 'Completed'];
    return {
      id: `sss-${i + 1}`,
      survey: 'Survey 1',
      surveyor: 'Hassan Moham...',
      submittedAt: 'Jan 15, 2024',
      status: statuses[i % 2],
      percentage: 89,
    };
  });

  readonly sectorStandardBars: ActionPlanChartBar[] = [
    { label: '1', value: 47, color: '#001B44' },
    { label: '2', value: 80, color: '#003366' },
    { label: '3', value: 53, color: '#00558E' },
    { label: '4', value: 65, color: '#5D8BA6' },
    { label: '5', value: 36, color: '#B5CCE0' },
    { label: '6', value: 102, color: '#0E3958' },
    { label: '7', value: 8, color: '#0A548E' },
    { label: '8', value: 93, color: '#29B29B' },
    { label: '9', value: 59, color: '#ECD054' },
    { label: '10', value: 22, color: '#ED583B' },
  ];

  readonly facilityTargetBars: ActionPlanChartBar[] = [
    { label: 'Hospital 1', value: 0.25, color: '#001B44' },
    { label: 'Hospital 2', value: 0.45, color: '#003366' },
    { label: 'Hospital 3', value: 0.60, color: '#00558E' },
    { label: 'Hospital 4', value: 0.20, color: '#5D8BA6' },
    { label: 'Hospital 5', value: 0.43, color: '#B5CCE0' },
    { label: 'Hospital 6', value: 0.87, color: '#0E3958' },
    { label: 'Hospital 7', value: 0.20, color: '#0A548E' },
    { label: 'Hospital 8', value: 0.43, color: '#29B29B' },
    { label: 'Hospital 9', value: 0.31, color: '#ECD054' },
    { label: 'Hospital 10', value: 0.17, color: '#2E3460' },
  ];

  readonly surveyLevelRows: SurveyLevelRow[] = [
    {
      id: 'sl-1',
      survey: 'Patient Satisfac...',
      fullName: 'Patient Satisfaction',
      submission: 44,
      completed: 20,
      pending: 4,
      average: 79,
      domains: 2,
      subdomains: 15,
      questions: 3,
      lastUpdated: 'Jan 15, 2024',
    },
    ...Array.from({ length: 9 }, (_, i): SurveyLevelRow => ({
      id: `sl-${i + 2}`,
      survey: `Survey ${i + 2}`,
      fullName: `Survey ${i + 2}`,
      submission: 44,
      completed: 20,
      pending: 4,
      average: 79,
      domains: 2,
      subdomains: 15,
      questions: 3,
      lastUpdated: 'Jan 15, 2024',
    })),
  ];

  readonly surveyStatusPairedBars: SurveyStatusPairedBar[] = [
    { label: 'Patient Satisfa...', completed: 86, pending: 5 },
    { label: 'Survey 2 Patie...', completed: 66, pending: 6 },
    { label: 'Survey 3 Patie...', completed: 46, pending: 8 },
    { label: 'Survey 4 Patie...', completed: 28, pending: 4 },
    { label: 'Survey 5 Patie...', completed: 100, pending: 17 },
    { label: 'Survey 6 Patie...', completed: 43, pending: 5 },
    { label: 'Survey 7 Patie...', completed: 86, pending: 16 },
    { label: 'Survey 8 Patie...', completed: 58, pending: 10 },
    { label: 'Survey 9 Patie...', completed: 31, pending: 10 },
    { label: 'Survey 10 Pati...', completed: 31, pending: 10 },
  ];

  readonly surveyDomainRows: SurveyDomainRow[] = [
    { id: 'dom-1', domain: 'Infection Prevention & Control', average: 89, subdomains: 2, questions: 22 },
    { id: 'dom-2', domain: 'Medication Safety', average: 89, subdomains: 2, questions: 22 },
    { id: 'dom-3', domain: 'Domain 3', average: 89, subdomains: 0, questions: 22 },
    ...Array.from({ length: 7 }, (_, i): SurveyDomainRow => ({
      id: `dom-${i + 4}`,
      domain: `Domain ${i + 4}`,
      average: 89,
      subdomains: 2,
      questions: 22,
    })),
  ];

  readonly surveySubdomainRows: SurveySubdomainRow[] = Array.from({ length: 10 }, (_, i) => ({
    id: `sub-${i + 1}`,
    subdomain: 'Subdomain 1',
    average: 89,
    questions: 21,
  }));

  readonly surveyQuestionRows: SurveyQuestionRow[] = [
    {
      id: 'q-1',
      question: 'Are hand hygiene facilities available at a...',
      fullQuestion: 'Are hand hygiene facilities available at all points of care?',
      average: 99,
    },
    ...Array.from({ length: 9 }, (_, i): SurveyQuestionRow => ({
      id: `q-${i + 2}`,
      question: `Question ${i + 2}`,
      fullQuestion: `Question ${i + 2}`,
      average: 99,
    })),
  ];

  readonly surveyorSummaryRows: SurveyorSummaryRow[] = Array.from({ length: 10 }, (_, i) => ({
    id: `sum-${i + 1}`,
    surveyor: 'Hassan Mohamed',
    role: 'Super Admin',
    submission: 14,
    completed: 9,
    pending: 5,
    relatedTo: 'Cairo-Al Sa...',
    average: 45,
    lastSubmission: 'Jan 15, 2024',
    sector: 'Curative Sector',
    governorate: 'Cairo',
    facility: 'Kasr Al-Aini Hospital',
  }));

  readonly surveyorSurveySummaryRows: SurveyorSurveySummaryRow[] = Array.from(
    { length: 10 },
    (_, i) => ({
      id: `ssum-${i + 1}`,
      survey: `Survey ${i + 1}`,
      totalSubmission: 234,
      average: 89,
    })
  );

  readonly surveyorDetailRows: SurveyorDetailRow[] = [
    {
      id: 'sd-1',
      survey: 'Patient Satisfa...',
      submission: 14,
      completed: 9,
      pending: 5,
      expired: 5,
      average: 5,
      lastSubmission: 'Jan 15, 2024',
    },
    ...Array.from({ length: 9 }, (_, i): SurveyorDetailRow => ({
      id: `sd-${i + 2}`,
      survey: `Survey ${i + 2}`,
      submission: 14,
      completed: 9,
      pending: 5,
      expired: 5,
      average: 5,
      lastSubmission: 'Jan 15, 2024',
    })),
  ];

  readonly surveyorExpiredPairedBars: { label: string; completed: number; expired: number }[] = [
    { label: 'Patient Satisfa...', completed: 86, expired: 5 },
    { label: 'Survey 2 Patie...', completed: 66, expired: 6 },
    { label: 'Survey 3 Patie...', completed: 46, expired: 8 },
    { label: 'Survey 4 Patie...', completed: 28, expired: 4 },
    { label: 'Survey 5 Patie...', completed: 100, expired: 17 },
    { label: 'Survey 6 Patie...', completed: 43, expired: 5 },
    { label: 'Survey 7 Patie...', completed: 86, expired: 16 },
    { label: 'Survey 8 Patie...', completed: 58, expired: 10 },
    { label: 'Survey 9 Patie...', completed: 31, expired: 10 },
    { label: 'Survey 10 Pati...', completed: 31, expired: 10 },
  ];

  readonly visitSectorRows: VisitResultRow[] = [
    { id: 'vs-1', name: 'Cairo', average: 54, jan: 57, feb: 23, mar: 87, apr: 99, may: 12, jun: 12 },
    { id: 'vs-2', name: 'Giza', average: 54, jan: 57, feb: 23, mar: 87, apr: 99, may: 12, jun: 12 },
    ...Array.from({ length: 8 }, (_, i): VisitResultRow => ({
      id: `vs-${i + 3}`,
      name: `Sector ${i + 3}`,
      average: 54,
      jan: 57,
      feb: 23,
      mar: 87,
      apr: 99,
      may: 12,
      jun: 12,
    })),
  ];

  readonly visitDirectorateRows: VisitResultRow[] = Array.from({ length: 10 }, (_, i) => ({
    id: `vd-${i + 1}`,
    name: `Governorate ${i + 1}`,
    average: 54,
    jan: 57,
    feb: 23,
    mar: 87,
    apr: 99,
    may: 12,
    jun: 12,
  }));

  readonly visitHospitalRows: VisitResultRow[] = [
    { id: 'vh-1', name: 'Facility 1', average: 54, jan: 57, feb: 23, mar: 87, apr: 99, may: 12, jun: 12 },
    { id: 'vh-2', name: 'Facility 2', average: 54, jan: 57, feb: 23, mar: 87, apr: 99, may: 12, jun: 12 },
    { id: 'vh-3', name: 'Facility 3', average: 77, jan: 74, feb: 28, mar: 89, apr: 96, may: 17, jun: 7 },
    { id: 'vh-4', name: 'Facility 4', average: 62, jan: 60, feb: 30, mar: 85, apr: 95, may: 15, jun: 10 },
    { id: 'vh-5', name: 'Facility 5', average: 68, jan: 65, feb: 35, mar: 88, apr: 93, may: 18, jun: 11 },
    { id: 'vh-6', name: 'Facility 6', average: 65, jan: 68, feb: 32, mar: 86, apr: 94, may: 19, jun: 5 },
    { id: 'vh-7', name: 'Facility 7', average: 72, jan: 71, feb: 29, mar: 83, apr: 91, may: 14, jun: 4 },
    { id: 'vh-8', name: 'Facility 8', average: 80, jan: 78, feb: 33, mar: 82, apr: 85, may: 22, jun: 9 },
    { id: 'vh-9', name: 'Facility 9', average: 75, jan: 70, feb: 40, mar: 80, apr: 90, may: 20, jun: 8 },
    { id: 'vh-10', name: 'Facility 10', average: 50, jan: 55, feb: 25, mar: 90, apr: 92, may: 10, jun: 6 },
  ];

  markNotificationRead(id: string): void {
    this.notifications.update((items) =>
      items.map((item) => (item.id === id ? { ...item, unread: false } : item))
    );
  }

  toggleActionPlanComplete(id: string): void {
    this.actionPlans.update((plans) =>
      plans.map((p) =>
        p.id === id
          ? { ...p, status: p.status === 'Completed' ? 'In Progress' : 'Completed' }
          : p
      )
    );
  }

  addContribution(planId: string, text: string): void {
    const trimmed = text.trim();
    if (!trimmed) return;
    this.actionPlans.update((plans) =>
      plans.map((p) =>
        p.id === planId
          ? {
              ...p,
              contributions: [
                ...p.contributions,
                {
                  id: `c-${Date.now()}`,
                  author: 'Sarah Ahmed',
                  date: 'Jan 15, 2024',
                  text: trimmed,
                },
              ],
            }
          : p
      )
    );
  }

  getActionPlanById(id: string): ActionPlanItem {
    const list = this.actionPlans();
    return list.find((p) => p.id === id) ?? list[0];
  }

  exportCurrentCsv(filename: string, headers: string[], rows: string[][]): void {
    if (typeof document === 'undefined') return;
    const csv = [
      headers.join(','),
      ...rows.map((r) => r.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(',')),
    ].join('\n');
    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  }

  exportReport(format: 'excel' | 'word' | 'pdf', breadcrumbs: string[]): void {
    if (typeof document === 'undefined' || typeof window === 'undefined') return;
    const title = breadcrumbs[breadcrumbs.length - 1] || 'HealthTrack Report';
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'report';
    const exportedAt = new Date().toLocaleString('en-US');

    if (format === 'excel') {
      this.exportCurrentCsv(
        `${slug}.csv`,
        ['Report', 'Breadcrumb Path', 'Exported At', 'Total Surveys', 'Average Score'],
        [[title, breadcrumbs.join(' > '), exportedAt, '1234', '69.9%']]
      );
      return;
    }

    if (format === 'word') {
      const html = `
        <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word">
          <head><meta charset="utf-8"><title>${title}</title></head>
          <body style="font-family: Arial, sans-serif; color: #111827; padding: 24px;">
            <h1 style="color: #1E2B58; margin-bottom: 4px;">HealthTrack M&amp;E - ${title}</h1>
            <p style="color: #6B7280; font-size: 13px; margin-top: 0;">Section: ${breadcrumbs.join(' &raquo; ')} | Exported: ${exportedAt}</p>
            <hr style="border: 0; border-top: 1px solid #EAEDF2; margin: 16px 0;" />
            <table border="1" cellspacing="0" cellpadding="8" style="border-collapse: collapse; width: 100%; font-size: 13px;">
              <tr style="background: #F4F8FF;"><th>Metric</th><th>Value</th></tr>
              <tr><td>Total Surveys</td><td>1,234</td></tr>
              <tr><td>Completed Surveys</td><td>1,000</td></tr>
              <tr><td>Pending Surveys</td><td>234</td></tr>
              <tr><td>Total Average Percentage</td><td>69.9%</td></tr>
            </table>
          </body>
        </html>
      `;
      const blob = new Blob([html], { type: 'application/msword;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${slug}.doc`;
      link.click();
      URL.revokeObjectURL(url);
      return;
    }

    window.print();
  }
}
