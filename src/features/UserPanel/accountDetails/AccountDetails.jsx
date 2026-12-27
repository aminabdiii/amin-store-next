import { useUploadAvatar } from "./useUploadAvatar";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { useUpdateUser } from "./useUpdateUser";
import Spinner from "@/ui/Spinner";
import { useQueryClient } from "@tanstack/react-query";

import InputBox from "./InputBox";
import InputsContainer from "./InputsContainer";
import ChangePassword from "./ChangePassword";
import HeadLine from "./HeadLine";
import UploadImageSection from "./UploadImageSection";
import UserPanelContainer from "../UserPanelContainer";

function AccountDetails({ user, cartItemsLength }) {
  const queryClient = useQueryClient();
  const { avatarUploader, isUploading } = useUploadAvatar();
  const { updateUser, isUpdatingUser } = useUpdateUser();
  const { register, handleSubmit } = useForm();

  const { email, fullName: userFullName, username: userName, avatar: currentAvatar } = user;
  const avatarUrlPath = currentAvatar?.url;
  const createdAt = new Date(user.createdAt).toLocaleDateString();
  async function handleUpdateUser({ avatar, fullName }) {
    try {
      if (avatar?.[0]) await avatarUploader({ file: avatar[0] });
      await updateUser({ fullName });
    } catch {
      /* Mutation hooks display request errors. */
    } finally {
      queryClient.invalidateQueries({ queryKey: ["user"] });
      queryClient.invalidateQueries({
        predicate: (query) => String(query.queryKey[0]).startsWith("comments"),
      });
    }
  }
  function handleUpdateUserError(errors) {
    toast.error(errors["fullName"].message);
  }

  return (
    <UserPanelContainer>
      <div className="space-y-3">
        <h1 className="page-title">Welcome, {userFullName}</h1>
        <p className="text-sm text-[var(--muted)]">
          Member since {createdAt} · {cartItemsLength} {cartItemsLength === 1 ? "item" : "items"} in cart
        </p>
      </div>
      <form onSubmit={handleSubmit(handleUpdateUser, handleUpdateUserError)} className="max-w-3xl space-y-5">
        <HeadLine>Profile</HeadLine>
        <UploadImageSection
          avatarUrlPath={avatarUrlPath}
          isUploading={isUploading}
          register={{ ...register("avatar") }}
        />

        <InputsContainer>
          <InputBox
            title="Full name"
            id="FullName"
            defaultValue={userFullName}
            register={{
              ...register("fullName", {
                required: "full name field is required",
                maxLength: {
                  value: 200,
                  message: "Use at most 200 characters.",
                },
              }),
            }}
          />
          <InputBox title="Username" id="UserName" defaultValue={userName} isDisabled={true} />
          <InputBox
            title="Email"
            id="Email"
            defaultValue={email}
            isDisabled={true}
            className="sm:col-span-2"
          />
        </InputsContainer>
        <div className="text-center xs:text-start">
          <button type="submit" className="action" disabled={isUploading || isUpdatingUser}>
            {isUploading || isUpdatingUser ? <Spinner /> : "Save changes"}
          </button>
        </div>
      </form>
      <ChangePassword />
    </UserPanelContainer>
  );
}

export default AccountDetails;
