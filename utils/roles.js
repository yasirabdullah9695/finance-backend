export const Roles = {
  VIEWER: 'viewer',
  ANALYST: 'analyst',
  ADMIN: 'admin'
};

export const canViewRecords = (role) => [Roles.VIEWER, Roles.ANALYST, Roles.ADMIN].includes(role);
export const canAccessSummary = (role) => [Roles.ANALYST, Roles.ADMIN].includes(role);
export const canManageRecords = (role) => role === Roles.ADMIN;
export const canManageUsers = (role) => role === Roles.ADMIN;
