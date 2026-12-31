// import { AIMessage, HumanMessage } from "@langchain/core/messages";
// import { redisClient } from "../../lib/redis";
// import { ChatPromptTemplate, MessagesPlaceholder } from "@langchain/core/prompts";
// import { CHAT_SYSTEM_PROMPT } from "./chat.prompt";
// import { chatModel } from "../../lib/llm";
// import { StringOutputParser } from "@langchain/core/output_parsers";
// import { vectorStore } from "../../lib/vectorStore";
// import { prisma } from "../../lib/prisma";
// import { IChatHub } from "./chat.interface";

// const TOP_K_HUBS = 4;
// const MAX_HISTORY_MESSAGE = 10;

// const HISTORY_TTL_SECONDS = 60*60;


// type TStoreMessage = {role: "human" | "ai";content:string}


// const historyKey = (sessionId:string) => `chat:session:${sessionId}`



// const getHistory = async(sessionId:string):Promise<TStoreMessage[]> => {
//     const raw = await redisClient.get(historyKey(sessionId))
//     return raw ? JSON.parse(raw) as TStoreMessage[] : [];
// }

// const saveHistory = async(sessionId:string, history:TStoreMessage[])=>{

//     await redisClient.set(
//         historyKey(sessionId),
//         JSON.stringify(history.slice(-MAX_HISTORY_MESSAGE)),
//         {expiration:{type:"EX",value:HISTORY_TTL_SECONDS}}
//     )
// }

// const toLangChainMessages = (history:TStoreMessage[])=>{
//     history.map((message)=>message.role === "human" ? new HumanMessage(message.content): new AIMessage(message.content))



//     const condenseQuestionChain = ChatPromptTemplate.fromMessages([
//        ["system",CHAT_SYSTEM_PROMPT],
//        new MessagesPlaceholder("history"),
//        ["human","{question}"]
//     ]).pipe(chatModel).pipe(new StringOutputParser())

//     const answerChain = ChatPromptTemplate.fromMessages(
//         [
//             ["system",CHAT_SYSTEM_PROMPT],
//             new MessagesPlaceholder("history"),
//             ["human","{question}"]
//         ]
//     ).pipe(chatModel).pipe(new StringOutputParser())



//     const retrieveHubIds = async (searchQuery:string)=>{
//         const results = await vectorStore.similaritySearchWithScore(searchQuery,TOP_K_HUBS);

//         return results.map(([document])=>document.metadata.hubId as string);
//     }




//  const getMatchedHubsFromDB = async (hubIds: string[]): Promise<IChatHub[]> => {
//   if (hubIds.length === 0) {
//     return [];
//   }
//    const hubs = await prisma.hub.findMany({
//     where: {
//       id: { in: hubIds },
//       deletedAt: null,
//     },
//     select: {
//       id: true,
//       name: true,
//       code: true,
//       zone: true,
//       address: true,
//       contactNo: true,
//       latitude: true,
//       longitude: true,
//     },
//   });

//   const hubById = new Map<string, IChatHub>(hubs.map((h) => [h.id, h]));

 
//   return hubIds.flatMap((hubId) => {
//     const hub = hubById.get(hubId);
//     return hub ? [hub] : [];
//   });
// };



// const getLiveTrackingContext = async (message: string): Promise<string> => {
//   const trackingMatch = message.match(/TRK-\d{4}-[A-Z0-9]{6}/i);
//   if (!trackingMatch) {
//     return "";
//   }

//   const trackingNumber = trackingMatch[0].toUpperCase();

//   const shipment = await prisma.shipment.findFirst({
//     where: {
//       trackingNumber,
//       deletedAt: null,
//     },
//     include: {
//       originHub: { select: { name: true, code: true, zone: true, contactNo: true } },
//       destinationHub: { select: { name: true, code: true, zone: true, contactNo: true } },
//       statusLogs: {
//         orderBy: { createdAt: "desc" },
//         take: 3,
//       },
//     },
//   });

//   if (!shipment) {
//     return `Live Tracking Lookup: No parcel found with tracking number "${trackingNumber}". Please ask the user to double-check the tracking number.`;
//   }

//   const recentLogs = shipment.statusLogs
//     .map(
//       (log) =>
//         `  - ${log.fromStatus} -> ${log.toStatus} (${log.remarks || "No remarks"}) at ${log.createdAt.toISOString()}`
//     )
//     .join("\n");

//   return [
//     `Live Parcel Tracking Data for ${shipment.trackingNumber}:`,
//     `- Current Status: ${shipment.status}`,
//     `- Origin Hub: ${shipment.originHub.name} (${shipment.originHub.code}, ${shipment.originHub.zone})`,
//     `- Destination Hub: ${shipment.destinationHub.name} (${shipment.destinationHub.code}, ${shipment.destinationHub.zone})`,
//     `- Chargeable Weight: ${shipment.chargeableWeightKg} kg | Total Cost: ${shipment.totalCost} BDT`,
//     `- Cancellable/Editable right now: ${
//       ["ORDER_PLACED", "PAYMENT_PENDING", "PAID"].includes(shipment.status)
//         ? "Yes (Status is before courier assignment)"
//         : "No (Parcel is already assigned or in transit)"
//     }`,
//     `- Recent Status Logs:\n${recentLogs || "  - No logs available"}`,
//   ].join("\n");
// };



// const formatContextForPrompt = (
//   hubs: IChatHub[],
//   liveTrackingContext: string
// ): string => {
//   const hubSection =
//     hubs.length > 0
//       ? hubs
//           .map((hub, index) => {
//             const googleMapsUrl =
//               hub.latitude !== null && hub.longitude !== null
//                 ? `https://www.google.com/maps?q=${hub.latitude},${hub.longitude}`
//                 : "N/A";

//             return `[Hub ${index + 1}] Name: ${hub.name} | Code: ${hub.code} | Zone: ${hub.zone} | Address: ${hub.address} | Contact: ${hub.contactNo} | Google Maps: ${googleMapsUrl}`;
//           })
//           .join("\n")
//       : "No matching hubs found in vector search.";

//   return [
//     "--- Retrieved Hubs from Vector Store ---",
//     hubSection,
//     liveTrackingContext
//       ? `\n--- Live Shipment Tracking Info ---\n${liveTrackingContext}`
//       : "",
//   ]
//     .filter(Boolean)
//     .join("\n");
// };
 



// }






import crypto from "crypto";
import { AIMessage, HumanMessage } from "@langchain/core/messages";
import { ChatPromptTemplate, MessagesPlaceholder } from "@langchain/core/prompts";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { redisClient } from "../../lib/redis";
import { prisma } from "../../lib/prisma";
import { chatModel } from "../../lib/llm";
import { vectorStore } from "../../lib/vectorStore";
import { CHAT_SYSTEM_PROMPT, CONDENSE_QUESTION_PROMPT } from "./chat.prompt";
import { IChatHub, IChatResponse, ISendChatMessagePayload } from "./chat.interface";

const TOP_K_HUBS = 4;
const MAX_HISTORY_MESSAGE = 10;
const HISTORY_TTL_SECONDS = 60 * 60; // 1 hour

type TStoreMessage = {
  role: "human" | "ai";
  content: string;
};

const historyKey = (sessionId: string) => `chat:session:${sessionId}`;

const getHistory = async (sessionId: string): Promise<TStoreMessage[]> => {
  try {
    if (!redisClient.isOpen) {
      await redisClient.connect().catch(() => {});
    }
    const raw = await redisClient.get(historyKey(sessionId));
    return raw ? (JSON.parse(raw) as TStoreMessage[]) : [];
  } catch (err: any) {
    console.warn("Redis getHistory notice:", err?.message);
    return [];
  }
};

const saveHistory = async (sessionId: string, history: TStoreMessage[]) => {
  try {
    if (!redisClient.isOpen) {
      await redisClient.connect().catch(() => {});
    }
    await redisClient.set(
      historyKey(sessionId),
      JSON.stringify(history.slice(-MAX_HISTORY_MESSAGE)),
      { expiration: { type: "EX", value: HISTORY_TTL_SECONDS } }
    );
  } catch (err: any) {
    console.warn("Redis saveHistory notice:", err?.message);
  }
};

const toLangChainMessages = (history: TStoreMessage[]) =>
  history.map((message) =>
    message.role === "human"
      ? new HumanMessage(message.content)
      : new AIMessage(message.content)
  );

const condenseQuestionChain = ChatPromptTemplate.fromMessages([
  ["system", CONDENSE_QUESTION_PROMPT],
  new MessagesPlaceholder("history"),
  ["human", "{question}"],
])
  .pipe(chatModel)
  .pipe(new StringOutputParser());

const answerChain = ChatPromptTemplate.fromMessages([
  [
    "system",
    `${CHAT_SYSTEM_PROMPT}

=========================================
RETRIEVED KNOWLEDGE & LIVE CONTEXT
=========================================
{context}`,
  ],
  new MessagesPlaceholder("history"),
  ["human", "{question}"],
])
  .pipe(chatModel)
  .pipe(new StringOutputParser());

const retrieveHubIds = async (searchQuery: string): Promise<string[]> => {
  try {
    const results = await vectorStore.similaritySearchWithScore(
      searchQuery,
      TOP_K_HUBS
    );

    const ids = Array.from(
      new Set(
        results
          .map(([document]) => document.metadata?.hubId as string | undefined)
          .filter((hubId): hubId is string => Boolean(hubId))
      )
    );

    if (ids.length > 0) {
      return ids;
    }
  } catch (vectorErr: any) {
    console.warn("Vector search fallback activated:", vectorErr?.message);
  }

  // Graceful database keyword fallback: RAG search across hub names, zones, addresses & codes
  try {
    const cleanTokens = searchQuery
      .replace(/[^\w\s\u0980-\u09FF]/gi, " ")
      .split(/\s+/)
      .map((t) => t.trim())
      .filter((t) => t.length >= 2);

    if (cleanTokens.length === 0) {
      return [];
    }

    const whereConditions = cleanTokens.map((token) => ({
      OR: [
        { name: { contains: token, mode: "insensitive" as const } },
        { zone: { contains: token, mode: "insensitive" as const } },
        { address: { contains: token, mode: "insensitive" as const } },
        { code: { contains: token, mode: "insensitive" as const } },
      ],
    }));

    const matchedHubs = await prisma.hub.findMany({
      where: {
        deletedAt: null,
        OR: whereConditions.flatMap((c) => c.OR),
      },
      take: TOP_K_HUBS,
      select: { id: true },
    });

    return matchedHubs.map((h) => h.id);
  } catch (dbErr: any) {
    console.warn("Database fallback search error:", dbErr?.message);
    return [];
  }
};

const getMatchedHubsFromDB = async (hubIds: string[]): Promise<IChatHub[]> => {
  if (hubIds.length === 0) {
    return [];
  }

  const hubs = await prisma.hub.findMany({
    where: {
      id: { in: hubIds },
      deletedAt: null,
    },
    select: {
      id: true,
      name: true,
      code: true,
      zone: true,
      address: true,
      contactNo: true,
      latitude: true,
      longitude: true,
    },
  });

  const hubById = new Map<string, IChatHub>(hubs.map((h) => [h.id, h]));

  return hubIds.flatMap((hubId) => {
    const hub = hubById.get(hubId);
    return hub ? [hub] : [];
  });
};

const getLiveTrackingContext = async (message: string): Promise<string> => {
  const trackingMatch = message.match(/TRK-\d{4}-[A-Z0-9]{6}/i);
  if (!trackingMatch) {
    return "";
  }

  const trackingNumber = trackingMatch[0].toUpperCase();

  const shipment = await prisma.shipment.findFirst({
    where: {
      trackingNumber,
      deletedAt: null,
    },
    include: {
      originHub: { select: { name: true, code: true, zone: true, contactNo: true } },
      destinationHub: { select: { name: true, code: true, zone: true, contactNo: true } },
      statusLogs: {
        orderBy: { createdAt: "desc" },
        take: 3,
      },
    },
  });

  if (!shipment) {
    return `Live Tracking Lookup: No parcel found with tracking number "${trackingNumber}". Please ask the user to double-check the tracking number.`;
  }

  const recentLogs = shipment.statusLogs
    .map(
      (log) =>
        `  - ${log.fromStatus} -> ${log.toStatus} (${log.remarks || "No remarks"}) at ${log.createdAt.toISOString()}`
    )
    .join("\n");

  return [
    `Live Parcel Tracking Data for ${shipment.trackingNumber}:`,
    `- Current Status: ${shipment.status}`,
    `- Origin Hub: ${shipment.originHub.name} (${shipment.originHub.code}, ${shipment.originHub.zone})`,
    `- Destination Hub: ${shipment.destinationHub.name} (${shipment.destinationHub.code}, ${shipment.destinationHub.zone})`,
    `- Chargeable Weight: ${shipment.chargeableWeightKg} kg | Total Cost: ${shipment.totalCost} BDT`,
    `- Cancellable/Editable right now: ${
      ["ORDER_PLACED", "PAYMENT_PENDING", "PAID"].includes(shipment.status)
        ? "Yes (Status is before courier assignment)"
        : "No (Parcel is already assigned or in transit)"
    }`,
    `- Recent Status Logs:\n${recentLogs || "  - No logs available"}`,
  ].join("\n");
};

const formatContextForPrompt = (
  hubs: IChatHub[],
  liveTrackingContext: string
): string => {
  const hubSection =
    hubs.length > 0
      ? hubs
          .map((hub, index) => {
            const googleMapsUrl =
              hub.latitude !== null && hub.longitude !== null
                ? `https://www.google.com/maps?q=${hub.latitude},${hub.longitude}`
                : "N/A";

            return `[Hub ${index + 1}] Name: ${hub.name} | Code: ${hub.code} | Zone: ${hub.zone} | Address: ${hub.address} | Contact: ${hub.contactNo} | Google Maps: ${googleMapsUrl}`;
          })
          .join("\n")
      : "No matching hubs found in vector search.";

  return [
    "--- Retrieved Hubs from Vector Store ---",
    hubSection,
    liveTrackingContext
      ? `\n--- Live Shipment Tracking Info ---\n${liveTrackingContext}`
      : "",
  ]
    .filter(Boolean)
    .join("\n");
};

export const sendChatMessage = async (
  payload: ISendChatMessagePayload
): Promise<IChatResponse> => {
  const userMessage = payload.message.trim();
  const sessionId = payload.sessionId || crypto.randomUUID();

  const storedHistory = await getHistory(sessionId);
  const langChainHistory = toLangChainMessages(storedHistory);

  let standaloneQuery = userMessage;
  if (storedHistory.length > 0) {
    const condensed = await condenseQuestionChain.invoke({
      history: langChainHistory,
      question: userMessage,
    });
    if (condensed && condensed.trim()) {
      standaloneQuery = condensed.trim();
    }
  }

  const [hubIds, liveTrackingContext] = await Promise.all([
    retrieveHubIds(standaloneQuery),
    getLiveTrackingContext(userMessage),
  ]);

  const hubs = await getMatchedHubsFromDB(hubIds);
  const contextText = formatContextForPrompt(hubs, liveTrackingContext);

  const answer = await answerChain.invoke({
    context: contextText,
    history: langChainHistory,
    question: userMessage,
  });

  const updatedHistory: TStoreMessage[] = [
    ...storedHistory,
    { role: "human", content: userMessage },
    { role: "ai", content: answer },
  ];
  await saveHistory(sessionId, updatedHistory);

  return {
    sessionId,
    answer,
    hubs,
  };
};

export const clearChatHistory = async (sessionId: string): Promise<void> => {
  await redisClient.del(historyKey(sessionId));
};

export const chatService = {
  sendChatMessage,
  clearChatHistory,
  getHistory,
};