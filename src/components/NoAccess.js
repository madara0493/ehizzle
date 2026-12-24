import Link from "next/link";

export default function NoAccess() {
  return (
    <main className="page">
      <h1 className="page-title">No access</h1>
      <p className="empty-note">
        This page isn&apos;t available for your account. <Link href="/" className="text-link">Back to the shop</Link>.
      </p>
    </main>
  );
}
