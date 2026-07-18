"use client";

import { createCategory, createChannel, createServer } from "@/lib/firebase/firestore";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import {
  COMMUNITY_SERVER_TEMPLATE,
  DEFAULT_SERVER_TEMPLATE,
  type RoleName,
} from "@/types";

interface CategoryTemplate {
  name: string;
  restricted?: boolean;
  channels: { name: string; type: "text" | "voice" | "video" | "top-secret"; restricted?: boolean }[];
}

interface ServerTemplate {
  name: string;
  categories: CategoryTemplate[];
}

async function buildServerFromTemplate(template: ServerTemplate, ownerId: string) {
  const serverId = await createServer(template.name, ownerId);

  for (const [categoryIndex, category] of template.categories.entries()) {
    const categoryId = await createCategory(
      serverId,
      category.name,
      categoryIndex,
      category.restricted
    );

    for (const [channelIndex, channel] of category.channels.entries()) {
      await createChannel(
        serverId,
        categoryId,
        channel.name,
        channel.type,
        channelIndex,
        channel.restricted
      );
    }
  }

  return serverId;
}

/** Creates the flagship "Aila Company Server" with a Top Secret meeting room. */
export async function seedAilaCompanyServer(ownerId: string) {
  const serverId = await buildServerFromTemplate(DEFAULT_SERVER_TEMPLATE, ownerId);

  const topSecretCategoryId = await createCategory(serverId, "TOP SECRET", 99, true);
  await createChannel(serverId, topSecretCategoryId, "top-secret-room", "top-secret", 0, true);
  await updateDoc(doc(db, "servers", serverId), {
    topSecretEnabled: true,
    topSecretMemberIds: [ownerId],
  });

  return serverId;
}

/** Creates a Discord-style community server with public + private channels. */
export async function seedAilaCommunityServer(ownerId: string) {
  return buildServerFromTemplate(COMMUNITY_SERVER_TEMPLATE, ownerId);
}

export const OWNER_ROLE: RoleName = "owner";
