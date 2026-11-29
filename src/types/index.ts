export type HealthResponse = {
  status: "ok" | "error";
  app: string;
  database: "connected" | "connecting" | "disconnected";
  databaseName?: string;
  message?: string;
};