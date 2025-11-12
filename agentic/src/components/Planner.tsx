"use client";

import { useMemo, useState } from "react";
import clsx from "clsx";
import { CampaignInput, GeneratedCampaign, generateCampaign, PostGoal } from "../lib/contentGenerator";
import { Platform } from "../data/bestTimes";

const toneOptions: CampaignInput["tone"][] = ["Elegant", "Adventurous", "Serene", "Glamorous"];

const platformOptions: { value: Platform; label: string }[] = [
  { value: "Instagram", label: "Instagram" },
  { value: "Facebook", label: "Facebook" },
  { value: "TikTok", label: "TikTok" },
  { value: "Pinterest", label: "Pinterest" },
  { value: "LinkedIn", label: "LinkedIn" },
  { value: "YouTube", label: "YouTube" },
  { value: "X", label: "X (Twitter)" },
];

const timezoneOptions = [
  "America/New_York",
  "America/Los_Angeles",
  "Europe/London",
  "Europe/Paris",
  "Asia/Dubai",
  "Asia/Singapore",
  "Australia/Sydney",
];

const postGoalLabels: Record<PostGoal, string> = {
  bookings: "Drive concierge inquiries / bookings",
  awareness: "Grow awareness & saves",
  engagement: "Spark engagement & conversation",
};

const initialFormState = {
  brandName: "Aurelia Journeys",
  tone: "Elegant" as CampaignInput["tone"],
  destinationFocus: "Amalfi Coast, Kyoto, Maldives",
  targetAudience: "UHNW couples & families seeking curated escapes",
  uniqueSellingPoints: "Ultra-private villa network\n24/7 travel butler team\nSignature welcome rituals",
  conciergeTouches: "Personalized fragrance bar on arrival\nDedicated on-property curator\nSurprise after-hours cultural access",
  postGoal: "bookings" as PostGoal,
  selectedPlatforms: ["Instagram", "Pinterest", "LinkedIn"] as Platform[],
  postsPerPlatformPerWeek: 2,
  weeks: 2,
  timezone: "Europe/London",
  heroOffer: "Summer 2025 chartered yacht series with Michelin chef partnership",
};

type FormState = typeof initialFormState;

const parseList = (input: string): string[] =>
  input
    .split(/\r?\n|,/)
    .map((item) => item.trim())
    .filter(Boolean);

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm ring-1 ring-zinc-100">
    <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">{title}</h2>
    <div className="mt-4 space-y-4">{children}</div>
  </section>
);

const Label = ({ label, description }: { label: string; description?: string }) => (
  <div>
    <label className="text-sm font-medium text-zinc-800">{label}</label>
    {description ? <p className="text-sm text-zinc-500">{description}</p> : null}
  </div>
);

type InputProps =
  | (React.InputHTMLAttributes<HTMLInputElement> & { as?: "input" })
  | (React.TextareaHTMLAttributes<HTMLTextAreaElement> & { as: "textarea" });

const Input = (props: InputProps) => {
  if (props.as === "textarea") {
    const { as, className, ...rest } = props;
    return (
      <textarea
        {...rest}
        className={clsx(
          "mt-1 w-full rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-900 shadow-inner outline-none transition focus:border-black focus:ring-2 focus:ring-black/10",
          className,
        )}
      />
    );
  }

  const { as, className, ...rest } = props;
  return (
    <input
      {...rest}
      className={clsx(
        "mt-1 w-full rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-900 shadow-inner outline-none transition focus:border-black focus:ring-2 focus:ring-black/10",
        className,
      )}
    />
  );
};

const Checkbox = ({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) => (
  <button
    type="button"
    onClick={() => onChange(!checked)}
    className={clsx(
      "flex items-center justify-between rounded-2xl border px-4 py-3 text-sm font-medium transition",
      checked
        ? "border-black bg-black text-white shadow-lg shadow-black/20"
        : "border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300",
    )}
  >
    {label}
    <span
      className={clsx(
        "inline-flex h-5 w-5 items-center justify-center rounded-full border",
        checked ? "border-white bg-white text-black" : "border-zinc-300 text-transparent",
      )}
    >
      ✓
    </span>
  </button>
);

const Pill = ({ label }: { label: string }) => (
  <span className="inline-flex items-center rounded-full bg-black/5 px-3 py-1 text-xs font-medium text-black">
    {label}
  </span>
);

export const Planner = () => {
  const [formState, setFormState] = useState<FormState>(initialFormState);
  const [campaign, setCampaign] = useState<GeneratedCampaign | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const handlePlatformToggle = (value: Platform) => {
    setFormState((prev) => {
      const exists = prev.selectedPlatforms.includes(value);
      const next = exists
        ? prev.selectedPlatforms.filter((item) => item !== value)
        : [...prev.selectedPlatforms, value];
      return { ...prev, selectedPlatforms: next };
    });
  };

  const handleChange = (field: keyof FormState, value: string | number | Platform[]) => {
    setFormState((prev) => ({ ...prev, [field]: value }));
  };

  const parsedInput = useMemo<CampaignInput>(() => {
    const destinations = parseList(formState.destinationFocus);
    return {
      brandName: formState.brandName,
      tone: formState.tone,
      destinationFocus: destinations.length ? destinations : ["your signature destination"],
      targetAudience: formState.targetAudience || "affluent travelers",
      uniqueSellingPoints:
        parseList(formState.uniqueSellingPoints) || ["tailor-made luxury experiences"],
      conciergeTouches:
        parseList(formState.conciergeTouches) || ["dedicated concierge orchestrating every detail"],
      postGoal: formState.postGoal,
      selectedPlatforms: formState.selectedPlatforms.length
        ? formState.selectedPlatforms
        : ["Instagram"],
      postsPerPlatformPerWeek: formState.postsPerPlatformPerWeek,
      weeks: formState.weeks,
      timezone: formState.timezone,
      heroOffer: formState.heroOffer?.trim() || undefined,
    };
  }, [formState]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsGenerating(true);
    try {
      const generated = generateCampaign(parsedInput);
      setCampaign(generated);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = async (caption: string, index: number) => {
    try {
      await navigator.clipboard.writeText(caption);
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 2000);
    } catch (error) {
      // no-op in case clipboard fails
      console.error("Clipboard copy failed", error);
    }
  };

  const totalPosts =
    parsedInput.selectedPlatforms.length *
    parsedInput.postsPerPlatformPerWeek *
    parsedInput.weeks;

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 pb-24">
      <header className="flex flex-col gap-4 rounded-[40px] bg-gradient-to-br from-black via-zinc-900 to-zinc-800 p-10 text-white shadow-2xl">
        <div className="space-y-3">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-white/80">
            Luxury Travel Social AI
          </span>
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
            Orchestrate your next {parsedInput.weeks}-week content residency.
          </h1>
          <p className="max-w-3xl text-base text-white/80 sm:text-lg">
            Generate platform-native storytelling, tailor posting windows to peak engagement, and
            export concierge-grade copy for your luxury travel brand in seconds.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 text-sm text-white/80">
          <Pill label={`${parsedInput.selectedPlatforms.length} platforms`} />
          <Pill label={`${parsedInput.postsPerPlatformPerWeek} posts / platform / week`} />
          <Pill label={`${totalPosts} total posts`} />
          <Pill label={`Timezone · ${parsedInput.timezone}`} />
        </div>
      </header>

      <form onSubmit={handleSubmit} className="grid w-full grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-1">
          <Section title="Brand DNA">
            <div>
              <Label label="Brand name" />
              <Input
                value={formState.brandName}
                onChange={(event) => handleChange("brandName", event.target.value)}
                placeholder="Brand name"
              />
            </div>
            <div>
              <Label label="Signature tone" description="Drives language, hooks, and visuals." />
              <div className="mt-2 grid grid-cols-2 gap-3">
                {toneOptions.map((tone) => (
                  <button
                    type="button"
                    key={tone}
                    onClick={() => handleChange("tone", tone)}
                    className={clsx(
                      "rounded-2xl border px-4 py-3 text-sm font-medium transition",
                      formState.tone === tone
                        ? "border-black bg-black text-white shadow-lg shadow-black/20"
                        : "border-zinc-200 hover:border-zinc-300",
                    )}
                  >
                    {tone}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <Label
                label="Destination focus"
                description="Comma or line separated. Drives storytelling rotation."
              />
              <Input
                as="textarea"
                rows={2}
                value={formState.destinationFocus}
                onChange={(event) => handleChange("destinationFocus", event.target.value)}
                placeholder="Amalfi Coast, Kyoto, Maldives"
              />
            </div>
            <div>
              <Label
                label="Target audience"
                description="Refine the voice to your ideal travelers."
              />
              <Input
                as="textarea"
                rows={2}
                value={formState.targetAudience}
                onChange={(event) => handleChange("targetAudience", event.target.value)}
                placeholder="UHNW couples & families seeking curated escapes"
              />
            </div>
            <div>
              <Label
                label="Unique selling points"
                description="One per line — fuels value statements."
              />
              <Input
                as="textarea"
                rows={3}
                value={formState.uniqueSellingPoints}
                onChange={(event) => handleChange("uniqueSellingPoints", event.target.value)}
                placeholder="Ultra-private villa network"
              />
            </div>
            <div>
              <Label
                label="Concierge touches"
                description="Specific service moments to spotlight."
              />
              <Input
                as="textarea"
                rows={3}
                value={formState.conciergeTouches}
                onChange={(event) => handleChange("conciergeTouches", event.target.value)}
                placeholder="Personalized fragrance bar on arrival"
              />
            </div>
            <div>
              <Label
                label="Hero offer / campaign hook"
                description="Optional highlight for limited-time privileges."
              />
              <Input
                value={formState.heroOffer}
                onChange={(event) => handleChange("heroOffer", event.target.value)}
                placeholder="Sunset yacht series with Michelin partnership"
              />
            </div>
          </Section>
        </div>

        <div className="space-y-6 lg:col-span-2">
          <Section title="Orchestration Controls">
            <div>
              <Label label="Primary objective" description="Optimizes CTA and KPI focus." />
              <select
                value={formState.postGoal}
                onChange={(event) => handleChange("postGoal", event.target.value as PostGoal)}
                className="mt-1 w-full rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-900 outline-none transition focus:border-black focus:ring-2 focus:ring-black/10"
              >
                {Object.entries(postGoalLabels).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label label="Timezone" description="Publishing calendar anchored to this timezone." />
              <select
                value={formState.timezone}
                onChange={(event) => handleChange("timezone", event.target.value)}
                className="mt-1 w-full rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-900 outline-none transition focus:border-black focus:ring-2 focus:ring-black/10"
              >
                {timezoneOptions.map((tz) => (
                  <option key={tz} value={tz}>
                    {tz}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label label="Platforms" description="Select where the campaign should live." />
              <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-3">
                {platformOptions.map((option) => (
                  <Checkbox
                    key={option.value}
                    label={option.label}
                    checked={formState.selectedPlatforms.includes(option.value)}
                    onChange={() => handlePlatformToggle(option.value)}
                  />
                ))}
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <Label label="Posts per platform / week" />
                <Input
                  type="number"
                  min={1}
                  max={5}
                  value={formState.postsPerPlatformPerWeek}
                  onChange={(event) =>
                    handleChange("postsPerPlatformPerWeek", Number(event.target.value))
                  }
                />
              </div>
              <div>
                <Label label="Number of weeks" />
                <Input
                  type="number"
                  min={1}
                  max={6}
                  value={formState.weeks}
                  onChange={(event) => handleChange("weeks", Number(event.target.value))}
                />
              </div>
              <div>
                <Label label="Preview total content" />
                <div className="mt-2 rounded-2xl border border-dashed border-zinc-300 bg-zinc-50 px-4 py-3 text-sm font-semibold text-zinc-700">
                  {totalPosts} posts generated
                </div>
              </div>
            </div>
            <button
              type="submit"
              disabled={isGenerating}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-black px-6 py-4 text-sm font-semibold uppercase tracking-widest text-white transition hover:bg-zinc-900 disabled:cursor-wait disabled:bg-zinc-500"
            >
              {isGenerating ? "Composing campaign…" : "Generate campaign"}
            </button>
          </Section>

          {campaign ? (
            <>
              <Section title="Strategy Blueprint">
                <div className="rounded-2xl bg-black p-6 text-white shadow-xl">
                  <h3 className="text-lg font-semibold">{campaign.strategy.narrativeNorthStar}</h3>
                  <p className="mt-3 text-sm text-white/70">{campaign.strategy.cadenceSummary}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {campaign.strategy.weekRanges.map((range, index) => (
                      <Pill key={range} label={`Week ${index + 1} · ${range}`} />
                    ))}
                  </div>
                </div>
                <ul className="grid gap-3 md:grid-cols-3">
                  {campaign.strategy.optimizationNotes.map((note, index) => (
                    <li
                      key={`note-${index.toString()}`}
                      className="rounded-2xl border border-zinc-200 bg-white p-4 text-sm text-zinc-700 shadow-sm"
                    >
                      {note}
                    </li>
                  ))}
                </ul>
              </Section>

              <Section title="Content Flight Plan">
                <div className="space-y-6">
                  {campaign.posts.map((post, index) => (
                    <article
                      key={`${post.platform}-${index}`}
                      className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm transition hover:border-black/20 hover:shadow-lg"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-3 text-sm font-semibold uppercase tracking-[0.18em] text-zinc-500">
                          <span>{post.platform}</span>
                          <span className="h-1.5 w-1.5 rounded-full bg-zinc-400" />
                          <span>{post.pillar}</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-zinc-500">
                          <Pill label={post.kpiFocus} />
                          <Pill label={post.scheduledLabel} />
                        </div>
                      </div>
                      <h3 className="mt-4 text-xl font-semibold text-zinc-900">{post.hook}</h3>
                      <p className="mt-2 text-sm text-zinc-600">{post.platformAngle}</p>

                      <div className="mt-4 grid gap-4 md:grid-cols-2">
                        <div className="space-y-3">
                          <Label label="Caption" />
                          <pre className="max-h-60 overflow-auto whitespace-pre-wrap rounded-2xl border border-zinc-200 bg-zinc-50 p-4 text-sm leading-relaxed text-zinc-800">
                            {post.caption}
                          </pre>
                          <button
                            type="button"
                            onClick={() => handleCopy(`${post.caption}\n\n${post.hashtags.join(" ")}`, index)}
                            className="inline-flex items-center gap-2 rounded-xl border border-black px-4 py-2 text-xs font-semibold uppercase tracking-widest text-black transition hover:bg-black hover:text-white"
                          >
                            {copiedIndex === index ? "Copied" : "Copy caption"}
                          </button>
                        </div>
                        <div className="space-y-3">
                          <Label label="Recommended Visual Direction" />
                          <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4 text-sm text-zinc-700">
                            {post.assetPrompt}
                          </div>
                          <div>
                            <Label label="Hashtags" />
                            <div className="mt-2 flex flex-wrap gap-2">
                              {post.hashtags.map((tag) => (
                                <Pill key={tag} label={tag} />
                              ))}
                            </div>
                          </div>
                          <div>
                            <Label label="Publish rationale" />
                            <p className="mt-1 text-sm text-zinc-600">{post.windowRationale}</p>
                          </div>
                          <a
                            href={post.shareUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 rounded-xl bg-black px-4 py-2 text-xs font-semibold uppercase tracking-widest text-white transition hover:bg-zinc-900"
                          >
                            Launch {post.platform} Studio ↗
                          </a>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </Section>
            </>
          ) : (
            <Section title="Preview">
              <div className="flex flex-col items-center justify-center gap-4 rounded-3xl border border-dashed border-zinc-300 bg-zinc-50 p-12 text-center text-zinc-500">
                <span className="text-3xl">✨</span>
                <p className="max-w-sm text-sm leading-relaxed">
                  Configure your brand DNA and orchestration controls, then generate a full campaign
                  blueprint complete with captions, asset prompts, and optimized publishing windows.
                </p>
              </div>
            </Section>
          )}
        </div>
      </form>
    </div>
  );
};
