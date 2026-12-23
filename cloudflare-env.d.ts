declare namespace Cloudflare {
  interface Env {
    DB?: D1Database;
    NAYA_OWNER?: string;
    BUCKET?: R2Bucket;
  }
}
