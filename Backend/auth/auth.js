export function getContext(req) {
  const token = req.headers.authorization || null;
  const clientType = req.headers["x-client-type"] || "web";

  // DEMO auth (replace with JWT later)
  const user = token
    ? { id: 1, role: clientType === "admin" ? "ADMIN" : "USER" }
    : null;

  return { user, clientType };
}
