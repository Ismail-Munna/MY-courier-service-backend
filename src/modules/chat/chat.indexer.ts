
import { Prisma } from "@prisma/client";
import { Document } from "@langchain/core/documents";
import { prisma } from "../../lib/prisma";
import { vectorStore } from "../../lib/vectorStore";

const INDEX_BATCH_SIZE = 20;

const indexableHubSelect = {
  id: true,
  name: true,
  code: true,
  address: true,
  zone: true,
  contactNo: true,
  latitude: true,
  longitude: true,
} as const;

type TIndexableHub = {
  id: string;
  name: string;
  code: string;
  address: string;
  zone: string;
  contactNo: string;
  latitude: number | null;
  longitude: number | null;
};

export const buildHubDocument = (hub: TIndexableHub) =>
  new Document({
    pageContent: [
      `Hub Name (হাবের নাম / শাখা): ${hub.name}`,
      `Hub Code (হাব কোড / ব্রাঞ্চ কোড): ${hub.code}`,
      `Operational Zone / Region (জোন / অঞ্চল): ${hub.zone}`,
      `Full Address / Location (ঠিকানা / লোকেশন): ${hub.address}`,
      `Contact Phone / Helpline Number (যোগাযোগের মোবাইল নাম্বার / হটলাইন): ${hub.contactNo}`,
      hub.latitude !== null && hub.longitude !== null
        ? `GPS Coordinates (ম্যাপ লোকেশন): Latitude ${hub.latitude}, Longitude ${hub.longitude}`
        : "",
      hub.latitude !== null && hub.longitude !== null
        ? `Google Maps Direction Link: https://www.google.com/maps?q=${hub.latitude},${hub.longitude}`
        : "",
      `Available Services (সেবাসমূহ): Parcel Drop-off, Parcel Pickup, Hub Transit, Local Delivery Point in ${hub.zone}.`,
      `বাংলা সারসংক্ষেপ: এটি আমাদের ${hub.zone} জোনের "${hub.name}" কুরিয়ার হাব (কোড: ${hub.code})। পার্সেল বুকিং, ড্রপ-অফ বা পিকআপের জন্য সরাসরি ${hub.address} ঠিকানায় যোগাযোগ করুন অথবা কল করুন ${hub.contactNo} নাম্বারে।`,
    ]
      .filter(Boolean)
      .join("\n"),

    metadata: {
      sourceKey: hub.code,
      hubId: hub.id,
      name: hub.name,
      code: hub.code,
      zone: hub.zone,
      address: hub.address,
      contactNo: hub.contactNo,
      latitude: hub.latitude,
      longitude: hub.longitude,
      category: "HUB_INFO",
    },
  });

const deleteEmbeddingsByIds = async (ids: string[]) => {
  if (ids.length === 0) return;

  const textValues = ids.map((id) => Prisma.sql`${id}::text`);
  await prisma.$executeRaw`
    DELETE FROM "courier_knowledge_embeddings"
    WHERE id::text IN (${Prisma.join(textValues)})
  `;
};

export const upsertHubEmbedding = async (hubId: string) => {
  try {
    const hub = await prisma.hub.findFirst({
      where: {
        id: hubId,
        deletedAt: null,
      },
      select: {
        ...indexableHubSelect,
      },
    });

    if (!hub) {
      await deleteEmbeddingsByIds([hubId]);
      return;
    }

    const doc = buildHubDocument(hub);
    // আগে নতুন এমবেডিং জেনারেট ও ইনসার্ট করার জন্য পুরনোটি ডিলিট করা হচ্ছে
    await deleteEmbeddingsByIds([hubId]);
    await vectorStore.addDocuments([doc], {
      ids: [hubId],
    });
  } catch (error) {
    console.warn(`Skipped embedding sync for hub ${hubId} due to API limit/error:`, (error as Error).message);
  }
};

/**
 * শুধুমাত্র যে হাবগুলোর এমবেডিং এখনো ডেটাবেসে নেই, সেগুলোকেই ইনডেক্স করবে।
 * ফলে সার্ভার রিস্টার্ট দিলে অযথা OpenRouter-এর 50 requests/day লিমিট শেষ হবে না
 * এবং 429 এরর আসলেও সার্ভার ক্র্যাশ করবে না।
 */
export const reindexAllHubs = async () => {
  try {
    const hubs = await prisma.hub.findMany({
      where: {
        deletedAt: null,
      },
      select: {
        ...indexableHubSelect,
      },
      orderBy: {
        createdAt: "asc",
      },
    });

    if (hubs.length === 0) {
      return { indexed: 0 };
    }

    // ১. ডেটাবেসে আগে থেকেই কোন কোন হাবের এমবেডিং আছে তা চেক করা
    const existingRows = await prisma.$queryRaw<Array<{ id: string }>>`
      SELECT id::text AS id FROM "courier_knowledge_embeddings"
    `;
    const existingIdSet = new Set(existingRows.map((row) => row.id));

    // ২. যে হাবগুলো ইতিমধ্যে ইনডেক্স করা আছে সেগুলো বাদ দিয়ে শুধু নতুন/বাকি হাবগুলো নেওয়া
    const missingHubs = hubs.filter((hub) => !existingIdSet.has(hub.id));

    if (missingHubs.length === 0) {
      console.log(`All ${hubs.length} hubs are already indexed in vector store. Skipping API calls.`);
      return { indexed: 0, alreadyIndexed: hubs.length };
    }

    console.log(`Found ${missingHubs.length} unindexed hubs (out of ${hubs.length}). Indexing now...`);

    let indexedCount = 0;
    for (let i = 0; i < missingHubs.length; i += INDEX_BATCH_SIZE) {
      const batch = missingHubs.slice(i, i + INDEX_BATCH_SIZE);
      const documents = batch.map(buildHubDocument);
      const ids = batch.map((hub) => hub.id);

      await vectorStore.addDocuments(documents, { ids });
      indexedCount += batch.length;
      console.log(`Indexed batch: ${indexedCount}/${missingHubs.length} hubs`);
    }

    return { indexed: indexedCount };
  } catch (error) {
    console.warn(
      "⚠️ Hub vector indexing paused (OpenRouter Rate Limit or Network Error). Server will continue starting:",
      (error as Error).message
    );
    return { indexed: 0 };
  }
};