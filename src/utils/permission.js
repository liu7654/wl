export const hasRequiredRole = (routeRoles = [], userRoles = []) => {
  if (!routeRoles.length) return true;
  return routeRoles.some((role) => userRoles.includes(role));
};

export const hasRequiredPermission = (required = [], userPermissions = []) => {
  const needs = Array.isArray(required) ? required : [required];
  if (!needs.length) return true;
  return needs.some((permission) => userPermissions.includes(permission));
};
