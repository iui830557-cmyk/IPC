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

export interface CriticalAlertRecord {
  id: string;
  ruleName: string;
  hospital: string;
  division: string;
  surveyId: string;
  surveyName: string;
  questionId: string;
  questionText: string;
  answer: string;
  surveyorName: string;
  raisedAt: string;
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
}

export interface OverviewSurveyRecord {
  id: string;
  surveyName: string;
  surveyorName: string;
  sector: string;
  governorate: string;
  facility: string;
  submittedAt: string;
}

export interface OverviewFilterState {
  sector: string;
  governorate: string;
  facility: string;
  surveyor: string;
  date: string;
}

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

  readonly criticalAlerts: CriticalAlertRecord[] = [
    {
      id: 'alt-1',
      ruleName: 'Zero stock of safety supplies',
      hospital: 'Fakous Emergency',
      division: 'Emergency Division',
      surveyId: 'srv-101',
      surveyName: 'Patient Satisfaction',
      questionId: 'q-101',
      questionText: 'Are essential safety supplies (gloves, masks, gowns) stocked above minimum threshold?',
      answer: 'No - Zero stock observed',
      surveyorName: 'Hassan Mohamed',
      raisedAt: 'Jan 22, 2024',
    },
    {
      id: 'alt-2',
      ruleName: 'Same-organism cross-transmission',
      hospital: 'Bilbeis Central',
      division: 'Intensive Care Unit',
      surveyId: 'srv-102',
      surveyName: 'Infection Prevention & Control',
      questionId: 'q-102',
      questionText: 'Were any same-organism cross-transmission clusters identified in the unit this month?',
      answer: 'Yes - Two linked cases reported',
      surveyorName: 'Sara Abdallah',
      raisedAt: 'Jan 19, 2024',
    },
    {
      id: 'alt-3',
      ruleName: 'No isolation area for droplet/airborne diseases',
      hospital: 'Zagazig General',
      division: 'Respiratory Ward',
      surveyId: 'srv-103',
      surveyName: 'Emergency Care Readiness',
      questionId: 'q-103',
      questionText: 'Is a dedicated segregated isolation area available for droplet/airborne cases?',
      answer: 'No - No isolation room available',
      surveyorName: 'Khaled Hassan',
      raisedAt: 'Jan 15, 2024',
    },
    {
      id: 'alt-4',
      ruleName: 'Zero stock of safety supplies',
      hospital: 'New Salhia Central',
      division: 'Emergency Division',
      surveyId: 'srv-104',
      surveyName: 'Surgical Safety Checklist',
      questionId: 'q-104',
      questionText: 'Are sterile safety supplies and PPE kits stocked at all emergency bays?',
      answer: 'No - Zero stock in emergency bay',
      surveyorName: 'Mohamed Ali',
      raisedAt: 'Jan 12, 2024',
    },
    {
      id: 'alt-5',
      ruleName: 'Zero stock of safety supplies',
      hospital: 'Al-Ashir (Health Insurance)',
      division: 'Outpatient Clinic',
      surveyId: 'srv-105',
      surveyName: 'Medication Safety Audit',
      questionId: 'q-105',
      questionText: 'Are sharps containers and protective safety supplies stocked in every treatment room?',
      answer: 'No - Out of stock across 3 rooms',
      surveyorName: 'Rania El-Hossaini',
      raisedAt: 'Jan 09, 2024',
    },
    {
      id: 'alt-6',
      ruleName: 'Zero stock of safety supplies',
      hospital: 'Fakous Fever Hospital',
      division: 'Isolation Ward',
      surveyId: 'srv-106',
      surveyName: 'Hand Hygiene Compliance',
      questionId: 'q-106',
      questionText: 'Are N95 respirators and eye protection safety supplies replenished per shift?',
      answer: 'No - Zero stock at shift handover',
      surveyorName: 'Amina El-Sayed',
      raisedAt: 'Jan 05, 2024',
    },
  ];

  getSortedCriticalAlerts(): CriticalAlertRecord[] {
    return [...this.criticalAlerts].sort((a, b) => {
      const ka = this.parseDisplayDateKey(a.raisedAt) ?? 0;
      const kb = this.parseDisplayDateKey(b.raisedAt) ?? 0;
      return kb - ka;
    });
  }

  getCriticalAlertById(id: string): CriticalAlertRecord | null {
    return this.criticalAlerts.find((item) => item.id === id) ?? null;
  }

  getCriticalAlertBySurveyId(surveyId: string): CriticalAlertRecord | null {
    return this.criticalAlerts.find((item) => item.surveyId === surveyId) ?? null;
  }

  getCriticalAlertRuleNames(): string[] {
    return Array.from(new Set(this.criticalAlerts.map((item) => item.ruleName)));
  }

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

  readonly filterResultSurveys: OverviewSurveyRecord[] = [
    // Curative Sector -> Cairo -> Kasr Al-Aini Hospital (10 surveys across Jan, Feb, Mar)
    {
      id: 'fr1',
      surveyName: 'Patient Satisfaction',
      surveyorName: 'Hassan Mohamed',
      sector: 'Curative Sector',
      governorate: 'Cairo',
      facility: 'Kasr Al-Aini Hospital',
      submittedAt: 'Jan 02, 2024',
    },
    {
      id: 'fr2',
      surveyName: 'Infection Prevention & Control',
      surveyorName: 'Hassan Mohamed',
      sector: 'Curative Sector',
      governorate: 'Cairo',
      facility: 'Kasr Al-Aini Hospital',
      submittedAt: 'Jan 04, 2024',
    },
    {
      id: 'fr3',
      surveyName: 'Medication Safety Audit',
      surveyorName: 'Hassan Mohamed',
      sector: 'Curative Sector',
      governorate: 'Cairo',
      facility: 'Kasr Al-Aini Hospital',
      submittedAt: 'Jan 07, 2024',
    },
    {
      id: 'fr4',
      surveyName: 'Emergency Care Readiness',
      surveyorName: 'Hassan Mohamed',
      sector: 'Curative Sector',
      governorate: 'Cairo',
      facility: 'Kasr Al-Aini Hospital',
      submittedAt: 'Jan 09, 2024',
    },
    {
      id: 'fr5',
      surveyName: 'Surgical Safety Checklist',
      surveyorName: 'Mohamed Ali',
      sector: 'Curative Sector',
      governorate: 'Cairo',
      facility: 'Kasr Al-Aini Hospital',
      submittedAt: 'Jan 05, 2024',
    },
    {
      id: 'fr6',
      surveyName: 'Hand Hygiene Compliance',
      surveyorName: 'Sara Abdallah',
      sector: 'Curative Sector',
      governorate: 'Cairo',
      facility: 'Kasr Al-Aini Hospital',
      submittedAt: 'Jan 08, 2024',
    },
    {
      id: 'fr7',
      surveyName: 'Radiology Safety Audit',
      surveyorName: 'Hassan Mohamed',
      sector: 'Curative Sector',
      governorate: 'Cairo',
      facility: 'Kasr Al-Aini Hospital',
      submittedAt: 'Jan 18, 2024',
    },
    {
      id: 'fr8',
      surveyName: 'Patient Rights & Privacy',
      surveyorName: 'Mohamed Ali',
      sector: 'Curative Sector',
      governorate: 'Cairo',
      facility: 'Kasr Al-Aini Hospital',
      submittedAt: 'Jan 24, 2024',
    },
    {
      id: 'fr9',
      surveyName: 'ICU Safety & Monitoring',
      surveyorName: 'Hassan Mohamed',
      sector: 'Curative Sector',
      governorate: 'Cairo',
      facility: 'Kasr Al-Aini Hospital',
      submittedAt: 'Feb 08, 2024',
    },
    {
      id: 'fr10',
      surveyName: 'Triage & Intake Protocol',
      surveyorName: 'Hassan Mohamed',
      sector: 'Curative Sector',
      governorate: 'Cairo',
      facility: 'Kasr Al-Aini Hospital',
      submittedAt: 'Mar 05, 2024',
    },

    // Curative Sector -> Cairo -> El-Demerdash Hospital (4 surveys)
    {
      id: 'fr11',
      surveyName: 'Patient Satisfaction',
      surveyorName: 'Mohamed Ali',
      sector: 'Curative Sector',
      governorate: 'Cairo',
      facility: 'El-Demerdash Hospital',
      submittedAt: 'Jan 06, 2024',
    },
    {
      id: 'fr12',
      surveyName: 'Clinical Laboratory Quality',
      surveyorName: 'Rania El-Hossaini',
      sector: 'Curative Sector',
      governorate: 'Cairo',
      facility: 'El-Demerdash Hospital',
      submittedAt: 'Jan 14, 2024',
    },
    {
      id: 'fr13',
      surveyName: 'Medical Waste Management',
      surveyorName: 'Hassan Mohamed',
      sector: 'Curative Sector',
      governorate: 'Cairo',
      facility: 'El-Demerdash Hospital',
      submittedAt: 'Feb 14, 2024',
    },
    {
      id: 'fr14',
      surveyName: 'Outpatient Care Experience',
      surveyorName: 'Mohamed Ali',
      sector: 'Curative Sector',
      governorate: 'Cairo',
      facility: 'El-Demerdash Hospital',
      submittedAt: 'Mar 11, 2024',
    },

    // Curative Sector -> Giza -> Giza General Hospital (3 surveys)
    {
      id: 'fr15',
      surveyName: 'Surgical Safety Checklist',
      surveyorName: 'Khaled Hassan',
      sector: 'Curative Sector',
      governorate: 'Giza',
      facility: 'Giza General Hospital',
      submittedAt: 'Jan 05, 2024',
    },
    {
      id: 'fr16',
      surveyName: 'Discharge Planning Quality',
      surveyorName: 'Mohamed Ali',
      sector: 'Curative Sector',
      governorate: 'Giza',
      facility: 'Giza General Hospital',
      submittedAt: 'Feb 19, 2024',
    },
    {
      id: 'fr17',
      surveyName: 'Biomedical Equipment Check',
      surveyorName: 'Hassan Mohamed',
      sector: 'Curative Sector',
      governorate: 'Giza',
      facility: 'Giza General Hospital',
      submittedAt: 'Mar 12, 2024',
    },

    // Curative Sector -> Giza -> Al-Sofia Central Hospital (3 surveys)
    {
      id: 'fr18',
      surveyName: 'Patient Satisfaction',
      surveyorName: 'Sara Abdallah',
      sector: 'Curative Sector',
      governorate: 'Giza',
      facility: 'Al-Sofia Central Hospital',
      submittedAt: 'Jan 15, 2024',
    },
    {
      id: 'fr19',
      surveyName: 'Emergency Care Readiness',
      surveyorName: 'Khaled Hassan',
      sector: 'Curative Sector',
      governorate: 'Giza',
      facility: 'Al-Sofia Central Hospital',
      submittedAt: 'Feb 04, 2024',
    },
    {
      id: 'fr20',
      surveyName: 'Staff Occupational Safety',
      surveyorName: 'Khaled Hassan',
      sector: 'Curative Sector',
      governorate: 'Giza',
      facility: 'Al-Sofia Central Hospital',
      submittedAt: 'Mar 19, 2024',
    },

    // Preventive Sector -> Alexandria -> Alexandria Preventive Center (3 surveys)
    {
      id: 'fr21',
      surveyName: 'Immunization Cold-Chain Audit',
      surveyorName: 'Amina El-Sayed',
      sector: 'Preventive Sector',
      governorate: 'Alexandria',
      facility: 'Alexandria Preventive Center',
      submittedAt: 'Jan 03, 2024',
    },
    {
      id: 'fr22',
      surveyName: 'Preventive Sanitation Audit',
      surveyorName: 'Rania El-Hossaini',
      sector: 'Preventive Sector',
      governorate: 'Alexandria',
      facility: 'Alexandria Preventive Center',
      submittedAt: 'Feb 11, 2024',
    },
    {
      id: 'fr23',
      surveyName: 'Vaccination Coverage Review',
      surveyorName: 'Amina El-Sayed',
      sector: 'Preventive Sector',
      governorate: 'Alexandria',
      facility: 'Alexandria Preventive Center',
      submittedAt: 'Mar 07, 2024',
    },

    // Preventive Sector -> Alexandria -> Shatby Maternal Clinic (2 surveys)
    {
      id: 'fr24',
      surveyName: 'Maternal Care Assessment',
      surveyorName: 'Rania El-Hossaini',
      sector: 'Preventive Sector',
      governorate: 'Alexandria',
      facility: 'Shatby Maternal Clinic',
      submittedAt: 'Jan 21, 2024',
    },
    {
      id: 'fr25',
      surveyName: 'Infection Prevention & Control',
      surveyorName: 'Rania El-Hossaini',
      sector: 'Preventive Sector',
      governorate: 'Alexandria',
      facility: 'Shatby Maternal Clinic',
      submittedAt: 'Mar 16, 2024',
    },

    // Preventive Sector -> Sharqia -> Zagazig Preventive Center (2 surveys)
    {
      id: 'fr26',
      surveyName: 'Facility Water & Sanitation',
      surveyorName: 'Amina El-Sayed',
      sector: 'Preventive Sector',
      governorate: 'Sharqia',
      facility: 'Zagazig Preventive Center',
      submittedAt: 'Feb 06, 2024',
    },
    {
      id: 'fr27',
      surveyName: 'Community Outreach Review',
      surveyorName: 'Mohamed Ali',
      sector: 'Preventive Sector',
      governorate: 'Sharqia',
      facility: 'Zagazig Preventive Center',
      submittedAt: 'Mar 22, 2024',
    },

    // Health Insurance -> Luxor -> Luxor International Hospital (3 surveys)
    {
      id: 'fr28',
      surveyName: 'Patient Intake & Claims Quality',
      surveyorName: 'Youssef Ibrahim',
      sector: 'Health Insurance',
      governorate: 'Luxor',
      facility: 'Luxor International Hospital',
      submittedAt: 'Jan 08, 2024',
    },
    {
      id: 'fr29',
      surveyName: 'Patient Satisfaction',
      surveyorName: 'Amina El-Sayed',
      sector: 'Health Insurance',
      governorate: 'Luxor',
      facility: 'Luxor International Hospital',
      submittedAt: 'Feb 18, 2024',
    },
    {
      id: 'fr30',
      surveyName: 'Pharmacy Dispensing Audit',
      surveyorName: 'Youssef Ibrahim',
      sector: 'Health Insurance',
      governorate: 'Luxor',
      facility: 'Luxor International Hospital',
      submittedAt: 'Mar 03, 2024',
    },

    // Health Insurance -> Aswan -> Aswan Insurance Hospital (2 surveys)
    {
      id: 'fr31',
      surveyName: 'Emergency Care Readiness',
      surveyorName: 'Youssef Ibrahim',
      sector: 'Health Insurance',
      governorate: 'Aswan',
      facility: 'Aswan Insurance Hospital',
      submittedAt: 'Jan 27, 2024',
    },
    {
      id: 'fr32',
      surveyName: 'Medication Safety Audit',
      surveyorName: 'Sara Abdallah',
      sector: 'Health Insurance',
      governorate: 'Aswan',
      facility: 'Aswan Insurance Hospital',
      submittedAt: 'Feb 25, 2024',
    },

    // University Hospitals -> Dakahlia -> Mansoura University Hospital (2 surveys)
    {
      id: 'fr33',
      surveyName: 'Teaching Ward Supervision',
      surveyorName: 'Sara Abdallah',
      sector: 'University Hospitals',
      governorate: 'Dakahlia',
      facility: 'Mansoura University Hospital',
      submittedAt: 'Jan 12, 2024',
    },
    {
      id: 'fr34',
      surveyName: 'University Clinical Audit',
      surveyorName: 'Sara Abdallah',
      sector: 'University Hospitals',
      governorate: 'Dakahlia',
      facility: 'Mansoura University Hospital',
      submittedAt: 'Mar 20, 2024',
    },

    // University Hospitals -> Assiut -> Assiut University Hospital (2 surveys)
    {
      id: 'fr35',
      surveyName: 'Hand Hygiene Compliance',
      surveyorName: 'Khaled Hassan',
      sector: 'University Hospitals',
      governorate: 'Assiut',
      facility: 'Assiut University Hospital',
      submittedAt: 'Feb 21, 2024',
    },
    {
      id: 'fr36',
      surveyName: 'ICU Safety & Monitoring',
      surveyorName: 'Khaled Hassan',
      sector: 'University Hospitals',
      governorate: 'Assiut',
      facility: 'Assiut University Hospital',
      submittedAt: 'Mar 24, 2024',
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
  readonly overviewFilter = signal<OverviewFilterState>({ ...EMPTY_OVERVIEW_FILTER });

  getSurveysInDateRange(date: string): OverviewSurveyRecord[] {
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
          .map((row) => row.facility)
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
              (!facility || row.facility === facility)
          )
          .map((row) => row.surveyorName)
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

  getFilteredSurveys(filter: OverviewFilterState): OverviewSurveyRecord[] {
    const dateRange = this.parseDateRange(filter.date);

    return this.filterResultSurveys.filter((row) => {
      if (filter.sector && row.sector !== filter.sector) {
        return false;
      }
      if (filter.governorate && row.governorate !== filter.governorate) {
        return false;
      }
      if (filter.facility && row.facility !== filter.facility) {
        return false;
      }
      if (filter.surveyor && row.surveyorName !== filter.surveyor) {
        return false;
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

  parseDisplayDateKey(displayDate: string): number | null {
    const m = /^([A-Za-z]{3})\s+(\d{1,2}),\s+(\d{4})$/.exec(displayDate.trim());
    if (m) {
      const shortMonths = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
      const mIdx = shortMonths.indexOf(m[1].toLowerCase());
      if (mIdx !== -1) {
        return Number(m[3]) * 10000 + (mIdx + 1) * 100 + Number(m[2]);
      }
    }
    const parsed = new Date(displayDate);
    if (Number.isNaN(parsed.getTime())) {
      return null;
    }
    return parsed.getFullYear() * 10000 + (parsed.getMonth() + 1) * 100 + parsed.getDate();
  }

  parseDateRange(raw: string): { start: number; end: number } | null {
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
