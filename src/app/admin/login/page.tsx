import { LoginForm } from "./LoginForm";

export default function LoginPage() {
  return (
    <main className="grid min-h-screen place-items-center px-6">
      <div className="w-full max-w-sm rounded-3xl border border-white/10 bg-ink p-8 shadow-2xl">
        <p className="font-display text-2xl">
          Zodiac <span className="text-gold">Punch</span>
        </p>
        <h1 className="mt-6 font-display text-3xl">Admin sign in</h1>
        <p className="mt-2 text-sm text-mist">For the Zodiac Punch team only.</p>
        <LoginForm />
      </div>
    </main>
  );
}