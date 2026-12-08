import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { App } from '../../App';

afterEach(() => {
  cleanup();
});

describe('Knowledge Base search & filtering workflows', () => {
  it('filters entries by search query, handles empty results with reset, and expands procedure steps', async () => {
    const user = userEvent.setup();
    render(<App />);

    const nav = screen.getByRole('navigation', { name: /primary navigation/i });
    await user.click(within(nav).getByRole('button', { name: /knowledge base/i }));

    expect(
      screen.getByRole('heading', { name: /campus knowledge base/i })
    ).toBeInTheDocument();
    expect(screen.getByText('16 of 16 entries')).toBeInTheDocument();

    const searchInput = screen.getByRole('searchbox', {
      name: /search knowledge base/i,
    });
    await user.type(searchInput, 'eduroam');

    expect(screen.getByText('1 of 16 entries')).toBeInTheDocument();
    const wifiQuestion = screen.getByRole('button', {
      name: /campus wi-fi \(eduroam\) keeps rejecting my password/i,
    });
    expect(wifiQuestion).toBeInTheDocument();

    // Expand the matching FAQ and verify its answer renders
    await user.click(wifiQuestion);
    expect(wifiQuestion).toHaveAttribute('aria-expanded', 'true');
    expect(
      screen.getByText(/forget the eduroam network completely/i)
    ).toBeInTheDocument();

    // Non-matching search shows empty state and Reset restores all 16 entries
    await user.clear(searchInput);
    await user.type(searchInput, 'zzzz-nonexistent-topic');
    expect(screen.getByText('0 of 16 entries')).toBeInTheDocument();
    expect(
      screen.getByText(/no matching knowledge base entries/i)
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /show all entries/i }));
    expect(screen.getByText('16 of 16 entries')).toBeInTheDocument();
  });

  it('runs a Knowledge Base sample prompt directly inside the Problem Finder', async () => {
    const user = userEvent.setup();
    render(<App />);

    const nav = screen.getByRole('navigation', { name: /primary navigation/i });
    await user.click(within(nav).getByRole('button', { name: /knowledge base/i }));

    // The first FAQ (late add/drop procedure) is expanded by default
    await user.click(
      screen.getByRole('button', { name: /run in problem finder/i })
    );

    const resultSection = await screen.findByRole('region', {
      name: /classification result/i,
    });
    expect(
      within(resultSection).getByRole('heading', { name: 'Office of the Registrar' })
    ).toBeInTheDocument();
  });
});

describe('Saved Guidance history workflows', () => {
  it('shows the empty state when no inquiries have been saved yet', async () => {
    const user = userEvent.setup();
    render(<App />);

    const nav = screen.getByRole('navigation', { name: /primary navigation/i });
    await user.click(within(nav).getByRole('button', { name: /saved guidance/i }));

    expect(screen.getByText(/no saved guidance yet/i)).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /submit your first issue/i })
    ).toBeInTheDocument();
  });

  it('persists inquiries and checklist progress, labels emergency-only items accurately, reopens, deletes, and confirms clear all', async () => {
    const user = userEvent.setup();
    render(<App />);

    // 1. Submit a clear IT issue and check off one step
    await user.click(screen.getByRole('button', { name: /lost 2fa phone/i }));
    const firstResult = await screen.findByRole('region', {
      name: /classification result/i,
    });
    await user.click(
      within(firstResult).getByRole('checkbox', {
        name: /1\. try the self-service password reset first/i,
      })
    );
    expect(within(firstResult).getByText('1/4 completed')).toBeInTheDocument();

    // 2. Submit an emergency-only issue
    await user.click(screen.getByRole('button', { name: /new inquiry/i }));
    await user.type(
      screen.getByLabelText(/problem description/i),
      'There is a building on fire near the north courtyard'
    );
    await user.click(screen.getByRole('button', { name: /find department/i }));
    await screen.findByRole('heading', {
      name: /no ordinary department recommendation generated/i,
    });

    // 3. Navigate to Saved Guidance and confirm both entries render accurately
    const nav = screen.getByRole('navigation', { name: /primary navigation/i });
    await user.click(within(nav).getByRole('button', { name: /saved guidance/i }));

    expect(screen.getByText('No department assigned')).toBeInTheDocument();
    expect(screen.getByText('IT Service Desk')).toBeInTheDocument();
    expect(screen.getByText('1/4 steps')).toBeInTheDocument();

    // 4. Reopen the IT inquiry and verify checked step progress is preserved
    const openButtons = screen.getAllByRole('button', { name: /^open$/i });
    await user.click(openButtons[1]);

    const reopened = await screen.findByRole('region', {
      name: /classification result/i,
    });
    expect(
      within(reopened).getByRole('heading', { name: 'IT Service Desk' })
    ).toBeInTheDocument();
    expect(within(reopened).getByText('1/4 completed')).toBeInTheDocument();
    expect(
      within(reopened).getByRole('checkbox', {
        name: /1\. try the self-service password reset first/i,
      })
    ).toBeChecked();

    // 5. Return to Saved Guidance, delete one item, then test Cancel & Confirm clear
    await user.click(within(nav).getByRole('button', { name: /saved guidance/i }));
    const deleteButtons = screen.getAllByRole('button', {
      name: /delete saved inquiry/i,
    });
    expect(deleteButtons).toHaveLength(2);
    await user.click(deleteButtons[0]);

    expect(screen.queryByText('No department assigned')).not.toBeInTheDocument();
    expect(screen.getByText('IT Service Desk')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /clear history/i }));
    await user.click(screen.getByRole('button', { name: /cancel/i }));
    expect(screen.getByText('IT Service Desk')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /clear history/i }));
    await user.click(screen.getByRole('button', { name: /confirm clear/i }));
    expect(screen.getByText(/no saved guidance yet/i)).toBeInTheDocument();
  });
});
