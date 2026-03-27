export type ImapConfig = {
  imap: {
    user: string;
    password: string;
    host: string;
    port: number;
    tls: boolean;
    tlsOptions?: {
      rejectUnauthorized: boolean;
    };
    authTimeout?: number;
  };
};

export function getImapConfig(): ImapConfig {
  const {
    IMAP_HOST,
    IMAP_PORT,
    IMAP_USER,
    IMAP_PASS,
    IMAP_ALLOW_SELF_SIGNED,
  } = process.env;

  if (!IMAP_HOST || !IMAP_PORT || !IMAP_USER || !IMAP_PASS) {
    throw new Error(
      "IMAP_HOST, IMAP_PORT, IMAP_USER, and IMAP_PASS must be set",
    );
  }

  const allowSelfSigned = IMAP_ALLOW_SELF_SIGNED === "true";

  return {
    imap: {
      user: IMAP_USER,
      password: IMAP_PASS,
      host: IMAP_HOST,
      port: Number(IMAP_PORT),
      tls: true,
      tlsOptions: allowSelfSigned
        ? { rejectUnauthorized: false }
        : undefined,
      authTimeout: 3000,
    },
  };
}

