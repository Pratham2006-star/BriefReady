import { randomBytes, randomUUID, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { query, withTransaction } from "../config/database";
import { AppError } from "../utils/app-error";

const scryptAsync = promisify(scrypt);
const KEY_LENGTH = 64;
const SESSION_DAYS = 30;

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: "user" | "admin";
  tokens: number;
}

interface UserRow {
  id: string;
  name: string;
  email: string;
  role: "user" | "admin";
  password_hash: string;
  tokens: number;
}

function toPublicUser(row: UserRow): PublicUser {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    tokens: row.tokens,
  };
}

async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const derived = (await scryptAsync(password, salt, KEY_LENGTH)) as Buffer;
  return `${salt.toString("hex")}:${derived.toString("hex")}`;
}

async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  const [saltHex, keyHex] = storedHash.split(":");
  if (!saltHex || !keyHex) return false;
  const expected = Buffer.from(keyHex, "hex");
  const actual = (await scryptAsync(password, Buffer.from(saltHex, "hex"), expected.length)) as Buffer;
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

function newSessionId(): string {
  return randomBytes(32).toString("hex");
}

async function createSession(userId: string): Promise<string> {
  const sessionId = newSessionId();
  await query(
    `INSERT INTO sessions (id, user_id, expires_at)
     VALUES ($1, $2, now() + ($3 * interval '1 day'))`,
    [sessionId, userId, SESSION_DAYS]
  );
  return sessionId;
}

export async function registerAccount(input: {
  name: string;
  email: string;
  password: string;
}): Promise<{ user: PublicUser; sessionId: string }> {
  const id = randomUUID();
  const passwordHash = await hashPassword(input.password);
  const sessionId = newSessionId();

  try {
    const user = await withTransaction(async (client) => {
      const inserted = await client.query<UserRow>(
        `INSERT INTO users (id, name, email, password_hash)
         VALUES ($1, $2, $3, $4)
         RETURNING id, name, email, role, password_hash, 50 AS tokens`,
        [id, input.name, input.email, passwordHash]
      );
      await client.query("INSERT INTO wallets (user_id, balance) VALUES ($1, 50)", [id]);
      await client.query(
        `INSERT INTO sessions (id, user_id, expires_at)
         VALUES ($1, $2, now() + ($3 * interval '1 day'))`,
        [sessionId, id, SESSION_DAYS]
      );
      return toPublicUser(inserted.rows[0]);
    });
    return { user, sessionId };
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "23505") {
      throw new AppError("An account with this email already exists.", 409, "EMAIL_IN_USE");
    }
    throw error;
  }
}

export async function loginAccount(email: string, password: string) {
  const result = await query<UserRow>(
    `SELECT u.id, u.name, u.email, u.role, u.password_hash,
            COALESCE(w.balance, 0)::int AS tokens
     FROM users u LEFT JOIN wallets w ON w.user_id = u.id
     WHERE u.email = $1`,
    [email]
  );
  const row = result.rows[0];
  if (!row || !(await verifyPassword(password, row.password_hash))) {
    throw AppError.unauthorized("Email or password is incorrect.");
  }
  const sessionId = await createSession(row.id);
  return { user: toPublicUser(row), sessionId };
}

export async function getSessionUser(sessionId: string): Promise<PublicUser | null> {
  const result = await query<UserRow>(
    `SELECT u.id, u.name, u.email, u.role, '' AS password_hash,
            COALESCE(w.balance, 0)::int AS tokens
     FROM sessions s
     JOIN users u ON u.id = s.user_id
     LEFT JOIN wallets w ON w.user_id = u.id
     WHERE s.id = $1 AND s.expires_at > now()`,
    [sessionId]
  );
  return result.rows[0] ? toPublicUser(result.rows[0]) : null;
}

export async function deleteSession(sessionId: string): Promise<void> {
  await query("DELETE FROM sessions WHERE id = $1", [sessionId]);
}
