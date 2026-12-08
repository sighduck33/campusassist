import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { App } from '../../App';

afterEach(() => {
  cleanup();
});

describe('Problem submission & classification workflows', () => {
  it('shows an accessible inline validation error on empty submission without generating a result', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /find department/i }));

    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent(/please describe your campus issue/i);
    expect(screen.getByLabelText(/problem description/i)).toHaveAttribute(
      'aria-invalid',
      'true'
    );
    expect(
      screen.queryByRole('region', { name: /classification result/i })
    ).not.toBeInTheDocument();
  });

  it('classifies a clear problem, updates interactive checklist progress, and expands the email draft', async () => {
    const user = userEvent.setup();
    render(<App />);

    const textarea = screen.getByLabelText(/problem description/i);
    await user.type(
      textarea,
      'I got a new phone and am locked out of my authenticator app so I cannot log in to Canvas.'
    );
    await user.click(screen.getByRole('button', { name: /find department/i }));

    const resultSection = await screen.findByRole('region', {
      name: /classification result/i,
    });
    expect(
      within(resultSection).getByRole('heading', { name: 'IT Service Desk' })
    ).toBeInTheDocument();
    expect(within(resultSection).getByText(/high confidence match/i)).toBeInTheDocument();
    expect(
      within(resultSection).getByText(/illustrative sample — verify with your campus/i)
    ).toBeInTheDocument();
    expect(within(resultSection).getByText('0/4 completed')).toBeInTheDocument();

    // Check the first next-step item and verify live progress counter updates
    const stepCheckbox = within(resultSection).getByRole('checkbox', {
      name: /1\. try the self-service password reset first/i,
    });
    await user.click(stepCheckbox);
    expect(stepCheckbox).toBeChecked();
    expect(within(resultSection).getByText('1/4 completed')).toBeInTheDocument();

    // Expand pre-filled inquiry email draft
    const draftToggle = within(resultSection).getByRole('button', {
      name: /draft inquiry email template/i,
    });
    expect(draftToggle).toHaveAttribute('aria-expanded', 'false');
    await user.click(draftToggle);
    expect(draftToggle).toHaveAttribute('aria-expanded', 'true');
    expect(
      within(resultSection).getByText(/hello it service desk team/i)
    ).toBeInTheDocument();
  });

  it('displays ambiguous multi-department comparison tabs and switches active department guidance', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(
      screen.getByRole('button', { name: /hold blocking enrollment/i })
    );

    const resultSection = await screen.findByRole('region', {
      name: /classification result/i,
    });
    expect(
      within(resultSection).getByRole('heading', {
        name: /multiple departments may apply/i,
      })
    ).toBeInTheDocument();

    const tablist = within(resultSection).getByRole('tablist', {
      name: /compare matched departments/i,
    });
    const registrarTab = within(tablist).getByRole('tab', { name: /registrar/i });
    const finAidTab = within(tablist).getByRole('tab', { name: /financial aid/i });

    expect(registrarTab).toHaveAttribute('aria-selected', 'true');
    expect(finAidTab).toHaveAttribute('aria-selected', 'false');
    expect(
      within(resultSection).getByRole('heading', { name: 'Office of the Registrar' })
    ).toBeInTheDocument();

    // Switch to the Financial Aid tab and confirm visible department details update
    await user.click(finAidTab);
    expect(finAidTab).toHaveAttribute('aria-selected', 'true');
    expect(registrarTab).toHaveAttribute('aria-selected', 'false');
    expect(
      within(resultSection).getByRole('heading', {
        name: 'Financial Aid & Student Accounts',
      })
    ).toBeInTheDocument();
  });

  it('displays the emergency crisis alert without fabricating an ordinary department recommendation on emergency-only queries', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(
      screen.getByLabelText(/problem description/i),
      'There is a gas leak and smoke in building hallway right now'
    );
    await user.click(screen.getByRole('button', { name: /find department/i }));

    const resultSection = await screen.findByRole('region', {
      name: /classification result/i,
    });

    const emergencyAlert = within(resultSection).getByRole('alert');
    expect(emergencyAlert).toHaveTextContent(/immediate safety or crisis guidance/i);
    expect(emergencyAlert).toHaveTextContent('911');
    expect(emergencyAlert).toHaveTextContent('988');
    expect(emergencyAlert).toHaveTextContent('112');

    expect(
      within(resultSection).getByRole('heading', {
        name: /no ordinary department recommendation generated/i,
      })
    ).toBeInTheDocument();
    expect(
      within(resultSection).getByText(/department classification unavailable/i)
    ).toBeInTheDocument();

    // Must not render an ordinary department profile or email draft template
    expect(
      within(resultSection).queryByRole('button', { name: /full office profile/i })
    ).not.toBeInTheDocument();
    expect(
      within(resultSection).queryByRole('button', {
        name: /draft inquiry email template/i,
      })
    ).not.toBeInTheDocument();
  });

  it('displays the emergency alert alongside a matching office when genuine playbook evidence exists', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(
      screen.getByLabelText(/problem description/i),
      'I feel suicidal and want a counseling appointment because of severe anxiety.'
    );
    await user.click(screen.getByRole('button', { name: /find department/i }));

    const resultSection = await screen.findByRole('region', {
      name: /classification result/i,
    });

    expect(within(resultSection).getByRole('alert')).toHaveTextContent(
      /immediate safety or crisis guidance/i
    );
    expect(
      within(resultSection).getByRole('heading', {
        name: 'Student Health & Counseling Center',
      })
    ).toBeInTheDocument();
  });

  it('displays the unsupported query state with refinement tips and fallback desk option', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /unrelated query/i }));

    const resultSection = await screen.findByRole('region', {
      name: /classification result/i,
    });

    expect(
      within(resultSection).getByRole('heading', {
        name: /couldn't confidently match this inquiry/i,
      })
    ).toBeInTheDocument();
    expect(
      within(resultSection).getByText('General Student Services Desk')
    ).toBeInTheDocument();
    expect(
      within(resultSection).getByRole('button', { name: /browse knowledge base/i })
    ).toBeInTheDocument();
    expect(
      within(resultSection).queryByRole('button', {
        name: /draft inquiry email template/i,
      })
    ).not.toBeInTheDocument();
  });
});
