"use client";
import type { User } from "@/lib/contracts";
import ActionsMenu from "../ActionsMenu";
import { FiUser, FiUserCheck, FiUserX } from "react-icons/fi";
import { useState } from "react";
import Modal from "@/ui/dialogs/Modal";
import MediaImage from "@/ui/MediaImage";
import { manageUser } from "@/services/userApi";
import { useRowAction } from "../RowAction";
import { usePanel } from "../usePanel";
import AdminList from "../AdminList";

function AccountRow({ user }: { user: User }) {
  const { t, date, locale } = usePanel();
  const [open, setOpen] = useState(false);
  const { id, username, fullName, createdAt, active, role, email } = user;
  const { pending, run, feedback } = useRowAction("users", id, (body: Parameters<typeof manageUser>[1]) =>
    manageUser(id, body),
  );
  const status = active ? t.active : t.inactive;
  const label = active ? t.disable : t.enable;
  const identity = fullName + " (@" + username + ")";
  const toggle = () =>
    run({ active: !active }, label, [identity, active ? t.disableHint : t.enableHint].join("\n"), active);
  const admin = role === "ADMIN";
  const roleLabel = admin ? t.demote : t.promote;
  return (
    <tr>
      <td>
        <button className="person" onClick={() => setOpen(true)}>
          {user.avatar?.url ? (
            <MediaImage src={user.avatar.url} kind="avatar" className="size-10" />
          ) : (
            <span className="initials" aria-hidden>
              {fullName
                .trim()
                .split(/\s+/)
                .slice(0, 2)
                .map((word) => word[0])
                .join("")
                .toUpperCase()}
            </span>
          )}
          <span>
            <strong>
              <bdi>{fullName}</bdi>
            </strong>
            <small dir="ltr">@{username}</small>
          </span>
        </button>
        {!open && feedback}
      </td>
      <td>{t[role]}</td>
      <td>
        <span className={"badge " + (active ? "good" : "")}>{status}</span>
      </td>
      <td className="muted">
        <span className="sr-only">{t.joined} </span>
        {date(createdAt)}
      </td>
      <td>
        <ActionsMenu
          target={identity}
          pending={pending}
          items={[
            { label: t.details, icon: FiUser, onSelect: () => setOpen(true) },
            { label, icon: active ? FiUserX : FiUserCheck, danger: active, onSelect: toggle },
          ]}
        />
        {open && (
          <Modal wide locale={locale} title={t.details} onClose={() => setOpen(false)}>
            <dl className="detail-grid">
              {[
                [t.name, fullName],
                [t.username, username],
                [t.email, email],
                [t.id, id],
                [t.role, t[role]],
                [t.status, status],
                [t.joined, date(createdAt)],
              ].map(([key, value]) => (
                <div key={key}>
                  <dt>{key}</dt>
                  <dd>
                    <bdi>{value}</bdi>
                  </dd>
                </div>
              ))}
            </dl>
            <div className="row-actions mt-6 border-t pt-4">
              <button className="btn" disabled={pending} onClick={toggle}>
                {label}
              </button>
              <button
                className="btn"
                disabled={pending}
                onClick={() =>
                  run({ role: admin ? "CUSTOMER" : "ADMIN" }, roleLabel, identity + "\n" + t.roleHint, true)
                }
              >
                {roleLabel}
              </button>
            </div>
            {feedback}
          </Modal>
        )}
      </td>
    </tr>
  );
}

export default function Users() {
  const { t } = usePanel();
  return (
    <AdminList<User> resource="users">
      {(rows) => (
        <table className="panel-table">
          <thead>
            <tr>
              {[t.name, t.role, t.status, t.joined, t.actions].map((label) => (
                <th key={label} scope="col">
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((user) => (
              <AccountRow user={user} key={user.id} />
            ))}
          </tbody>
        </table>
      )}
    </AdminList>
  );
}
