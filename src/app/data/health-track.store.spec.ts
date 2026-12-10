import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { EMPTY_OVERVIEW_FILTER, HealthTrackStore } from './health-track.store';
import { CriticalAlertsPage } from '../pages/critical-alerts/critical-alerts';
import { FilterResultPage } from '../pages/filter-result/filter-result';
import { OverviewPage } from '../pages/overview/overview';
import { SurveyDetailsPage } from '../pages/survey-details/survey-details';

describe('HealthTrackStore & Overview/Show Surveys Filtering', () => {
  let store: HealthTrackStore;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OverviewPage, FilterResultPage],
      providers: [provideRouter([])],
    }).compileComponents();

    store = TestBed.inject(HealthTrackStore);
  });

  it('maintains a consistent 1-to-1 hierarchy and rich mock dataset (>= 30 surveys)', () => {
    const rows = store.filterResultSurveys;
    expect(rows.length).toBeGreaterThanOrEqual(30);

    const sectors = new Set(rows.map((r) => r.sector));
    const governorates = new Set(rows.map((r) => r.governorate));
    const facilities = new Set(rows.map((r) => r.facility));
    const surveyors = new Set(rows.map((r) => r.surveyorName));
    const months = new Set(rows.map((r) => r.submittedAt.slice(0, 3) + '-' + r.submittedAt.slice(-4)));

    expect(sectors.size).toBeGreaterThanOrEqual(3);
    expect(governorates.size).toBeGreaterThanOrEqual(3);
    expect(facilities.size).toBeGreaterThanOrEqual(6);
    expect(surveyors.size).toBeGreaterThanOrEqual(6);
    expect(months.size).toBeGreaterThanOrEqual(3);

    const facilityToGov = new Map<string, string>();
    const govToSector = new Map<string, string>();

    for (const row of rows) {
      const prevGov = facilityToGov.get(row.facility);
      if (prevGov) {
        expect(prevGov).toBe(row.governorate);
      } else {
        facilityToGov.set(row.facility, row.governorate);
      }

      const prevSector = govToSector.get(row.governorate);
      if (prevSector) {
        expect(prevSector).toBe(row.sector);
      } else {
        govToSector.set(row.governorate, row.sector);
      }
    }
  });

  it('opens Overview and Show Surveys with empty default filters and shows all surveys', () => {
    expect(store.overviewFilter()).toEqual(EMPTY_OVERVIEW_FILTER);

    const overviewFixture = TestBed.createComponent(OverviewPage);
    overviewFixture.detectChanges();
    const overview = overviewFixture.componentInstance;
    expect(overview.dateValue()).toBe('');
    expect(overview.sectorValue()).toBe('');
    expect(overview.governorateValue()).toBe('');
    expect(overview.facilityValue()).toBe('');
    expect(overview.surveyorValue()).toBe('');

    const resultFixture = TestBed.createComponent(FilterResultPage);
    resultFixture.detectChanges();
    const result = resultFixture.componentInstance;
    expect(result.dateValue()).toBe('');
    expect(result.sectorValue()).toBe('');
    expect(result.governorateValue()).toBe('');
    expect(result.facilityValue()).toBe('');
    expect(result.surveyorValue()).toBe('');
    expect(result.sortedRows().length).toBe(store.filterResultSurveys.length);
    expect(result.pagedRows().length).toBe(10);
  });

  it('verifies all filter combinations in the acceptance tests', () => {
    // 1. Empty filter returns all surveys
    const allRows = store.getFilteredSurveys(EMPTY_OVERVIEW_FILTER);
    expect(allRows.length).toBe(store.filterResultSurveys.length);

    // 2. Select Surveyor "Hassan Mohamed"
    const bySurveyor = store.getFilteredSurveys({
      ...EMPTY_OVERVIEW_FILTER,
      surveyor: 'Hassan Mohamed',
    });
    expect(bySurveyor.length).toBeGreaterThan(0);
    expect(bySurveyor.every((r) => r.surveyorName === 'Hassan Mohamed')).toBe(true);

    // 3. Add Facilities "Kasr Al-Aini Hospital"
    const bySurveyorAndFacility = store.getFilteredSurveys({
      ...EMPTY_OVERVIEW_FILTER,
      surveyor: 'Hassan Mohamed',
      facility: 'Kasr Al-Aini Hospital',
    });
    expect(bySurveyorAndFacility.length).toBeGreaterThan(0);
    expect(bySurveyorAndFacility.length).toBeLessThanOrEqual(bySurveyor.length);
    expect(
      bySurveyorAndFacility.every(
        (r) =>
          r.surveyorName === 'Hassan Mohamed' &&
          r.facility === 'Kasr Al-Aini Hospital' &&
          `${r.governorate} - ${r.facility}` === 'Cairo - Kasr Al-Aini Hospital'
      )
    ).toBe(true);

    // 4. Add Date range "01/01/2024 - 09/01/2024"
    const byDateRange = store.getFilteredSurveys({
      ...EMPTY_OVERVIEW_FILTER,
      date: '01/01/2024 - 09/01/2024',
      surveyor: 'Hassan Mohamed',
      facility: 'Kasr Al-Aini Hospital',
    });
    expect(byDateRange.length).toBeGreaterThan(0);
    expect(byDateRange.length).toBeLessThanOrEqual(bySurveyorAndFacility.length);
    for (const row of byDateRange) {
      const key = store.parseDisplayDateKey(row.submittedAt);
      expect(key).not.toBeNull();
      expect(key!).toBeGreaterThanOrEqual(20240101);
      expect(key!).toBeLessThanOrEqual(20240109);
      expect(row.surveyorName).toBe('Hassan Mohamed');
      expect(row.facility).toBe('Kasr Al-Aini Hospital');
    }

    // 5. Combination with no data returns empty array
    const noMatch = store.getFilteredSurveys({
      date: '01/01/2024 - 09/01/2024',
      sector: 'Curative Sector',
      governorate: 'Cairo',
      facility: 'Kasr Al-Aini Hospital',
      surveyor: 'Youssef Ibrahim',
    });
    expect(noMatch.length).toBe(0);

    // 6. Reset returns back to all surveys
    const afterReset = store.getFilteredSurveys(EMPTY_OVERVIEW_FILTER);
    expect(afterReset.length).toBe(store.filterResultSurveys.length);
  });
});

describe('Critical Alerts Feature', () => {
  let store: HealthTrackStore;
  let paramMap$: BehaviorSubject<ReturnType<typeof convertToParamMap>>;
  let queryParamMap$: BehaviorSubject<ReturnType<typeof convertToParamMap>>;

  beforeEach(async () => {
    paramMap$ = new BehaviorSubject(convertToParamMap({}));
    queryParamMap$ = new BehaviorSubject(convertToParamMap({}));

    await TestBed.configureTestingModule({
      imports: [OverviewPage, CriticalAlertsPage, SurveyDetailsPage],
      providers: [
        provideRouter([{ path: 'overview', component: OverviewPage }]),
        {
          provide: ActivatedRoute,
          useValue: {
            paramMap: paramMap$.asObservable(),
            queryParamMap: queryParamMap$.asObservable(),
          },
        },
      ],
    }).compileComponents();

    store = TestBed.inject(HealthTrackStore);
  });

  it('maintains 6 distinct critical alerts matching the required rules', () => {
    expect(store.criticalAlerts.length).toBe(6);

    const zeroStock = store.criticalAlerts.filter(
      (a) => a.ruleName === 'Zero stock of safety supplies'
    );
    expect(zeroStock.length).toBe(4);
    expect(new Set(zeroStock.map((a) => a.hospital)).size).toBe(4);
    expect(new Set(store.criticalAlerts.map((a) => a.surveyId)).size).toBe(6);
    expect(new Set(store.criticalAlerts.map((a) => a.questionId)).size).toBe(6);

    const crossTx = store.criticalAlerts.find(
      (a) => a.ruleName === 'Same-organism cross-transmission'
    );
    expect(crossTx?.hospital).toBe('Bilbeis Central');

    const noIsolation = store.criticalAlerts.find(
      (a) => a.ruleName === 'No isolation area for droplet/airborne diseases'
    );
    expect(noIsolation).toBeTruthy();
  });

  it('renders the latest 3 alerts with concise two-level layout and shows 7-field portal tooltip on hover', async () => {
    const fixture = TestBed.createComponent(OverviewPage);
    fixture.detectChanges();
    const cmp = fixture.componentInstance;

    const top3 = cmp.topCriticalAlerts();
    expect(top3.length).toBe(3);
    expect(top3.map((a) => a.id)).toEqual(['alt-1', 'alt-2', 'alt-3']);

    const el = fixture.nativeElement as HTMLElement;
    const criticalSection = el.querySelectorAll('section')[1];
    expect(criticalSection).toBeTruthy();

    const sectionText = criticalSection.textContent ?? '';
    expect(sectionText).not.toContain('4 hospitals');
    expect(sectionText).toContain('Zero stock of safety supplies');
    expect(sectionText).toContain('Jan 22, 2024');
    expect(sectionText).toContain('Fakous Emergency');
    expect(sectionText).toContain(top3[0].questionText);

    // Division, survey name, surveyor name, and "= answer" must NOT appear inside the card
    expect(sectionText).not.toContain('Emergency Division');
    expect(sectionText).not.toContain('Intensive Care Unit');
    expect(sectionText).not.toContain('No - Zero stock observed');
    expect(sectionText).not.toContain('Hassan Mohamed');

    const firstButton = criticalSection.querySelector('button');
    expect(firstButton).toBeTruthy();

    vi.useFakeTimers();
    try {
      firstButton?.dispatchEvent(new Event('mouseenter'));
      await vi.advanceTimersByTimeAsync(350);
      await Promise.resolve();

      const portalTooltip = document.body.querySelector('[data-alert-detail-tooltip="true"]');
      expect(portalTooltip).not.toBeNull();
      const tipText = portalTooltip?.textContent ?? '';
      expect(tipText).toContain('Facilities');
      expect(tipText).toContain('Fakous Emergency');
      expect(tipText).toContain('Division');
      expect(tipText).toContain('Emergency Division');
      expect(tipText).toContain('Survey');
      expect(tipText).toContain('Patient Satisfaction');
      expect(tipText).toContain('Question');
      expect(tipText).toContain(top3[0].questionText);
      expect(tipText).toContain('Answer');
      expect(tipText).toContain('No - Zero stock observed');
      expect(tipText).toContain('Surveyor');
      expect(tipText).toContain('Hassan Mohamed');
      expect(tipText).toContain('Date');
      expect(tipText).toContain('Jan 22, 2024');

      firstButton?.dispatchEvent(new Event('mouseleave'));
      expect(document.body.querySelector('[data-alert-detail-tooltip="true"]')).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });

  it('shows all 6 flat alert rows on CriticalAlertsPage and filters accurately with AND logic', () => {
    const fixture = TestBed.createComponent(CriticalAlertsPage);
    fixture.detectChanges();
    const cmp = fixture.componentInstance;

    expect(cmp.sortedRows().length).toBe(6);
    const initialText = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(initialText).toContain('Showing data 6 entities of 6 entities');

    cmp.onRuleChange('Zero stock of safety supplies');
    fixture.detectChanges();
    expect(cmp.sortedRows().length).toBe(4);
    expect((fixture.nativeElement as HTMLElement).textContent ?? '').toContain(
      'Showing data 4 entities of 4 entities'
    );

    cmp.onSearchChange('Fakous');
    fixture.detectChanges();
    expect(cmp.sortedRows().length).toBe(2);

    cmp.onDateChange('20/01/2024 - 25/01/2024');
    fixture.detectChanges();
    expect(cmp.sortedRows().length).toBe(1);
    expect(cmp.sortedRows()[0].id).toBe('alt-1');

    cmp.resetFilters();
    fixture.detectChanges();
    expect(cmp.sortedRows().length).toBe(6);
  });

  it('opens an alert survey in SurveyDetailsPage, shows red banner, expands domain/subdomain, and highlights the alert question', () => {
    paramMap$.next(convertToParamMap({ surveyId: 'srv-101' }));
    queryParamMap$.next(convertToParamMap({ alert: 'alt-1' }));

    const fixture = TestBed.createComponent(SurveyDetailsPage);
    fixture.detectChanges();
    const cmp = fixture.componentInstance;

    expect(cmp.notFound()).toBe(false);
    expect(cmp.activeAlert()?.id).toBe('alt-1');
    expect(store.breadcrumbs()).toEqual(['Reports', 'Overview', 'Survey details']);
    expect(cmp.isDomainExpanded('d2')).toBe(true);
    expect(cmp.isSubDomainExpanded('sd-safety-supplies')).toBe(true);

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Fakous Emergency');
    expect(el.textContent).toContain('Hassan Mohamed');

    const highlighted = el.querySelector('[data-question-id="q-101"]');
    expect(highlighted).not.toBeNull();
    expect(highlighted?.getAttribute('data-alert-highlighted')).toBe('true');
  });

  it('shows Alert not found with a Back button returning to Overview when alert or survey does not match', () => {
    const router = TestBed.inject(Router);
    let navigatedUrl = '';
    const origNav = router.navigateByUrl.bind(router);
    router.navigateByUrl = ((url: string) => {
      navigatedUrl = url;
      return origNav(url);
    }) as typeof router.navigateByUrl;

    paramMap$.next(convertToParamMap({ surveyId: 'srv-102' }));
    queryParamMap$.next(convertToParamMap({ alert: 'alt-1' }));

    const fixture = TestBed.createComponent(SurveyDetailsPage);
    fixture.detectChanges();
    const cmp = fixture.componentInstance;

    expect(cmp.notFound()).toBe(true);
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Alert not found');

    const backBtn = Array.from(el.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Back')
    );
    expect(backBtn).toBeTruthy();
    backBtn?.click();
    expect(navigatedUrl).toBe('/overview');
  });
});

