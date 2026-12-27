import { useDeleteUser } from "./useDeleteUser";
import { showDialog } from "../../../ui/dialogs/dialogService";
import MediaImage from "../../../ui/MediaImage";

function UserBox({ user }) {
  const { deleteUser, isPending } = useDeleteUser();
  const { createdAt } = user;

  const { avatar, fullName, username: userName, active } = user;
  function handleDeleteUser() {
    showDialog({
      status: "warning",
      title: `Disable the account for ${fullName}?`,
      confirmation: true,
      destructive: true,
      confirmLabel: "Disable account",
    }).then((result) => {
      if (result) deleteUser({ userId: user.id });
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-4 py-5">
      <MediaImage className="size-12" src={avatar?.url} kind="avatar" />
      <div className="min-w-0 grow break-words">
        <h2 className="font-semibold">{fullName}</h2>
        <p className="text-sm text-[var(--muted)]">@{userName}</p>
      </div>
      <time dateTime={createdAt} className="text-sm text-[var(--muted)]">
        {createdAt.slice(0, 10)}
      </time>
      <button
        onClick={handleDeleteUser}
        disabled={!active || isPending}
        className="min-h-11 rounded-full border px-4 text-sm font-semibold text-[var(--danger)] hover:underline disabled:opacity-60"
      >
        {active ? "Disable account" : "Disabled"}
      </button>
    </div>
  );
}
export default UserBox;
