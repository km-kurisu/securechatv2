// Application constants
export const APP_NAME = 'SecureChat';
export const APP_VERSION = '2.0.0';

export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
export const ALLOWED_FILE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'application/pdf'];

export const MESSAGE_LIMIT = 50;
export const CHAT_LIMIT = 20;

export const ROUTES = {
  HOME: '/',
  AUTH: '/auth',
  CHAT: '/chat',
} as const;
