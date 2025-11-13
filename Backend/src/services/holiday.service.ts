import { ENV } from '../config/env.config';

export type Holiday = {
  date: string; // e.g. '2025-01-01'
  localName: string;
  name: string;
  countryCode: string;
};

export type HolidayInfo = {
  isHoliday: boolean;
  name?: string;
};

export class HolidayService {
  private cache = new Map<number, Holiday[]>();
  private readonly baseUrl: string;
  private readonly countryCode: string;

  constructor() {
    this.baseUrl = ENV.HOLIDAY_API_BASE;
    this.countryCode = ENV.COUNTRY_CODE.toUpperCase();
  }

  private async fetchHolidays(year: number): Promise<Holiday[]> {
    const url = `${this.baseUrl}/PublicHolidays/${year}/${this.countryCode}`;
    const res = await fetch(url);
    if (!res.ok) {
      // On failure, return empty list to avoid breaking core flow
      return [];
    }
    const data = (await res.json()) as Holiday[];
    return data;
  }

  private async getHolidaysForYear(year: number): Promise<Holiday[]> {
    if (this.cache.has(year)) {
      return this.cache.get(year)!;
    }
    const list = await this.fetchHolidays(year);
    this.cache.set(year, list);
    return list;
  }

  // dateISO: date string like '2025-01-01T12:00:00Z' or '2025-01-01'
  // Important: We resolve the date in the server's local timezone. Set TZ=Europe/Berlin in container for DE.
  async getHolidayInfo(
    dateISO?: string | null,
  ): Promise<HolidayInfo | undefined> {
    if (!dateISO) return undefined;
    const date = new Date(dateISO);
    if (isNaN(date.getTime())) return undefined;

    // Use local time (container TZ) for holiday day matching
    const year = date.getFullYear();
    const yyyy = year.toString().padStart(4, '0');
    const mm = (date.getMonth() + 1).toString().padStart(2, '0');
    const dd = date.getDate().toString().padStart(2, '0');
    const target = `${yyyy}-${mm}-${dd}`;

    const holidays = await this.getHolidaysForYear(year);
    const match = holidays.find((h) => h.date === target);
    if (match) {
      return { isHoliday: true, name: match.localName || match.name };
    }
    return { isHoliday: false };
  }
}
