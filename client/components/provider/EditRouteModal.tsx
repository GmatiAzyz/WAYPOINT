"use client";

import CreateRouteModal from "@/components/provider/CreateRouteModal";
import type { ApiListing } from "@/services/routes";

type EditRouteModalProps = {
  listing: ApiListing;
  onClose: () => void;
  onUpdated: (listing: ApiListing) => void;
};

export default function EditRouteModal({
  listing,
  onClose,
  onUpdated,
}: EditRouteModalProps) {
  return (
    <CreateRouteModal
      listing={listing}
      onClose={onClose}
      onCreated={onUpdated}
    />
  );
}
