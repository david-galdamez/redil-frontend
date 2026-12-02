import { Roles } from "./constants";

export const publicRoutes = [/^\/login$/, /^\/redil\/student\/[^/]+$/, /^\/assist\/[^/]+$/];

export const roleRoutes = [
  {
    pattern: /^\/redil\/register$/,
    roles: [Roles.ADMIN],
  },
  {
    pattern: /^\/redil\/[^/]+$/,
    roles: [Roles.ADMIN, Roles.MAESTRO],
  },
  {
    pattern: /^\/redil$/,
    roles: [Roles.ADMIN, Roles.MAESTRO],
  },
  {
    pattern: /^\/teacher(\/.*)?$/,
    roles: [Roles.ADMIN],
  },
  {
    pattern: /^\/class(\/.*)?$/,
    roles: [Roles.ADMIN, Roles.MAESTRO],
  },
  {
    pattern: /^\/profile(\/.*)?$/,
    roles: [Roles.ADMIN, Roles.MAESTRO],
  },
  {
    pattern: /^\/my-redil(\/.*)?$/,
    roles: [Roles.ADMIN, Roles.MAESTRO],
  },
];
