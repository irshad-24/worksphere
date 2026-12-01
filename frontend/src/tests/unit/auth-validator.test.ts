import { describe, it, expect } from "vitest";

import {
  loginSchema,
  registerSchema,
} from "@/validators/auth.validator";

describe("Login validation", () => {
  const validLogin = {
    email: "test@worksphere.com",
    password: "TestPassword123",
  };

  it("accepts valid login credentials", () => {
    const result = loginSchema.safeParse(validLogin);

    expect(result.success).toBe(true);
  });

  it("rejects an invalid email address", () => {
    const result = loginSchema.safeParse({
      ...validLogin,
      email: "invalid-email",
    });

    expect(result.success).toBe(false);
  });

  it("rejects an empty email address", () => {
    const result = loginSchema.safeParse({
      ...validLogin,
      email: "",
    });

    expect(result.success).toBe(false);
  });

  it("rejects an empty password", () => {
    const result = loginSchema.safeParse({
      ...validLogin,
      password: "",
    });

    expect(result.success).toBe(false);
  });

  it("rejects passwords exceeding 72 characters", () => {
    const result = loginSchema.safeParse({
      ...validLogin,
      password: "A".repeat(73),
    });

    expect(result.success).toBe(false);
  });

  it("trims whitespace from the email address", () => {
    const result = loginSchema.parse({
      ...validLogin,
      email: "  test@worksphere.com  ",
    });

    expect(result.email).toBe(
      "test@worksphere.com"
    );
  });
});

describe("Registration validation", () => {
  const validRegistration = {
    name: "Test User",
    email: "test@worksphere.com",
    password: "TestPassword123",
    confirmPassword: "TestPassword123",
  };

  it("accepts valid registration data", () => {
    const result =
      registerSchema.safeParse(validRegistration);

    expect(result.success).toBe(true);
  });

  it("rejects an empty name", () => {
    const result = registerSchema.safeParse({
      ...validRegistration,
      name: "",
    });

    expect(result.success).toBe(false);
  });

  it("rejects names shorter than two characters", () => {
    const result = registerSchema.safeParse({
      ...validRegistration,
      name: "A",
    });

    expect(result.success).toBe(false);
  });

  it("rejects names exceeding 100 characters", () => {
    const result = registerSchema.safeParse({
      ...validRegistration,
      name: "A".repeat(101),
    });

    expect(result.success).toBe(false);
  });

  it("rejects invalid email addresses", () => {
    const result = registerSchema.safeParse({
      ...validRegistration,
      email: "invalid-email",
    });

    expect(result.success).toBe(false);
  });

  it("rejects passwords shorter than eight characters", () => {
    const password = "Abc123";

    const result = registerSchema.safeParse({
      ...validRegistration,
      password,
      confirmPassword: password,
    });

    expect(result.success).toBe(false);
  });

  it("rejects passwords without uppercase letters", () => {
    const password = "password123";

    const result = registerSchema.safeParse({
      ...validRegistration,
      password,
      confirmPassword: password,
    });

    expect(result.success).toBe(false);
  });

  it("rejects passwords without lowercase letters", () => {
    const password = "PASSWORD123";

    const result = registerSchema.safeParse({
      ...validRegistration,
      password,
      confirmPassword: password,
    });

    expect(result.success).toBe(false);
  });

  it("rejects passwords without numbers", () => {
    const password = "TestPassword";

    const result = registerSchema.safeParse({
      ...validRegistration,
      password,
      confirmPassword: password,
    });

    expect(result.success).toBe(false);
  });

  it("rejects passwords exceeding 72 characters", () => {
    const password = "Aa1" + "a".repeat(70);

    const result = registerSchema.safeParse({
      ...validRegistration,
      password,
      confirmPassword: password,
    });

    expect(result.success).toBe(false);
  });

  it("rejects passwords exceeding 72 UTF-8 bytes", () => {
    const password = "Aa1" + "é".repeat(35);

    expect(password.length).toBeLessThan(72);

    expect(
      new TextEncoder().encode(password).length
    ).toBeGreaterThan(72);

    const result = registerSchema.safeParse({
      ...validRegistration,
      password,
      confirmPassword: password,
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.issues).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            path: ["password"],
            message: "Password must not exceed 72 bytes",
          }),
        ])
      );
    }
  });

  it("rejects mismatched password confirmation", () => {
    const result = registerSchema.safeParse({
      ...validRegistration,
      confirmPassword: "DifferentPassword123",
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.issues).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            path: ["confirmPassword"],
            message: "Passwords do not match",
          }),
        ])
      );
    }
  });

  it("accepts a password containing exactly 72 bytes", () => {
    const password = "Aa1" + "a".repeat(69);

    expect(
      new TextEncoder().encode(password).length
    ).toBe(72);

    const result = registerSchema.safeParse({
      ...validRegistration,
      password,
      confirmPassword: password,
    });

    expect(result.success).toBe(true);
  });

  it("accepts a password containing exactly eight characters", () => {
    const password = "Abc12345";

    const result = registerSchema.safeParse({
      ...validRegistration,
      password,
      confirmPassword: password,
    });

    expect(result.success).toBe(true);
  });

  it("trims whitespace from name and email", () => {
    const result = registerSchema.parse({
      ...validRegistration,
      name: "  Test User  ",
      email: "  test@worksphere.com  ",
    });

    expect(result.name).toBe("Test User");

    expect(result.email).toBe(
      "test@worksphere.com"
    );
  });
});