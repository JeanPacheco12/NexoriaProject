import Image from "next/image";
import { NexoriaButton, NexoriaInput } from "@/components/ui";
import Link from "next/link";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-6">

      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-lg">

        <div className="mb-8 flex flex-col items-center">

          <Image
            src="/images/nexoria-logo.png"
            alt="Nexoria"
            width={90}
            height={90}
          />

          <h1 className="mt-4 text-2xl font-bold">
            Iniciar sesión
          </h1>

          <p className="mt-2 text-center text-slate-500">
            Bienvenido nuevamente a NEXORIA.
          </p>

        </div>

        <div className="space-y-5">

          <NexoriaInput
            label="Correo electrónico"
            type="email"
            placeholder="correo@empresa.com"
            name="email"
          />

          <NexoriaInput
            label="Contraseña"
            type="password"
            placeholder="••••••••"
            name="password"
          />

          <div className="pt-2">

            <Link href="/dashboard" className="block">
              <NexoriaButton>
                Iniciar sesión
              </NexoriaButton>
            </Link>

          </div>

        </div>

      </div>

    </main>
  );
}