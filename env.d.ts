declare namespace NodeJS {
  interface ProcessEnv {
    SENDGRID_API_KEY?: string;
    SENDGRID_FROM_EMAIL?: string;
    ADMIN_EMAIL?: string;
  }
}
