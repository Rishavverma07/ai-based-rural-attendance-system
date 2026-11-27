const CONNECTION_CODES = new Set([
  "EDNS", "ENOTFOUND", "EAI_AGAIN", "ECONNECTION", "ECONNREFUSED",
  "ECONNRESET", "ETIMEDOUT", "EHOSTUNREACH", "ESOCKET", "ETLS",
]);

function safeCode(value) {
  return typeof value === "string" && /^[A-Z0-9_]{1,32}$/.test(value) ? value : "MAIL_SEND_FAILED";
}

function safeCommand(value) {
  if (typeof value !== "string") return null;
  const command = value.trim().toUpperCase().split(/\s+/, 1)[0];
  return new Set(["CONN", "EHLO", "STARTTLS", "AUTH", "MAIL", "RCPT", "DATA", "QUIT"]).has(command)
    ? command
    : null;
}

export function describeMailFailure(error) {
  const code = safeCode(error?.code);
  const responseCode = Number.isInteger(error?.responseCode) && error.responseCode >= 400 && error.responseCode <= 599
    ? error.responseCode
    : null;
  const diagnostic = { code, responseCode, command: safeCommand(error?.command) };

  if (code === "MAIL_CONFIG") {
    return { diagnostic, userMessage: "Email delivery is not configured. Ask the administrator to check the mail settings.", status: 503 };
  }
  if (code === "EAUTH" || responseCode === 535) {
    return { diagnostic, userMessage: "The mail provider rejected SMTP authentication. Check the sender address and Gmail App Password.", status: 502 };
  }
  if (CONNECTION_CODES.has(code)) {
    return { diagnostic, userMessage: "The deployment could not connect to Gmail SMTP. Check the SMTP host, port, TLS settings, and outbound mail access.", status: 502 };
  }
  if (code === "EENVELOPE" || (responseCode !== null && responseCode >= 550)) {
    return { diagnostic, userMessage: "The mail provider rejected the sender or recipient address. Check EMAIL_FROM and the sender account settings.", status: 502 };
  }
  return { diagnostic, userMessage: "Email delivery failed. Check the deployment mail logs for the SMTP error code.", status: 502 };
}
