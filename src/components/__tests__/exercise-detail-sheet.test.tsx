import { fireEvent, render, screen } from '@testing-library/react-native';

import { ExerciseDetailSheet } from '../exercise-detail-sheet';

describe('ExerciseDetailSheet', () => {
  it('shows name, focus, trial load and home alternative', async () => {
    await render(<ExerciseDetailSheet exerciseId="lat_pulldown" onClose={() => {}} />);
    expect(screen.getByTestId('exercise-detail-lat_pulldown')).toBeTruthy();
    expect(screen.getByText('Lat pulldowns')).toBeTruthy();
    expect(screen.getByText('Lats and upper back')).toBeTruthy();
    expect(screen.getByText('10–20 kg')).toBeTruthy();
    expect(screen.getByText('At home')).toBeTruthy();
    expect(screen.getByText('Resistance band pulldown')).toBeTruthy();
  });

  it('leaves out the home row when there is no home alternative', async () => {
    await render(<ExerciseDetailSheet exerciseId="db_shoulder_press" onClose={() => {}} />);
    expect(screen.getByText('Dumbbell shoulder press')).toBeTruthy();
    expect(screen.getByText('3–5 kg each')).toBeTruthy();
    expect(screen.queryByText('At home')).toBeNull();
  });

  it('leaves out the trial load row when there is none', async () => {
    await render(<ExerciseDetailSheet exerciseId="face_pull" onClose={() => {}} />);
    expect(screen.queryByText('Trial load')).toBeNull();
    expect(screen.getByText('Resistance band face pulls')).toBeTruthy();
  });

  it('shows nothing when closed', async () => {
    await render(<ExerciseDetailSheet exerciseId={null} onClose={() => {}} />);
    expect(screen.queryByText('Focus')).toBeNull();
  });

  it('closes from the button and the backdrop', async () => {
    const onClose = jest.fn();
    await render(<ExerciseDetailSheet exerciseId="hip_thrust" onClose={onClose} />);
    await fireEvent.press(screen.getByText('Got it'));
    await fireEvent.press(screen.getByTestId('exercise-detail-backdrop'));
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});
