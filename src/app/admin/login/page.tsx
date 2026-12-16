import { LoginForm } from "./login-form";

export default function LoginPage() {
  return (
    <div className="mx-auto mt-6 max-w-sm rounded border border-line bg-surface p-4">
      <h1 className="text-xl font-bold tracking-[-0.02em]">Administrator sign-in</h1>
      <p className="mt-1 text-sm text-muted">Staff only. The public site never needs an account.</p>
      <LoginForm />
    </div>
  );
}
