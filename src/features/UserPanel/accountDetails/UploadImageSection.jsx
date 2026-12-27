import Spinner from "@/ui/Spinner";
import { HiMiniArrowPathRoundedSquare } from "react-icons/hi2";
import MediaImage from "../../../ui/MediaImage";

function UploadImageSection({ avatarUrlPath, isUploading, register }) {
  return (
    <div className="pb-1">
      <div className="relative flex size-24">
        <MediaImage
          src={avatarUrlPath}
          className="w-full rounded-full border"
          alt="user"
          kind="avatar"
          loading="eager"
        />
        {isUploading && (
          <div className="absolute inset-0 flex h-full w-full items-center justify-center bg-white/50 text-gray-400">
            <Spinner />
          </div>
        )}
        <span className="absolute bottom-0 right-0 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[var(--ink)] text-[var(--paper)] focus-within:ring-2 focus-within:ring-[var(--focus)] vxs:h-10 vxs:w-10">
          <HiMiniArrowPathRoundedSquare size={20} />
          <input
            type="file"
            aria-label="Upload profile image"
            {...register}
            className="absolute inset-0 w-full rounded-full bg-transparent !text-transparent opacity-0"
          />
        </span>
      </div>
    </div>
  );
}

export default UploadImageSection;
