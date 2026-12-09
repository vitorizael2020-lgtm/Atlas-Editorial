export const metadata = {
  title: "Login admin",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const params = await searchParams;

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md items-center px-4">
      <form
        action="/api/auth/login"
        method="post"
        className="w-full rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <h1 className="text-3xl font-semibold">Admin</h1>
        <p className="mt-2 text-sm text-slate-600">
          Introduce `ADMIN_SECRET` para acessar o painel em producao.
        </p>
        <input type="hidden" name="next" value={params.next ?? "/admin"} />
        <label className="mt-5 grid gap-2 text-sm font-medium">
          Secret
          <input
            name="secret"
            type="password"
            required
            className="rounded-xl border border-slate-300 p-3"
          />
        </label>
        <button className="mt-5 w-full rounded-xl bg-slate-950 px-4 py-3 font-semibold text-white">
          Entrar
        </button>
      </form>
    </div>
  );
}
