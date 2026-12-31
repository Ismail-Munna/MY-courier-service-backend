import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import {
  PrismaClient,
  Role,
  AuthProvider,
  UserStatus,
  ShipmentStatus,
  PaymentStatus,
  PaymentGateway,
  VehicleType,
} from "@prisma/client";

const connectionString = `${process.env.DATABASE_URL}`;

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

export {
  prisma,
  Role,
  AuthProvider,
  UserStatus,
  ShipmentStatus,
  PaymentStatus,
  PaymentGateway,
  VehicleType,
};

export type {
  Role as RoleType,
  AuthProvider as AuthProviderType,
  UserStatus as UserStatusType,
  ShipmentStatus as ShipmentStatusType,
  PaymentStatus as PaymentStatusType,
  PaymentGateway as PaymentGatewayType,
  VehicleType as VehicleTypeType,
} from "@prisma/client";

