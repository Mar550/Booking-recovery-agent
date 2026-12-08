import mongoose from "mongoose";
import connectDB from "@/lib/mongodb";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { Clinic } from "@/models/Clinic";
import { User } from "@/models/User";
import { slugifyClinicName } from "@/utils/slug";
import type { SessionUser } from "@/types/auth";

export type RegisterClinicInput = {
  clinicName: string;
  displayName: string;
  email: string;
  password: string;
};

export type LoginInput = {
  clinicSlug: string;
  email: string;
  password: string;
};

export class AuthError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AuthError";
  }
}

async function uniqueSlug(base: string): Promise<string> {
  let slug = base;
  let suffix = 0;
  while (await Clinic.exists({ slug })) {
    suffix += 1;
    slug = `${base}-${suffix}`;
  }
  return slug;
}

export async function registerClinicAndAdmin(
  input: RegisterClinicInput,
): Promise<SessionUser> {
  await connectDB();

  const baseSlug = slugifyClinicName(input.clinicName);
  if (!baseSlug) {
    throw new AuthError("Clinic name must contain letters or numbers.");
  }

  const slug = await uniqueSlug(baseSlug);
  const passwordHash = await hashPassword(input.password);
  const email = input.email.trim().toLowerCase();

  const session = await mongoose.startSession();
  try {
    session.startTransaction();

    const [clinic] = await Clinic.create(
      [
        {
          name: input.clinicName.trim(),
          slug,
          status: "active",
        },
      ],
      { session },
    );

    const [user] = await User.create(
      [
        {
          clinicId: clinic._id,
          email,
          passwordHash,
          displayName: input.displayName.trim(),
          role: "admin",
          status: "active",
        },
      ],
      { session },
    );

    await session.commitTransaction();

    const { syncDefaultAppointmentTypes } =
      await import("@/services/appointmentTypeService");
    const { syncDefaultLocations } = await import("@/services/locationService");
    await Promise.all([
      syncDefaultAppointmentTypes(clinic._id.toString()),
      syncDefaultLocations(clinic._id.toString()),
    ]);

    return {
      userId: user._id.toString(),
      clinicId: clinic._id.toString(),
      clinicSlug: clinic.slug,
      clinicName: clinic.name,
      email: user.email,
      displayName: user.displayName,
      role: user.role,
    };
  } catch (error) {
    await session.abortTransaction();
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === 11000
    ) {
      throw new AuthError("An account with this email already exists in this clinic.");
    }
    throw error;
  } finally {
    session.endSession();
  }
}

export async function loginUser(input: LoginInput): Promise<SessionUser> {
  await connectDB();

  const clinicSlug = input.clinicSlug.trim().toLowerCase();
  const email = input.email.trim().toLowerCase();

  const clinic = await Clinic.findOne({ slug: clinicSlug, status: "active" });
  if (!clinic) {
    throw new AuthError("Invalid clinic, email, or password.");
  }

  const user = await User.findOne({
    clinicId: clinic._id,
    email,
    status: "active",
  }).select("+passwordHash");

  if (!user?.passwordHash) {
    throw new AuthError("Invalid clinic, email, or password.");
  }

  const valid = await verifyPassword(input.password, user.passwordHash);
  if (!valid) {
    throw new AuthError("Invalid clinic, email, or password.");
  }

  user.lastLoginAt = new Date();
  await user.save();

  return {
    userId: user._id.toString(),
    clinicId: clinic._id.toString(),
    clinicSlug: clinic.slug,
    clinicName: clinic.name,
    email: user.email,
    displayName: user.displayName,
    role: user.role,
  };
}