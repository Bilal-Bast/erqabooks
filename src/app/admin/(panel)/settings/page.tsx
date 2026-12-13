import { db } from "@/lib/db";
import { saveSettings } from "@/lib/actions/admin";
import { DEFAULT_SETTINGS, type SettingKey } from "@/lib/catalog";
import { Field, Flash, PageTitle, Panel } from "@/components/admin/ui";

export const metadata = { title: "Settings" };

export default async function SettingsAdmin({ searchParams }: PageProps<"/admin/settings">) {
  const rows = await db.setting.findMany();
  const s = { ...DEFAULT_SETTINGS };
  for (const r of rows) if (r.key in s) s[r.key as SettingKey] = r.value;

  return (
    <>
      <PageTitle title="Store settings" />
      <Flash searchParams={searchParams} />
      <form action={saveSettings} className="space-y-6">
        <Panel title="Contact">
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="WhatsApp number (digits with country code)"><input name="whatsapp" defaultValue={s.whatsapp} placeholder="96170123456" className="input" /></Field>
            <Field label="Phone (as displayed)"><input name="phone" defaultValue={s.phone} className="input" /></Field>
            <Field label="Email"><input name="email" type="email" defaultValue={s.email} className="input" /></Field>
          </div>
        </Panel>
        <Panel title="Social links (leave empty to hide)">
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Instagram URL"><input name="instagram" defaultValue={s.instagram} className="input" /></Field>
            <Field label="Facebook URL"><input name="facebook" defaultValue={s.facebook} className="input" /></Field>
            <Field label="TikTok URL"><input name="tiktok" defaultValue={s.tiktok} className="input" /></Field>
          </div>
        </Panel>
        <Panel title="Transfer payment instructions (shown at checkout and on the order page)">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Whish Money (English)"><textarea name="whishInstructionsEn" rows={3} defaultValue={s.whishInstructionsEn} className="input" /></Field>
            <Field label="Whish Money (Arabic)"><textarea name="whishInstructionsAr" rows={3} defaultValue={s.whishInstructionsAr} dir="rtl" className="input" /></Field>
            <Field label="OMT (English)"><textarea name="omtInstructionsEn" rows={3} defaultValue={s.omtInstructionsEn} className="input" /></Field>
            <Field label="OMT (Arabic)"><textarea name="omtInstructionsAr" rows={3} defaultValue={s.omtInstructionsAr} dir="rtl" className="input" /></Field>
          </div>
        </Panel>
        <button type="submit" className="btn-primary px-8">Save settings</button>
      </form>
    </>
  );
}
