import Link from "next/link";
import type { Metadata } from "next";
import {
  CLINIC,
  DOCTORS,
  EQUIPMENT,
  MEDICAL_CREDENTIALS_ARE_PLACEHOLDERS,
  PROTOCOL_STEPS,
} from "@/lib/content/medical-team";

export const metadata: Metadata = {
  title: "Врачи и лицензия — VENA",
  description:
    "Кто проводит процедуры, на основании какой лицензии работает сервис, какое оборудование на выезде и как проверяются противопоказания.",
};

/**
 * Страница доверия: врачи, лицензия клиники-партнёра, оборудование, протокол безопасности.
 * Отстройка от серого рынка, которую бренд декларирует на лендинге.
 */
export default function MedicalPage() {
  return (
    <div className="ambient min-h-screen">
      <div className="relative z-[1]">
        {/* шапка */}
        <header className="border-b border-line-soft px-6 py-6 sm:px-10">
          <div className="mx-auto flex max-w-[1180px] items-center justify-between">
            <Link href="/" className="font-display text-[23px] tracking-[0.26em] text-ink">
              V<b className="font-medium text-gold">E</b>NA
            </Link>
            <Link
              href="/#contact"
              className="rounded-full border border-gold px-6 py-2.5 text-[13.5px] text-gold transition-colors hover:bg-gold hover:text-bg"
            >
              Записаться
            </Link>
          </div>
        </header>

        <main className="mx-auto max-w-[900px] px-6 py-16 sm:px-10 sm:py-24">
          <div className="mb-4 text-[12.5px] uppercase tracking-[0.22em] text-gold">
            Безопасность и ответственность
          </div>
          <h1 className="mb-6 font-display text-[clamp(32px,5vw,52px)] font-light leading-[1.1] text-ink">
            Кто и на каком основании
            <br />
            <em className="italic text-gold-light">проводит процедуры</em>
          </h1>
          <p className="mb-12 max-w-[640px] text-[17px] font-light leading-relaxed text-ink-muted">
            Внутривенная инфузия — медицинская манипуляция. Рынок выездных капельниц во многом
            серый: медсёстры-фрилансеры без лицензии и врачебного контроля. Здесь — как устроено
            у нас, по пунктам и без общих слов.
          </p>

          {MEDICAL_CREDENTIALS_ARE_PLACEHOLDERS && (
            <div className="mb-12 rounded-xl border border-dashed border-status-warn/50 bg-[rgba(217,180,112,0.08)] px-5 py-4 text-[13px] leading-relaxed text-status-warn">
              <b>Черновик страницы.</b> Реквизиты лицензии, название клиники и данные врачей —
              заполнители. Их нужно заменить настоящими после подписания договора с клиникой:
              публиковать несуществующую лицензию нельзя.
            </div>
          )}

          {/* как устроена ответственность */}
          <section className="mb-16">
            <h2 className="mb-5 font-display text-[26px] font-light text-ink">
              Как устроена ответственность
            </h2>
            <div className="rounded-2xl border border-line bg-panel p-7">
              <p className="mb-5 text-[15px] font-light leading-relaxed text-ink-muted">
                Медицинскую услугу оказывает <b className="text-ink">лицензированная
                клиника-партнёр</b>. VENA отвечает за сервис: приём заявки, логистику выезда,
                личный кабинет и хранение результатов. Пациент заключает договор, процедура
                проходит по протоколам клиники, ответственность за медицинскую часть несёт она.
              </p>
              <dl className="grid gap-x-8 gap-y-3 border-t border-line-soft pt-5 sm:grid-cols-2">
                <Row k="Клиника-партнёр" v={CLINIC.name} />
                <Row k="Лицензия" v={`№ ${CLINIC.licenseNumber}`} />
                <Row k="Выдана" v={`${CLINIC.licenseIssuer}, ${CLINIC.licenseDate}`} />
                <Row k="ИНН" v={CLINIC.inn} />
              </dl>
            </div>
          </section>

          {/* врачи */}
          <section className="mb-16">
            <h2 className="mb-5 font-display text-[26px] font-light text-ink">Кто вас ведёт</h2>
            <div className="grid gap-5 sm:grid-cols-2">
              {DOCTORS.map((d) => (
                <div key={d.id} className="rounded-2xl border border-line-soft bg-panel p-7">
                  <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-line bg-gradient-to-br from-[#2a4a3c] to-[#1a2e24] text-2xl">
                    {d.avatar}
                  </div>
                  <h3 className="text-[18px] font-medium text-ink">{d.name}</h3>
                  <div className="mt-1 text-[13px] text-gold">{d.role}</div>
                  <div className="mt-0.5 text-[12.5px] text-ink-dim">
                    {d.credentials} · {d.experience}
                  </div>
                  <p className="mt-4 text-[14px] font-light leading-relaxed text-ink-muted">
                    {d.about}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* протокол */}
          <section className="mb-16">
            <h2 className="mb-5 font-display text-[26px] font-light text-ink">
              Что происходит перед каждым визитом
            </h2>
            <div className="grid gap-px overflow-hidden rounded-2xl border border-line-soft bg-line-soft sm:grid-cols-2">
              {PROTOCOL_STEPS.map((s) => (
                <div key={s.num} className="bg-bg-2 p-7">
                  <div className="mb-3 font-display text-[15px] tracking-[0.1em] text-gold">
                    {s.num}
                  </div>
                  <h3 className="mb-2 text-[17px] text-ink">{s.title}</h3>
                  <p className="text-[14px] font-light leading-relaxed text-ink-muted">{s.text}</p>
                </div>
              ))}
            </div>
          </section>

          {/* оборудование */}
          <section className="mb-16">
            <h2 className="mb-5 font-display text-[26px] font-light text-ink">
              Что бригада привозит с собой
            </h2>
            <div className="grid gap-5 sm:grid-cols-2">
              {EQUIPMENT.map((e) => (
                <div key={e.title} className="rounded-2xl border border-line-soft p-6">
                  <h3 className="mb-2 text-[16px] text-ink">{e.title}</h3>
                  <p className="text-[14px] font-light leading-relaxed text-ink-muted">{e.text}</p>
                </div>
              ))}
            </div>
          </section>

          {/* данные */}
          <section className="mb-16">
            <h2 className="mb-5 font-display text-[26px] font-light text-ink">Ваши данные</h2>
            <div className="rounded-2xl border border-line-soft bg-panel p-7">
              <p className="text-[15px] font-light leading-relaxed text-ink-muted">
                Результаты анализов — особая категория персональных данных. Мы храним и
                обрабатываем их <b className="text-ink">только на серверах в России</b>, загрузка
                возможна лишь после вашего согласия, а показатели попадают в личный кабинет
                только после проверки врачом. Медицинские данные не передаются в рекламные и
                сторонние сервисы.
              </p>
            </div>
          </section>

          <div className="flex flex-wrap gap-4">
            <Link
              href="/#contact"
              className="rounded-full bg-gold px-8 py-4 text-[14.5px] font-medium text-bg transition-colors hover:bg-gold-light"
            >
              Записаться на консультацию
            </Link>
            <Link
              href="/"
              className="rounded-full border border-line px-7 py-4 text-[14.5px] text-ink transition-colors hover:border-gold"
            >
              ← На главную
            </Link>
          </div>

          <p className="mt-10 text-[11.5px] italic leading-relaxed text-ink-dim">
            Имеются противопоказания, необходима консультация специалиста. Информация на странице
            носит справочный характер и не является медицинской рекомендацией.
          </p>
        </main>
      </div>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div>
      <dt className="text-[12px] uppercase tracking-[0.08em] text-ink-dim">{k}</dt>
      <dd className="mt-0.5 text-[14px] text-ink">{v}</dd>
    </div>
  );
}
