/**
 * Central API export file
 * - Re-exports each modular API client
 * - Provides default Axios instance with interceptors
 */

// Modular APIs
export * from './api/auth.api';

// Default Axios Instance
export { default } from './api/index';

