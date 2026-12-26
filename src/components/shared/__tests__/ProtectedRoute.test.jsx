import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import ProtectedRoute from '../ProtectedRoute';
import { useAuth } from '../../../hooks/useAuth';

vi.mock('../../../hooks/useAuth', () => ({ useAuth: vi.fn() }));
vi.mock('../LoadingSpinner', () => ({ default: () => <div data-testid="spinner" /> }));

const renderGuarded = (initialPath, allowedRoles) =>
  render(
    <MemoryRouter initialEntries={[initialPath]}>
      <Routes>
        <Route path="/login" element={<div>login-page</div>} />
        <Route path="/" element={<div>home-page</div>} />
        <Route
          path="/secret"
          element={
            <ProtectedRoute allowedRoles={allowedRoles}>
              <div>secret-content</div>
            </ProtectedRoute>
          }
        />
      </Routes>
    </MemoryRouter>
  );

beforeEach(() => vi.clearAllMocks());

describe('ProtectedRoute', () => {
  it('renders the loading spinner while auth state is loading', () => {
    useAuth.mockReturnValue({ isLoading: true, isAuthenticated: false, user: null });
    renderGuarded('/secret');
    expect(screen.getByTestId('spinner')).toBeInTheDocument();
    expect(screen.queryByText('secret-content')).not.toBeInTheDocument();
  });

  it('redirects unauthenticated users to /login', () => {
    useAuth.mockReturnValue({ isLoading: false, isAuthenticated: false, user: null });
    renderGuarded('/secret');
    expect(screen.getByText('login-page')).toBeInTheDocument();
  });

  it('redirects users whose role is not allowed', () => {
    useAuth.mockReturnValue({ isLoading: false, isAuthenticated: true, user: { rolle: 'NurLesen' } });
    renderGuarded('/secret', ['Admin']);
    expect(screen.getByText('home-page')).toBeInTheDocument();
    expect(screen.queryByText('secret-content')).not.toBeInTheDocument();
  });

  it('renders children for an authenticated user with an allowed role', () => {
    useAuth.mockReturnValue({ isLoading: false, isAuthenticated: true, user: { rolle: 'Admin' } });
    renderGuarded('/secret', ['Admin', 'Manager']);
    expect(screen.getByText('secret-content')).toBeInTheDocument();
  });
});
