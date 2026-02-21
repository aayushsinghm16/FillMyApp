import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { resetChromeStore } from '../setup/chrome-mock';
import { ProfileForm } from '@options/components/ProfileForm';
import { createEmptyProfile, type UserProfile } from '@shared/types/profile';

describe('ProfileForm', () => {
  let onSave: ReturnType<typeof vi.fn<(profile: UserProfile) => void>>;

  beforeEach(() => {
    resetChromeStore();
    onSave = vi.fn();
  });

  it('renders all personal info fields', () => {
    render(<ProfileForm profile={createEmptyProfile()} onSave={onSave} />);

    expect(screen.getByLabelText(/first name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/last name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/phone/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/city/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/state/i)).toBeInTheDocument();
  });

  it('renders the summary textarea', () => {
    render(<ProfileForm profile={createEmptyProfile()} onSave={onSave} />);
    expect(screen.getByLabelText(/summary/i)).toBeInTheDocument();
  });

  it('populates fields from existing profile', () => {
    const profile: UserProfile = {
      ...createEmptyProfile(),
      personal: {
        ...createEmptyProfile().personal,
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
      },
    };

    render(<ProfileForm profile={profile} onSave={onSave} />);

    expect(screen.getByLabelText(/first name/i)).toHaveValue('John');
    expect(screen.getByLabelText(/last name/i)).toHaveValue('Doe');
    expect(screen.getByLabelText(/email/i)).toHaveValue('john@example.com');
  });

  it('calls onSave with updated profile when form is submitted', async () => {
    const user = userEvent.setup();
    render(<ProfileForm profile={createEmptyProfile()} onSave={onSave} />);

    await user.type(screen.getByLabelText(/first name/i), 'Jane');
    await user.type(screen.getByLabelText(/last name/i), 'Smith');
    await user.click(screen.getByRole('button', { name: /save/i }));

    expect(onSave).toHaveBeenCalledTimes(1);
    const savedProfile = onSave.mock.calls[0][0] as UserProfile;
    expect(savedProfile.personal.firstName).toBe('Jane');
    expect(savedProfile.personal.lastName).toBe('Smith');
  });

  it('renders add education button', () => {
    render(<ProfileForm profile={createEmptyProfile()} onSave={onSave} />);
    expect(screen.getByRole('button', { name: /add education/i })).toBeInTheDocument();
  });

  it('renders add experience button', () => {
    render(<ProfileForm profile={createEmptyProfile()} onSave={onSave} />);
    expect(screen.getByRole('button', { name: /add experience/i })).toBeInTheDocument();
  });

  it('renders add skill button', () => {
    render(<ProfileForm profile={createEmptyProfile()} onSave={onSave} />);
    expect(screen.getByRole('button', { name: /add skill/i })).toBeInTheDocument();
  });
});
