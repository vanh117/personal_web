/* Shared tweaks bootstrap for index.html and projects.html */
const SITE_TWEAKS = /*EDITMODE-BEGIN*/{
  "accent": "#7CFFB2",
  "mode": "dark",
  "density": "comfortable"
}/*EDITMODE-END*/;

const ACCENT_OPTIONS = ["#7CFFB2", "#5B8DEF", "#FFC83D", "#F4795B", "#C792EA"];

function SiteTweaks() {
  const [t, setTweak] = useTweaks(SITE_TWEAKS);

  React.useEffect(() => {
    document.documentElement.style.setProperty('--accent', t.accent);
    const r = parseInt(t.accent.slice(1,3),16);
    const g = parseInt(t.accent.slice(3,5),16);
    const b = parseInt(t.accent.slice(5,7),16);
    document.documentElement.style.setProperty('--accent-soft', `rgba(${r},${g},${b},0.12)`);
    const hm = document.getElementById('heatmap');
    if (hm) {
      hm.querySelectorAll('.cell.l1').forEach(c => c.style.background = `rgba(${r},${g},${b},0.15)`);
      hm.querySelectorAll('.cell.l2').forEach(c => c.style.background = `rgba(${r},${g},${b},0.35)`);
      hm.querySelectorAll('.cell.l3').forEach(c => c.style.background = `rgba(${r},${g},${b},0.6)`);
      hm.querySelectorAll('.cell.l4').forEach(c => c.style.background = t.accent);
    }
    // re-apply to cells that may have loaded asynchronously from GitHub
    if (window.__colorizeHeatmap) window.__colorizeHeatmap();
  }, [t.accent]);

  React.useEffect(() => {
    const root = document.documentElement;
    if (t.mode === 'light') {
      root.style.setProperty('--bg', '#f6f4ef');
      root.style.setProperty('--bg-1', '#ffffff');
      root.style.setProperty('--bg-2', '#efece5');
      root.style.setProperty('--bg-3', '#e1ddd2');
      root.style.setProperty('--line', '#dcd7c8');
      root.style.setProperty('--line-strong', '#c5beab');
      root.style.setProperty('--fg', '#16181b');
      root.style.setProperty('--fg-mute', '#5a5e66');
      root.style.setProperty('--fg-dim', '#8b8f97');
    } else {
      root.style.setProperty('--bg', '#0b0c0e');
      root.style.setProperty('--bg-1', '#101216');
      root.style.setProperty('--bg-2', '#14171c');
      root.style.setProperty('--bg-3', '#1a1e25');
      root.style.setProperty('--line', '#23272f');
      root.style.setProperty('--line-strong', '#2e333c');
      root.style.setProperty('--fg', '#e8e8e6');
      root.style.setProperty('--fg-mute', '#9097a1');
      root.style.setProperty('--fg-dim', '#5a606a');
    }
  }, [t.mode]);

  React.useEffect(() => {
    document.querySelectorAll('.section').forEach(s => {
      s.style.padding = t.density === 'compact' ? '56px 0' : '80px 0';
    });
  }, [t.density]);

  return (
    <TweaksPanel title="Tweaks">
      <TweakSection title="theme">
        <TweakRadio label="mode" value={t.mode} options={[
          { value: "dark", label: "Dark" },
          { value: "light", label: "Light" },
        ]} onChange={v => setTweak('mode', v)} />
        <TweakColor label="accent" value={t.accent} options={ACCENT_OPTIONS} onChange={v => setTweak('accent', v)} />
      </TweakSection>
      <TweakSection title="layout">
        <TweakRadio label="density" value={t.density} options={[
          { value: "comfortable", label: "Comfy" },
          { value: "compact", label: "Compact" },
        ]} onChange={v => setTweak('density', v)} />
      </TweakSection>
    </TweaksPanel>
  );
}

const _tweaksRoot = document.createElement('div');
document.body.appendChild(_tweaksRoot);
ReactDOM.createRoot(_tweaksRoot).render(<SiteTweaks />);
