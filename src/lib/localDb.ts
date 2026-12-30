import fs from "fs";
import path from "path";

const DATA_FILE = path.join(process.cwd(), "data.json");
const KV_URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const KV_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const KV_KEY = process.env.ADIPOZHI_DB_KEY || "adipozhi:db:v1";

/** Error thrown when attempting to write to data.json on a read-only deployment filesystem. */
export class ReadOnlyStorageError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ReadOnlyStorageError";
  }
}

export interface LocalRestaurant {
  _id: string;
  name: string;
  slug: string;
  logo?: string;
  description?: string;
  phone?: string;
  address?: string;
  parkingInfo?: string;
  openingHours?: string;
  googleRating?: number;
  googleReviewsCount?: number;
  currency: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface LocalAdminUser {
  _id: string;
  name: string;
  email: string;
  passwordHash: string;
  restaurantId: string;
  role: "ADMIN";
  createdAt: string;
  updatedAt: string;
}

export interface LocalCategory {
  _id: string;
  restaurantId: string;
  name: string;
  description?: string;
  image?: string;
  displayOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface LocalMenuItem {
  _id: string;
  restaurantId: string;
  categoryId: string;
  name: string;
  description?: string;
  price: number | string;
  image?: string;
  foodType: "VEG" | "NON_VEG" | "EGG";
  isSpicy: boolean;
  isFeatured: boolean;
  isAvailable: boolean;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface LocalData {
  restaurants: LocalRestaurant[];
  adminusers: LocalAdminUser[];
  categories: LocalCategory[];
  menuitems: LocalMenuItem[];
}

function readLocalFile(): LocalData {
  if (!fs.existsSync(DATA_FILE)) {
    return { restaurants: [], adminusers: [], categories: [], menuitems: [] };
  }
  const raw = fs.readFileSync(DATA_FILE, "utf-8");
  return JSON.parse(raw);
}

async function kvCommand<T = unknown>(command: unknown[]): Promise<T | null> {
  if (!KV_URL || !KV_TOKEN) return null;
  const res = await fetch(KV_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${KV_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(command),
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`KV request failed (${res.status})`);
  }
  const json = (await res.json()) as { result?: T; error?: string };
  if (json.error) {
    throw new Error(json.error);
  }
  return json.result ?? null;
}

/** Reads menu data from Vercel KV / Upstash Redis if configured, otherwise from local data.json. */
export async function readData(): Promise<LocalData> {
  if (KV_URL && KV_TOKEN) {
    const raw = await kvCommand<string>(["GET", KV_KEY]);
    if (raw) {
      return typeof raw === "string" ? (JSON.parse(raw) as LocalData) : (raw as unknown as LocalData);
    }
    const seed = readLocalFile();
    await kvCommand(["SET", KV_KEY, JSON.stringify(seed)]);
    return seed;
  }
  return readLocalFile();
}

/** Persists menu data to Vercel KV / Upstash Redis if configured, or local data.json. */
export async function writeData(data: LocalData): Promise<void> {
  if (KV_URL && KV_TOKEN) {
    await kvCommand(["SET", KV_KEY, JSON.stringify(data)]);
    return;
  }
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch (err) {
    const code = (err as NodeJS.ErrnoException | undefined)?.code;
    if (code === "EROFS" || code === "EACCES" || code === "EPERM") {
      throw new ReadOnlyStorageError(
        "Read-only deployment: changes cannot be saved to data.json without a database. Connect Vercel KV / Upstash Redis (KV_REST_API_URL & KV_REST_API_TOKEN) or edit locally."
      );
    }
    throw err;
  }
}
