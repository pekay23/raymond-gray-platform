/* global React, ReactDOM, TweaksPanel, useTweaks, TweakSection, TweakRadio, TweakSlider, TweakSelect */

const RG_TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "accent": "slate",
  "type": "serif",
  "density": "editorial",
  "motion": 1,
  "hero": "stack"
}/*EDITMODE-END*/;

function RGTweaksApp() {
  const [t, setTweak] = useTweaks(RG_TWEAK_DEFAULTS);

  React.useEffect(() => {
    if (window.RG && window.RG.applyTweaks) {
      window.RG.applyTweaks({
        accent: t.accent,
        type: t.type,
        density: t.density,
        motion: t.motion,
      });
    }
    document.documentElement.setAttribute("data-hero", t.hero);
  }, [t.accent, t.type, t.density, t.motion, t.hero]);

  return (
    <TweaksPanel title="Tweaks">
      <TweakSection label="Accent" />
      <TweakRadio
        label="Color"
        value={t.accent}
        options={["slate", "clay", "emerald", "mono"]}
        onChange={(v) => setTweak("accent", v)}
      />

      <TweakSection label="Typography" />
      <TweakSelect
        label="Pair"
        value={t.type}
        options={[
          { value: "serif", label: "Serif Display" },
          { value: "sans", label: "All-Sans" },
          { value: "humanist", label: "Humanist + Mono" },
        ]}
        onChange={(v) => setTweak("type", v)}
      />

      <TweakSection label="Layout" />
      <TweakRadio
        label="Density"
        value={t.density}
        options={["editorial", "compact"]}
        onChange={(v) => setTweak("density", v)}
      />
      <TweakRadio
        label="Hero"
        value={t.hero}
        options={["stack", "split", "marquee"]}
        onChange={(v) => setTweak("hero", v)}
      />

      <TweakSection label="Motion" />
      <TweakSlider
        label="Intensity"
        value={t.motion}
        min={0}
        max={1.6}
        step={0.05}
        onChange={(v) => setTweak("motion", v)}
      />
    </TweaksPanel>
  );
}

const rgRoot = document.getElementById("rg-tweaks-root");
if (rgRoot) ReactDOM.createRoot(rgRoot).render(<RGTweaksApp />);
