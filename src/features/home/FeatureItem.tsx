import type { Feature } from "@/lib/contracts";
import MediaImage from "../../ui/MediaImage";

export default function FeatureItem({ feature }: { feature: Feature }) {
  return (
    <div className="flex items-start gap-4">
      {feature.image && <MediaImage src={feature.image.url} kind="feature" className="w-12" />}
      <div>
        <h3 className="font-semibold">
          <bdi>{feature.title}</bdi>
        </h3>
        <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
          <bdi>{feature.description}</bdi>
        </p>
      </div>
    </div>
  );
}
