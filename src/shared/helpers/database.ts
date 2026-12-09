export const DEFAULT_DB_PORT = '27017';

export function getMongoUri(user: string, password: string, host: string, port: string, dbName: string): string {
  return `mongodb://${encodeURIComponent(user)}:${encodeURIComponent(password)}@${host}:${port}/${encodeURIComponent(dbName)}?authSource=admin`;
}
