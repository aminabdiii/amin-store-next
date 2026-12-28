import { FiInbox } from "react-icons/fi";
export default function Empty({ title, description = "" }: { title: string; description?: string }) {
  return (
    <div className="empty-state">
      <FiInbox aria-hidden />
      <h3>{title}</h3>
      {description && <p>{description}</p>}
    </div>
  );
}
