import { describe, expect, it } from 'vitest';
import { EXAMPLE_PROMPTS, getDepartmentById } from '../../lib/campusData';
import { classifyProblem } from '../../lib/classifier';

describe('classifyProblem() — full department & playbook coverage', () => {
  const playbookCases: Array<{
    playbookId: string;
    departmentId: string;
    query: string;
  }> = [
    // 1. registrar (2 playbooks)
    {
      playbookId: 'course-registration-add-drop',
      departmentId: 'registrar',
      query: 'I need to drop a class before the add drop deadline due to a time conflict.',
    },
    {
      playbookId: 'transcript-grade-audit',
      departmentId: 'registrar',
      query: 'How do I request an official transcript and check a wrong grade on my degree audit?',
    },
    // 2. financial-aid (2 playbooks)
    {
      playbookId: 'tuition-billing-hold',
      departmentId: 'financial-aid',
      query: 'My tuition bill has an unexpected late fee and I need a payment plan.',
    },
    {
      playbookId: 'scholarship-aid-disbursement',
      departmentId: 'financial-aid',
      query: 'My scholarship disbursement is still pending after FAFSA verification.',
    },
    // 3. it-helpdesk (2 playbooks)
    {
      playbookId: 'it-account-login-mfa',
      departmentId: 'it-helpdesk',
      query: 'I got a new phone and am locked out of my authenticator app for Canvas login.',
    },
    {
      playbookId: 'it-wifi-network-software',
      departmentId: 'it-helpdesk',
      query: 'Campus wifi eduroam is not working and my dorm ethernet port has no internet.',
    },
    // 4. housing-dining (2 playbooks)
    {
      playbookId: 'housing-maintenance-lockout',
      departmentId: 'housing-dining',
      query: 'There is a water leak under my dorm sink and the heating is broken.',
    },
    {
      playbookId: 'housing-roommate-mealplan',
      departmentId: 'housing-dining',
      query: 'I have a roommate conflict over noise and also want to change my meal plan.',
    },
    // 5. health-counseling (1 playbook)
    {
      playbookId: 'health-medical-counseling',
      departmentId: 'health-counseling',
      query: 'I have an immunization hold and need to upload my vaccine record and book a counseling appointment.',
    },
    // 6. campus-safety (2 playbooks)
    {
      playbookId: 'safety-incident-lostfound',
      departmentId: 'campus-safety',
      query: 'My bike was stolen outside the union and I need to file an incident report.',
    },
    {
      playbookId: 'safety-parking-citations',
      departmentId: 'campus-safety',
      query: 'I got a parking ticket citation even though I bought a student parking permit.',
    },
    // 7. library (1 playbook)
    {
      playbookId: 'library-loans-research',
      departmentId: 'library',
      query: 'I cannot access an IEEE research paper journal database from off campus and have an overdue book.',
    },
    // 8. career-services (1 playbook)
    {
      playbookId: 'career-internship-resume',
      departmentId: 'career-services',
      query: 'I want a resume review and mock interview before the upcoming career fair.',
    },
  ];

  it.each(playbookCases)(
    'routes "$playbookId" accurately to "$departmentId" with non-empty signals and explanation',
    ({ playbookId, departmentId, query }) => {
      const result = classifyProblem(query, 'auto', 'standard');
      const expectedDept = getDepartmentById(departmentId);

      expect(result.status).toBe('matched');
      expect(result.safetyAlert).toBeNull();
      expect(result.primaryMatch).not.toBeNull();
      expect(result.primaryMatch?.department.id).toBe(departmentId);
      expect(result.primaryMatch?.playbook.id).toBe(playbookId);
      expect(result.primaryMatch?.confidence).toBe('High');
      expect(
        (result.primaryMatch?.matchedPhrases.length ?? 0) +
          (result.primaryMatch?.matchedKeywords.length ?? 0)
      ).toBeGreaterThan(0);
      expect(result.primaryMatch?.explanation).toContain(expectedDept?.name ?? '');
      expect(result.fallbackDepartment.id).toBe('student-services-general');
    }
  );

  it('uses the 9th department (student-services-general) as fallback for unsupported queries', () => {
    const result = classifyProblem(
      'What is the best recipe for baking sourdough bread at high altitude?'
    );

    expect(result.status).toBe('unsupported');
    expect(result.primaryMatch).toBeNull();
    expect(result.alternatives).toHaveLength(0);
    expect(result.fallbackDepartment.id).toBe('student-services-general');
    expect(result.fallbackDepartment.isFallback).toBe(true);
    expect(result.suggestions.length).toBeGreaterThan(0);
  });
});

describe('classifyProblem() — natural phrasing, synonyms, stemming & disambiguation', () => {
  it('recognizes regional/colloquial synonyms without requiring exact canonical terms', () => {
    const registrarRes = classifyProblem(
      'My timetable has a clash and I need revaluation for a backlog from last semester.'
    );
    expect(registrarRes.status).toBe('matched');
    expect(registrarRes.primaryMatch?.department.id).toBe('registrar');

    const housingRes = classifyProblem(
      'My flatmate plays loud music in the hostel and the warden told us to talk about canteen food.'
    );
    expect(housingRes.status).toBe('matched');
    expect(housingRes.primaryMatch?.department.id).toBe('housing-dining');

    const itRes = classifyProblem(
      'The broadband hotspot keeps dropping and my lan port needs a passcode reset.'
    );
    expect(itRes.status).toBe('matched');
    expect(itRes.primaryMatch?.department.id).toBe('it-helpdesk');

    const libraryRes = classifyProblem(
      'Every academic paper hits a paywall and the xerox machine is out of toner.'
    );
    expect(libraryRes.status).toBe('matched');
    expect(libraryRes.primaryMatch?.department.id).toBe('library');

    const careerRes = classifyProblem(
      'I want to prepare for campus placements and get hired by a recruiting company.'
    );
    expect(careerRes.status).toBe('matched');
    expect(careerRes.primaryMatch?.department.id).toBe('career-services');
  });

  it('applies negative-keyword disambiguation so clear single-department issues stay matched', () => {
    const illLoan = classifyProblem('I need to request a book via interlibrary loan.');
    expect(illLoan.status).toBe('matched');
    expect(illLoan.primaryMatch?.department.id).toBe('library');

    const studentLoan = classifyProblem('My student loan disbursement is delayed.');
    expect(studentLoan.status).toBe('matched');
    expect(studentLoan.primaryMatch?.department.id).toBe('financial-aid');
    expect(studentLoan.alternatives.map((a) => a.department.id)).not.toContain('library');

    const dormLockout = classifyProblem('I am locked out of dorm room without my keycard.');
    expect(dormLockout.status).toBe('matched');
    expect(dormLockout.primaryMatch?.department.id).toBe('housing-dining');

    const accountLockout = classifyProblem('My account is locked out after forgot password.');
    expect(accountLockout.status).toBe('matched');
    expect(accountLockout.primaryMatch?.department.id).toBe('it-helpdesk');
    expect(accountLockout.alternatives.map((a) => a.department.id)).not.toContain('housing-dining');

    const lostBook = classifyProblem('I lost my library book and might have an overdue fine.');
    expect(lostBook.status).toBe('matched');
    expect(lostBook.primaryMatch?.department.id).toBe('library');

    const parkingFine = classifyProblem('I want to appeal a parking ticket fine from last week.');
    expect(parkingFine.status).toBe('matched');
    expect(parkingFine.primaryMatch?.department.id).toBe('campus-safety');
  });
});

describe('classifyProblem() — ambiguous queries', () => {
  it('classifies the built-in "Hold blocking enrollment" example as ambiguous across Registrar and Financial Aid', () => {
    const holdExample = EXAMPLE_PROMPTS.find((item) => item.id === 'ex-hold');
    expect(holdExample).toBeDefined();

    const result = classifyProblem(holdExample!.text, 'auto', 'standard');

    expect(result.status).toBe('ambiguous');
    expect(result.primaryMatch).not.toBeNull();
    expect(result.primaryMatch?.confidence).toBe('Medium');

    const matchedDeptIds = [
      result.primaryMatch!.department.id,
      ...result.alternatives.map((alt) => alt.department.id),
    ];
    expect(matchedDeptIds).toContain('registrar');
    expect(matchedDeptIds).toContain('financial-aid');
    expect(result.summaryReason).toMatch(/Registrar/i);
    expect(result.summaryReason).toMatch(/Financial Aid/i);
    expect(result.suggestions.length).toBeGreaterThan(0);
  });

  it('classifies genuine dual-department requests (dorm lockout + Canvas login) as ambiguous', () => {
    const result = classifyProblem(
      'I am locked out of dorm room and I cannot log in to Canvas portal either.'
    );

    expect(result.status).toBe('ambiguous');
    expect(result.primaryMatch).not.toBeNull();
    const deptIds = [
      result.primaryMatch!.department.id,
      ...result.alternatives.map((alt) => alt.department.id),
    ];
    expect(deptIds).toContain('it-helpdesk');
    expect(deptIds).toContain('housing-dining');
  });
});

describe('classifyProblem() — unsupported queries & category hints', () => {
  it('returns unsupported for the built-in out-of-scope example prompt', () => {
    const outOfScope = EXAMPLE_PROMPTS.find((item) => item.id === 'ex-scope');
    expect(outOfScope).toBeDefined();

    const result = classifyProblem(outOfScope!.text, 'auto', 'standard');
    expect(result.status).toBe('unsupported');
    expect(result.primaryMatch).toBeNull();
    expect(result.safetyAlert).toBeNull();
  });

  it('does not falsely match an unrelated query when a manual category hint is supplied', () => {
    const result = classifyProblem(
      'How do I replace the brake pads and change engine oil on a 2018 sedan at home?',
      'it',
      'standard'
    );

    expect(result.status).toBe('unsupported');
    expect(result.primaryMatch).toBeNull();
    // Surfaces at most one gentle alternative for the hinted category without promoting it to primaryMatch
    expect(result.alternatives.length).toBeLessThanOrEqual(1);
    if (result.alternatives.length === 1) {
      expect(result.alternatives[0].department.category).toBe('it');
    }
  });

  it('applies category hint boost and documents it in the explanation when text signals exist', () => {
    const withoutHint = classifyProblem('I have an overdue balance to review.', 'auto');
    const withHint = classifyProblem('I have an overdue balance to review.', 'financial');

    expect(withHint.primaryMatch?.department.id).toBe('financial-aid');
    expect(withHint.primaryMatch?.categoryHintApplied).toBe(true);
    expect(withHint.primaryMatch?.explanation).toContain('Financial Aid & Billing');
    expect(withHint.primaryMatch!.score).toBeGreaterThan(withoutHint.primaryMatch?.score ?? 0);
  });
});

describe('classifyProblem() — emergency handling', () => {
  it.each([
    ['safety gas leak', 'There is a gas leak and smoke in building hallway right now', 'gas leak'],
    ['safety building fire', 'There is a building on fire near the north courtyard', 'building on fire'],
    ['mental health crisis', 'I feel suicidal and want to hurt myself', 'suicidal'],
    ['medical emergency', 'Someone collapsed and is unconscious and cannot breathe', 'unconscious'],
  ])(
    'flags emergency-only query (%s) without fabricating an ordinary department recommendation',
    (_label, query, expectedTerm) => {
      const result = classifyProblem(query, 'auto', 'standard');

      expect(result.status).toBe('emergency');
      expect(result.urgency).toBe('urgent');
      expect(result.primaryMatch).toBeNull();
      expect(result.alternatives).toHaveLength(0);
      expect(result.safetyAlert?.triggered).toBe(true);
      expect(result.safetyAlert?.matchedTerms).toContain(expectedTerm);
      expect(result.summaryReason).toMatch(/normal department classification is unavailable/i);
      expect(result.summaryReason).toMatch(/cannot dispatch responders or handle emergencies/i);
      expect(result.suggestions.join(' ')).toMatch(/911/);
      expect(result.suggestions.join(' ')).toMatch(/112/);
      expect(result.suggestions.join(' ')).toMatch(/988/);
    }
  );

  it('attaches health-counseling when an emergency health query also carries genuine counseling playbook evidence', () => {
    const result = classifyProblem(
      'I feel suicidal and want a counseling appointment because of severe anxiety.'
    );

    expect(result.status).toBe('emergency');
    expect(result.urgency).toBe('urgent');
    expect(result.safetyAlert?.triggered).toBe(true);
    expect(result.primaryMatch).not.toBeNull();
    expect(result.primaryMatch?.department.id).toBe('health-counseling');
    expect(result.primaryMatch?.playbook.id).toBe('health-medical-counseling');
    expect(result.alternatives).toHaveLength(0);
  });

  it('attaches campus-safety when an emergency safety query also carries genuine incident playbook evidence', () => {
    const result = classifyProblem(
      'I was attacked near the library with a stolen laptop and need to file a report.'
    );

    expect(result.status).toBe('emergency');
    expect(result.safetyAlert?.triggered).toBe(true);
    expect(result.primaryMatch?.department.id).toBe('campus-safety');
    expect(result.primaryMatch?.playbook.id).toBe('safety-incident-lostfound');
  });
});

describe('classifyProblem() — determinism and metadata', () => {
  it('returns deterministic routing and scores while issuing distinct reference IDs', () => {
    const query = 'My campus wifi eduroam keeps disconnecting in the science building.';
    const first = classifyProblem(query, 'auto', 'time_sensitive');
    const second = classifyProblem(query, 'auto', 'time_sensitive');

    expect(first.status).toBe(second.status);
    expect(first.primaryMatch?.department.id).toBe(second.primaryMatch?.department.id);
    expect(first.primaryMatch?.playbook.id).toBe(second.primaryMatch?.playbook.id);
    expect(first.primaryMatch?.score).toBe(second.primaryMatch?.score);
    expect(first.urgency).toBe('time_sensitive');
    expect(first.id).toMatch(/^CA-/);
    expect(second.id).toMatch(/^CA-/);
    expect(first.id).not.toBe(second.id);
  });
});
