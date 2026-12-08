"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { BilingualField } from "@/components/admin/BilingualField";
import { SaveBar } from "@/components/admin/SaveBar";
import { useToast } from "@/components/admin/Toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { saveSiteSettingsAction } from "@/features/admin/actions/settings";
import type { SiteSettingsInput } from "@/features/admin/schemas";
import type { SiteSettingsRecord } from "@/features/content/types";

function toDraft(row: SiteSettingsRecord): SiteSettingsInput {
  return {
    brand_name: row.brand_name,
    whatsapp_number: row.whatsapp_number,
    contact_email: row.contact_email,
    phone: row.phone,
    facebook_url: row.facebook_url,
    instagram_url: row.instagram_url,
    tiktok_url: row.tiktok_url,
    youtube_url: row.youtube_url,
    address_ar: row.address_ar,
    address_en: row.address_en,
    working_hours_ar: row.working_hours_ar,
    working_hours_en: row.working_hours_en,
    default_seo_title_ar: row.default_seo_title_ar,
    default_seo_title_en: row.default_seo_title_en,
    default_seo_description_ar: row.default_seo_description_ar,
    default_seo_description_en: row.default_seo_description_en,
    show_whatsapp_button: row.show_whatsapp_button,
  };
}

export function SiteSettingsManager({
  initialSettings,
}: {
  initialSettings: SiteSettingsRecord;
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [isPending, startTransition] = useTransition();

  const [draft, setDraft] = useState<SiteSettingsInput>(() => toDraft(initialSettings));
  const [baseline, setBaseline] = useState<string>(() =>
    JSON.stringify(toDraft(initialSettings))
  );

  const dirty = useMemo(() => JSON.stringify(draft) !== baseline, [draft, baseline]);

  const handleSave = () => {
    startTransition(async () => {
      const res = await saveSiteSettingsAction(draft);
      if (!res.ok) {
        showToast(res.message, "error");
        return;
      }
      setBaseline(JSON.stringify(draft));
      showToast(res.message, "success");
      router.refresh();
    });
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-h2 font-bold">إعدادات الموقع</h1>
        <p className="text-small text-text-muted">
          بيانات التواصل، روابط السوشيال ميديا، زر واتساب العائم، وإعدادات SEO الافتراضية.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>بيانات التواصل الأساسية</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-5 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="st-brand">اسم البراند</Label>
            <Input
              id="st-brand"
              value={draft.brand_name}
              onChange={(e) => setDraft({ ...draft, brand_name: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="st-wa">رقم واتساب (أرقام فقط مثل 2010...)</Label>
            <Input
              id="st-wa"
              dir="ltr"
              value={draft.whatsapp_number}
              onChange={(e) => setDraft({ ...draft, whatsapp_number: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="st-phone">رقم الهاتف</Label>
            <Input
              id="st-phone"
              dir="ltr"
              value={draft.phone}
              onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="st-email">البريد الإلكتروني للتواصل</Label>
            <Input
              id="st-email"
              type="email"
              dir="ltr"
              value={draft.contact_email}
              onChange={(e) => setDraft({ ...draft, contact_email: e.target.value })}
            />
          </div>

          <div className="md:col-span-2">
            <label className="text-small flex min-h-11 cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={draft.show_whatsapp_button}
                onChange={(e) =>
                  setDraft({ ...draft, show_whatsapp_button: e.target.checked })
                }
                className="accent-accent-magenta size-4"
              />
              <span>إظهار زر واتساب العائم في الموقع</span>
            </label>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>روابط السوشيال ميديا</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-5 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="st-fb">فيسبوك (Facebook)</Label>
            <Input
              id="st-fb"
              dir="ltr"
              value={draft.facebook_url}
              onChange={(e) => setDraft({ ...draft, facebook_url: e.target.value })}
              placeholder="https://facebook.com/..."
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="st-ig">إنستجرام (Instagram)</Label>
            <Input
              id="st-ig"
              dir="ltr"
              value={draft.instagram_url}
              onChange={(e) => setDraft({ ...draft, instagram_url: e.target.value })}
              placeholder="https://instagram.com/..."
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="st-tt">تيك توك (TikTok)</Label>
            <Input
              id="st-tt"
              dir="ltr"
              value={draft.tiktok_url}
              onChange={(e) => setDraft({ ...draft, tiktok_url: e.target.value })}
              placeholder="https://tiktok.com/@..."
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="st-yt">يوتيوب (YouTube)</Label>
            <Input
              id="st-yt"
              dir="ltr"
              value={draft.youtube_url}
              onChange={(e) => setDraft({ ...draft, youtube_url: e.target.value })}
              placeholder="https://youtube.com/@..."
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>العنوان وساعات العمل والـ SEO الافتراضي</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <BilingualField
            label="العنوان"
            valueAr={draft.address_ar}
            valueEn={draft.address_en}
            onChangeAr={(address_ar) => setDraft({ ...draft, address_ar })}
            onChangeEn={(address_en) => setDraft({ ...draft, address_en })}
          />
          <BilingualField
            label="ساعات العمل"
            valueAr={draft.working_hours_ar}
            valueEn={draft.working_hours_en}
            onChangeAr={(working_hours_ar) => setDraft({ ...draft, working_hours_ar })}
            onChangeEn={(working_hours_en) => setDraft({ ...draft, working_hours_en })}
          />
          <BilingualField
            label="عنوان SEO الافتراضي"
            valueAr={draft.default_seo_title_ar}
            valueEn={draft.default_seo_title_en}
            onChangeAr={(default_seo_title_ar) =>
              setDraft({ ...draft, default_seo_title_ar })
            }
            onChangeEn={(default_seo_title_en) =>
              setDraft({ ...draft, default_seo_title_en })
            }
          />
          <BilingualField
            label="وصف SEO الافتراضي"
            multiline
            valueAr={draft.default_seo_description_ar}
            valueEn={draft.default_seo_description_en}
            onChangeAr={(default_seo_description_ar) =>
              setDraft({ ...draft, default_seo_description_ar })
            }
            onChangeEn={(default_seo_description_en) =>
              setDraft({ ...draft, default_seo_description_en })
            }
          />
        </CardContent>
      </Card>

      <SaveBar
        dirty={dirty}
        saving={isPending}
        onSave={handleSave}
        onReset={() => setDraft(JSON.parse(baseline) as SiteSettingsInput)}
      />
    </div>
  );
}
