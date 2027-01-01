import { render, screen } from '@testing-library/react-native';

import { LoadAdviceBadge } from '../load-advice-badge';

const range = { min: 10, max: 12, unit: 'reps' as const };

describe('LoadAdviceBadge', () => {
  it('shows ↑ Increase with its explanation', async () => {
    await render(<LoadAdviceBadge advice="increase" range={range} weighted />);
    expect(screen.getByTestId('load-advice-increase')).toBeTruthy();
    expect(screen.getByText('↑ Increase')).toBeTruthy();
    expect(screen.getByText('Every set hit 12 reps. Go a step heavier next time.')).toBeTruthy();
  });

  it('shows = Hold with its explanation', async () => {
    await render(<LoadAdviceBadge advice="hold" range={range} weighted />);
    expect(screen.getByTestId('load-advice-hold')).toBeTruthy();
    expect(screen.getByText('= Hold')).toBeTruthy();
    expect(screen.getByText('Same weight next time. Chase 12 reps on every set.')).toBeTruthy();
  });

  it('shows ↓ Reduce with its explanation', async () => {
    await render(<LoadAdviceBadge advice="reduce" range={range} weighted />);
    expect(screen.getByTestId('load-advice-reduce')).toBeTruthy();
    expect(screen.getByText('↓ Reduce')).toBeTruthy();
    expect(
      screen.getByText('Every set fell short of 10 reps. Go a little lighter next time.'),
    ).toBeTruthy();
  });
});
