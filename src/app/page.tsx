import Image from "next/image";
import Link from "next/link";
import { NexoriaButton, NexoriaInput } from "@/components/ui";

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <section className="mx-auto flex min-h-[80vh] max-w-7xl flex-col items-center justify-center px-6 text-center">
          <Image
            src="/images/nexoria-logo.png"
            alt="Logo Nexoria"
            width={180}
            height={180}
            priority
          />

          <h1 className="mt-8 text-5xl font-bold tracking-tight text-slate-900">
            Bienvenido a NEXORIA
          </h1>

          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600">
            La plataforma inteligente para administrar condominios,
            residenciales y edificios desde un solo lugar.
          </p>

          <div className="mt-10 flex gap-4">

            <div className="mt-10 flex gap-4">
              <Link href="/login">
                <NexoriaButton>
                  Iniciar sesión
                </NexoriaButton>
              </Link>

              <NexoriaButton variant="secondary">
                Conocer más
              </NexoriaButton>
            </div>

          </div>

        </section>
      </header>
    </main>
  );
}