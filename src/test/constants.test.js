import { describe, it, expect } from "vitest";
import { buildMilestones, uid, fmt, SK } from "../constants";

describe("constants", () => {
  describe("SK", () => {
    it("has all required storage keys", () => {
      expect(SK.entries).toBeDefined();
      expect(SK.sessions).toBeDefined();
      expect(SK.templates).toBeDefined();
      expect(SK.meals).toBeDefined();
    });
  });

  describe("buildMilestones", () => {
    it("returns target hit when no weight to lose", () => {
      const result = buildMilestones(70, 80);
      expect(result).toEqual([{ kg: 80, text: "TARGET HIT" }]);
    });

    it("returns 6 milestones for valid weight loss goal", () => {
      const result = buildMilestones(100, 80);
      expect(result).toHaveLength(6);
      expect(result[0].kg).toBe(97);
      expect(result[result.length - 1]).toEqual({ kg: 80, text: "TARGET HIT" });
    });

    it("milestones are in descending order", () => {
      const result = buildMilestones(90, 70);
      for (let i = 1; i < result.length; i++) {
        expect(result[i].kg).toBeLessThanOrEqual(result[i - 1].kg);
      }
    });
  });

  describe("uid", () => {
    it("generates unique IDs", () => {
      const ids = new Set(Array.from({ length: 100 }, () => uid()));
      expect(ids.size).toBe(100);
    });

    it("returns a string", () => {
      expect(typeof uid()).toBe("string");
    });
  });

  describe("fmt", () => {
    it("formats a date string", () => {
      const result = fmt("2024-01-15");
      expect(result).toMatch(/15/);
      expect(result).toMatch(/Jan/);
    });
  });
});
