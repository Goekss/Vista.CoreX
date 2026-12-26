import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook } from '@testing-library/react';
import {
  hasRole,
  isAdminRole,
  canManageUsersRole,
  canEditRole,
  canDeleteRole,
  canCreateRole,
  usePermission,
} from '../usePermission';
import { useAuth } from '../useAuth';

vi.mock('../useAuth', () => ({ useAuth: vi.fn() }));

describe('role helper functions', () => {
  it('hasRole checks membership in the allowed roles', () => {
    expect(hasRole('Admin', ['Admin', 'Manager'])).toBe(true);
    expect(hasRole('Standard', ['Admin', 'Manager'])).toBe(false);
  });

  it('isAdminRole is true only for SuperAdmin and Admin', () => {
    expect(isAdminRole('SuperAdmin')).toBe(true);
    expect(isAdminRole('Admin')).toBe(true);
    expect(isAdminRole('Manager')).toBe(false);
  });

  it('canManageUsersRole covers SuperAdmin, Admin and Manager', () => {
    expect(canManageUsersRole('SuperAdmin')).toBe(true);
    expect(canManageUsersRole('Admin')).toBe(true);
    expect(canManageUsersRole('Manager')).toBe(true);
    expect(canManageUsersRole('Standard')).toBe(false);
  });

  it('edit/delete/create are denied only for the NurLesen role', () => {
    expect(canEditRole('NurLesen')).toBe(false);
    expect(canDeleteRole('NurLesen')).toBe(false);
    expect(canCreateRole('NurLesen')).toBe(false);
    expect(canEditRole('Standard')).toBe(true);
    expect(canDeleteRole('Standard')).toBe(true);
    expect(canCreateRole('Standard')).toBe(true);
  });
});

describe('usePermission hook', () => {
  beforeEach(() => vi.clearAllMocks());

  it('derives full permissions for a SuperAdmin user', () => {
    useAuth.mockReturnValue({ user: { rolle: 'SuperAdmin' } });
    const { result } = renderHook(() => usePermission());
    expect(result.current.isAdmin).toBe(true);
    expect(result.current.isSuperAdmin).toBe(true);
    expect(result.current.canManageUsers).toBe(true);
    expect(result.current.canEdit).toBe(true);
    expect(result.current.hasRole(['SuperAdmin'])).toBe(true);
  });

  it('gives a NurLesen user read-only permissions', () => {
    useAuth.mockReturnValue({ user: { rolle: 'NurLesen' } });
    const { result } = renderHook(() => usePermission());
    expect(result.current.isAdmin).toBe(false);
    expect(result.current.canEdit).toBe(false);
    expect(result.current.canDelete).toBe(false);
    expect(result.current.canCreate).toBe(false);
    expect(result.current.canManageUsers).toBe(false);
  });
});
