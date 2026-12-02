import { useEffect, useRef, useState } from 'react';
import { Link } from '@tanstack/react-router';
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  BatteryLow,
  BellOff,
  Blocks,
  CalendarCheck2,
  CalendarDays,
  Check,
  ChevronRight,
  Clock3,
  Cpu,
  Focus,
  GitBranch,
  GitPullRequest,
  Github,
  Hash,
  Layers3,
  MessageSquareText,
  Monitor,
  PanelLeft,
  PanelRight,
  Play,
  RotateCcw,
  Server,
  Settings2,
  Terminal,
  X,
  Zap,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Eyebrow } from '@/components/leritos/shell';
import { Stage } from '@/design/leritos/stage';
import logo from '@/assets/leritos.svg.asset.json';
import {
  REACTIVITY_LOW_BATTERY_THRESHOLD,
  REACTIVITY_REPEAT,
  REACTIVITY_SEQUENCE,
} from './reactivity-sequence';

type BarLayout = 'separate' | 'joined';
type SidebarPlacement = 'left' | 'right' | 'hidden';

export function ProductSite() {
  const site = useRef<HTMLDivElement>(null);
  const sequenceTimeline = useRef<{ restart: () => void } | null>(null);
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [sequenceComplete, setSequenceComplete] = useState(false);
  const [sequenceReady, setSequenceReady] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [barLayout, setBarLayout] = useState<BarLayout>('separate');
  const [sidebarPlacement, setSidebarPlacement] = useState<SidebarPlacement>('left');

  useEffect(() => {
    const root = site.current;
    if (!root) return;

    let cancelled = false;
    let revertContext: (() => void) | undefined;
    let sequenceTrigger: { kill: () => void } | undefined;

    void Promise.all([import('gsap'), import('gsap/ScrollTrigger')])
      .then(([gsapModule, scrollTriggerModule]) => {
        if (cancelled || !site.current) return;

        const gsap = gsapModule.gsap;
        const { ScrollTrigger } = scrollTriggerModule;
        const siteRoot = site.current;
        if (!siteRoot) return;

        gsap.registerPlugin(ScrollTrigger);
        const prefersLessMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        setReducedMotion(prefersLessMotion);

        const context = gsap.context(() => {
          const mark = siteRoot.querySelector<HTMLElement>('[data-prelude-mark]');
          const copy = siteRoot.querySelector<HTMLElement>('[data-prelude-copy]');
          const heroWindow = siteRoot.querySelector<HTMLElement>('[data-prelude-window]');

          if (prefersLessMotion) {
            gsap.set(siteRoot.querySelectorAll('[data-gsap-reveal]'), { clearProps: 'all' });
          } else {
            if (mark) {
              gsap.set(mark, {
                left: '50%',
                top: '48%',
                xPercent: -50,
                yPercent: -50,
                scale: 0.72,
                autoAlpha: 0,
              });

              const prelude = gsap.timeline({ defaults: { ease: 'power3.out' } });
              prelude
                .to(mark, { autoAlpha: 1, scale: 1, duration: 0.72 })
                .to(mark, {
                  left: '83%',
                  top: '14%',
                  scale: 0.42,
                  duration: 1.05,
                  ease: 'power3.inOut',
                })
                .addLabel('content');

              if (copy) {
                prelude.fromTo(
                  copy,
                  { autoAlpha: 0, y: 22, filter: 'blur(8px)' },
                  { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 0.78 },
                  'content+=0.12',
                );
              }
              if (heroWindow) {
                prelude.fromTo(
                  heroWindow,
                  { autoAlpha: 0, y: 30, rotateX: 3, filter: 'blur(9px)' },
                  { autoAlpha: 1, y: 0, rotateX: 0, filter: 'blur(0px)', duration: 0.9 },
                  'content+=0.24',
                );
              }
            }

            const scrollContainer = siteRoot.closest('.site-main');
            const createScrollTrigger = (config: Parameters<typeof ScrollTrigger.create>[0]) => {
              if (scrollContainer) return ScrollTrigger.create({ ...config, scroller: scrollContainer });
              return ScrollTrigger.create(config);
            };

            gsap.utils.toArray<HTMLElement>('[data-gsap-reveal]', siteRoot).forEach((element) => {
              const reveal = gsap.fromTo(
                element,
                { autoAlpha: 0, y: 24, scaleY: 0.98, filter: 'blur(8px)', transformOrigin: 'center top' },
                { autoAlpha: 1, y: 0, scaleY: 1, filter: 'blur(0px)', duration: 0.78, ease: 'power3.out', paused: true },
              );
              createScrollTrigger({
                trigger: element,
                start: 'top 86%',
                once: true,
                onEnter: () => reveal.play(),
              });
            });
          }

          const frame = siteRoot.querySelector<HTMLElement>('[data-reactivity-frame]');
          const timeline = gsap.timeline({ paused: true, repeat: REACTIVITY_REPEAT });
          REACTIVITY_SEQUENCE.forEach((step, index) => {
            if (index === 0) return;
            timeline.call(
              () => {
                setActiveStepIndex(index);
                if (!prefersLessMotion && frame) {
                  gsap.fromTo(
                    frame,
                    { scale: 1 },
                    { scale: 1.004, duration: 0.18, yoyo: true, repeat: 1, ease: 'sine.inOut', overwrite: true },
                  );
                }
              },
              [],
              step.atSeconds,
            );
          });
          timeline.eventCallback('onComplete', () => setSequenceComplete(true));
          sequenceTimeline.current = {
            restart: () => {
              setActiveStepIndex(0);
              setSequenceComplete(false);
              timeline.restart();
            },
          };

          if (!prefersLessMotion) {
            const triggerTarget = siteRoot.querySelector<HTMLElement>('[data-reactivity-stage]');
            if (triggerTarget) {
              const triggerConfig = {
                trigger: triggerTarget,
                start: 'top 82%',
                once: true,
                onEnter: () => timeline.play(0),
              };
              sequenceTrigger = scrollContainer
                ? ScrollTrigger.create({ ...triggerConfig, scroller: scrollContainer })
                : ScrollTrigger.create(triggerConfig);
            }
          }

          setSequenceReady(true);
        }, root);

        revertContext = () => context.revert();
      })
      .catch(() => {
        if (!cancelled) setSequenceReady(false);
      });

    return () => {
      cancelled = true;
      sequenceTrigger?.kill();
      sequenceTimeline.current = null;
      revertContext?.();
    };
  }, []);

  const activeStep = REACTIVITY_SEQUENCE[activeStepIndex];
  if (!activeStep) return null;

  function runOrAdvanceSequence() {
    if (reducedMotion) {
      const nextIndex = activeStepIndex >= REACTIVITY_SEQUENCE.length - 1 ? 0 : activeStepIndex + 1;
      setActiveStepIndex(nextIndex);
      setSequenceComplete(nextIndex === REACTIVITY_SEQUENCE.length - 1);
      return;
    }
    sequenceTimeline.current?.restart();
  }

  return (
    <div className="product-site" ref={site}>
      <Stage className="product-hero">
        <div className="product-hero-grid content-width">
          <div className="product-hero-copy" data-prelude-copy>
            <Eyebrow>A NEW WAY TO USE THE TERMINAL</Eyebrow>
            <h1>Leritos<span>.</span></h1>
            <h2>The first augmented<br />terminal desktop.</h2>
            <p>
              Your shell is the starting point. Leritos brings panes, tools, system awareness, and the space around your work into one responsive environment.
            </p>
            <div className="product-hero-actions">
              <Button asChild size="lg">
                <Link to="/workspace">Explore the workspace <ArrowUpRight /></Link>
              </Button>
              <Button asChild variant="ghost" size="lg">
                <Link to="/vision">Read the vision <ArrowRight /></Link>
              </Button>
            </div>
            <div className="product-hero-meta"><span className="live-dot" /> IN DEVELOPMENT <span>/</span> BY LERANIODE</div>
          </div>

          <div className="product-hero-art">
            <div className="prelude-mark" data-prelude-mark aria-hidden="true"><img src={logo.url} alt="" /></div>
            <HeroTerminal />
            <p className="hero-art-caption"><span><Zap size={12} />WORKSPACE / LOCAL</span><span>CONCEPT STUDY 001</span></p>
          </div>
        </div>
      </Stage>

      <Stage className="product-story-stage">
        <div className="content-width product-story-layout">
          <div className="product-section-heading" data-gsap-reveal>
            <Eyebrow>01 / THE ENVIRONMENT</Eyebrow>
            <h2>A terminal that<br /><span>understands the work around it.</span></h2>
          </div>
          <div className="product-story-copy" data-gsap-reveal>
            <p>Leritos is more than a shell with a new skin. It is a workspace where a build, a remote session, a system signal, and the tools you already use can share context.</p>
            <div className="story-points">
              <span><Terminal /> Commands stay close</span>
              <span><Layers3 /> Panes become a workspace</span>
              <span><Activity /> Environment changes are visible</span>
            </div>
            <Link to="/ecosystem" className="text-link">See how the pieces connect <ArrowRight size={14} /></Link>
          </div>
          <div className="story-signal-band" data-gsap-reveal>
            <span>COMMANDS</span><i /><span>WORKSPACE</span><i /><span>CONTEXT</span><i /><span>RESPONSE</span>
          </div>
        </div>
      </Stage>

      <Stage className="product-reactivity-stage" data-reactivity-stage>
        <div className="content-width">
          <div className="product-section-heading split-heading" data-gsap-reveal>
            <div><Eyebrow>02 / REACTIVITY</Eyebrow><h2>The terminal should<br /><span>feel alive and responsible.</span></h2></div>
            <p>A running build, a nearly empty battery, a failed process—each is a different condition. Leritos makes those states legible so the environment can influence what deserves your attention.</p>
          </div>

          <div className={`reactivity-demo mode-${activeStep.mode}`} data-reactivity-frame data-mode={activeStep.mode}>
            <div className="reactivity-window" aria-label="Illustrative Leritos system-state sequence">
              <div className="reactivity-windowbar">
                <div className="window-control-dots"><i /><i /><i /></div>
                <div className="reactivity-tabs"><span className="selected"><Terminal size={12} /> build</span><span><Terminal size={12} /> tests</span></div>
                <span className="reactivity-host">leritos / local</span>
                <Monitor size={13} />
              </div>
              <div className="reactivity-panes">
                <article className="reactivity-pane build-pane">
                  <div className="reactivity-pane-heading"><span><Terminal size={12} /> cargo build --release</span><span className={`event-tag event-${activeStep.mode}`}>{activeStep.mode === 'success' ? 'FINISHED' : activeStep.mode === 'load' ? 'RUNNING' : 'COMPLETE'}</span></div>
                  <div className="reactivity-output"><p><span className="code-purple">$</span> cargo build --release</p><p className="code-comment">{activeStep.buildOutput}</p><p className="compile-detail">Compiling workspace-core · optimized</p><div className={`build-progress progress-${activeStep.mode}`}><i /></div></div>
                </article>
                <article className="reactivity-pane test-pane">
                  <div className="reactivity-pane-heading"><span><Terminal size={12} /> cargo test -p remote</span><span className={`event-tag event-${activeStep.testStatus}`}>{activeStep.testStatus === 'failed' ? 'FAILED' : 'RUNNING'}</span></div>
                  <div className="reactivity-output"><p><span className="code-purple">$</span> cargo test -p remote</p><p className="code-comment">test remote::reconnect_restores_context ...</p><p className={activeStep.testStatus === 'failed' ? 'test-result failed' : 'test-result'}>{activeStep.testOutput}</p></div>
                </article>
              </div>
              <div className="reactivity-statusbar">
                <span className="reactivity-state"><i />{activeStep.label}</span>
                <span className="system-metric"><Cpu size={12} /> CPU <b>{activeStep.cpu}%</b></span>
                <span className="system-metric memory-metric"><Layers3 size={12} /> MEM <b>{activeStep.memoryUsed.toFixed(1)} / {activeStep.memoryTotal} GB</b></span>
                <span className={`system-metric battery-metric ${activeStep.battery < REACTIVITY_LOW_BATTERY_THRESHOLD ? 'battery-alert' : ''}`}><BatteryLow size={13} /> <b>{activeStep.battery}%</b></span>
              </div>
            </div>
            <div className="reactivity-caption-row">
              <div className="reactivity-sequence-copy" aria-live="polite">
                <strong>{sequenceComplete ? 'Sequence complete.' : activeStep.label}</strong>
                <span>{reducedMotion ? 'Motion is reduced; advance through the states manually.' : 'The sequence runs once when it enters view. Replay it whenever you like.'}</span>
              </div>
              <div className="reactivity-sequence-controls">
                <span className="sequence-count">{String(activeStepIndex + 1).padStart(2, '0')} / {String(REACTIVITY_SEQUENCE.length).padStart(2, '0')}</span>
                <Button size="sm" variant="outline" disabled={!reducedMotion && !sequenceReady} onClick={runOrAdvanceSequence}>
                  {reducedMotion ? <ChevronRight /> : sequenceComplete ? <RotateCcw /> : <Play />}
                  {reducedMotion ? 'Advance state' : sequenceComplete ? 'Replay sequence' : 'Play sequence'}
                </Button>
              </div>
            </div>
          </div>

          <div className="principle-strip" data-gsap-reveal><span>NOTICE</span><ArrowRight /><span>UNDERSTAND</span><ArrowRight /><span>RESPOND</span><p>Not decoration. Information with a point of view.</p></div>
        </div>
      </Stage>

      <Stage className="product-ecosystem-stage">
        <div className="content-width">
          <div className="product-section-heading split-heading" data-gsap-reveal>
            <div><Eyebrow>03 / ECOSYSTEM & INTEGRATION</Eyebrow><h2>Your terminal should<br /><span>work with you.</span></h2></div>
            <p>Modules connect tools to the environment. Widgets turn useful context into a place you can see and act on—inside the sidebar, beside the work already underway.</p>
          </div>

          <div className="integration-intro-grid">
            <div className="integration-flow-diagram" data-gsap-reveal aria-label="Integration flow from an external tool through a module to a workspace widget">
              <div className="flow-service"><span className="flow-icon"><Github size={17} /></span><span><small>EXTERNAL TOOL</small><strong>GitHub, calendar, Slack</strong></span></div>
              <div className="flow-connector"><i /><ArrowRight size={14} /></div>
              <div className="flow-service"><span className="flow-icon"><Blocks size={17} /></span><span><small>MODULE</small><strong>Connects and shares context</strong></span></div>
              <div className="flow-connector"><i /><ArrowRight size={14} /></div>
              <div className="flow-service"><span className="flow-icon"><PanelLeft size={17} /></span><span><small>WIDGET</small><strong>Lives in your sidebar</strong></span></div>
              <div className="flow-footnote"><span className="live-dot" />Illustrative architecture · details in development</div>
            </div>
            <div className="integration-note" data-gsap-reveal>
              <Eyebrow>THE CONNECTION IS TWO-WAY</Eyebrow>
              <p>A module can read from an integrated tool, use information Leritos provides, and make the result available to another part of your environment. The widget is the visible surface—not the whole integration.</p>
              <Link to="/ecosystem" className="text-link">Explore modules and remote work <ArrowRight size={14} /></Link>
            </div>
          </div>

          <div className="integration-window-grid" data-gsap-reveal>
            <IntegrationWindow kind="github" />
            <IntegrationWindow kind="meeting" />
            <IntegrationWindow kind="slack" />
          </div>
          <p className="integration-disclaimer">Concept windows show how integrations could feel; they are not live GitHub, calendar, or Slack connections.</p>
        </div>
      </Stage>

      <Stage className="product-control-stage">
        <div className="content-width">
          <div className="product-section-heading split-heading" data-gsap-reveal>
            <div><Eyebrow>04 / DESIGN-ABILITY & CONTROL</Eyebrow><h2>Yours to shape.<br /><span>Good from the start.</span></h2></div>
            <p>A considered default should feel complete. Then move the pieces, join the bars, and make the workspace fit the way you think.</p>
          </div>

          <div className="workbench-controls" data-gsap-reveal>
            <div className="control-group">
              <span className="control-label">WINBAR + STATUSBAR</span>
              <div role="group" aria-label="Bar arrangement" className="control-segment">
                <Button size="sm" variant={barLayout === 'separate' ? 'secondary' : 'ghost'} aria-pressed={barLayout === 'separate'} onClick={() => setBarLayout('separate')}><PanelLeft /> Separate</Button>
                <Button size="sm" variant={barLayout === 'joined' ? 'secondary' : 'ghost'} aria-pressed={barLayout === 'joined'} onClick={() => setBarLayout('joined')}><Layers3 /> Join bars</Button>
              </div>
            </div>
            <div className="control-group">
              <span className="control-label">SIDEBAR POSITION</span>
              <div role="group" aria-label="Sidebar position" className="control-segment">
                <Button size="sm" variant={sidebarPlacement === 'left' ? 'secondary' : 'ghost'} aria-pressed={sidebarPlacement === 'left'} onClick={() => setSidebarPlacement('left')}><PanelLeft /> Left</Button>
                <Button size="sm" variant={sidebarPlacement === 'right' ? 'secondary' : 'ghost'} aria-pressed={sidebarPlacement === 'right'} onClick={() => setSidebarPlacement('right')}><PanelRight /> Right</Button>
                <Button size="sm" variant={sidebarPlacement === 'hidden' ? 'secondary' : 'ghost'} aria-pressed={sidebarPlacement === 'hidden'} onClick={() => setSidebarPlacement('hidden')}><X /> Off</Button>
              </div>
            </div>
          </div>

          <div className={`layout-workbench sidebar-${sidebarPlacement} bars-${barLayout}`} data-gsap-reveal>
            {barLayout === 'separate' ? (
              <div className="workbench-winbar">
                <span className="workbench-brand"><span className="window-control-dots"><i /><i /><i /></span> LERITOS / BUILD</span>
                <div className="workbench-tabs"><span className="selected">workspace.rs</span><span>output</span><span className="workbench-host">~/leritos</span></div>
              </div>
            ) : (
              <div className="workbench-joinedbar">
                <span className="workbench-brand"><span className="window-control-dots"><i /><i /><i /></span> LERITOS / BUILD</span>
                <span className="workbench-tab-selected">workspace.rs</span>
                <span className="workbench-joined-status"><GitBranch size={12} /> main <i /> <span className="code-green">●</span> LOCAL <b>UTF-8</b></span>
              </div>
            )}
            <div className="workbench-workspace">
              {sidebarPlacement !== 'hidden' && <aside className="workbench-sidebar">
                <div className="workbench-sidebar-title"><ChevronRight size={12} /> PROJECT</div>
                <span><ChevronRight size={12} /> src</span><span className="nested"><Terminal size={12} /> main.rs</span><span className="nested selected"><Terminal size={12} /> workspace.rs</span><span><ChevronRight size={12} /> modules</span><span><Settings2 size={12} /> config</span>
                <div className="sidebar-focus-widget"><Focus size={13} /><b>FOCUS</b><strong>32:18</strong><small>Deep work · quiet</small></div>
              </aside>}
              <div className="workbench-main">
                <div className="workbench-editor">
                  <div className="workbench-pane-title"><Terminal size={12} /> src / workspace.rs <span>rust</span></div>
                  <pre><span className="code-purple">use</span> leritos::workspace;{'\n\n'}<span className="code-purple">fn</span> main() {'{'}{'\n'}  <span className="code-purple">let</span> session = workspace::current();{'\n'}  session.<span className="code-red">connect</span>();{'\n'}  session.<span className="code-green">run</span>();{'\n'}{'}'}</pre>
                  <div className="editor-caret"><i /></div>
                </div>
                <div className="workbench-lower-panes">
                  <div><div className="workbench-pane-title"><Terminal size={12} /> zsh <span>~/leritos</span></div><p><span className="code-purple">❯</span> cargo build</p><p className="code-comment">Finished dev profile in 2.14s</p><p><span className="code-green">❯</span> <i className="terminal-caret" /></p></div>
                  <div><div className="workbench-pane-title"><Activity size={12} /> resources <span>local</span></div><div className="workbench-resource"><span>CPU</span><i><b /></i><strong>24%</strong></div><div className="workbench-resource"><span>MEM</span><i><b /></i><strong>4.2 GB</strong></div></div>
                </div>
              </div>
            </div>
            {barLayout === 'separate' && <div className="workbench-statusbar"><span><b>NORMAL</b><GitBranch size={12} /> main <span>~/leritos</span></span><span><span className="code-green">●</span> local <span>CPU 24% · MEM 4.2 GB</span><span>UTF-8</span></span></div>}
          </div>
          <div className="workbench-note"><span>LIVE ARRANGEMENT</span><span>Default first. Yours after.</span></div>
        </div>
      </Stage>

      <Stage className="product-closure-stage">
        <div className="content-width product-closure-content" data-gsap-reveal>
          <Eyebrow>BUILT WITH A POINT OF VIEW. OPEN TO YOURS.</Eyebrow>
          <h2>Not for everyone.<br /><span>Extraordinary for some.</span></h2>
          <p>Leritos is in development. There is no download to promise yet—but you can try the workspace concepts and see what the terminal could become.</p>
          <div className="product-closure-actions">
            <Button asChild size="lg"><Link to="/workspace">Try the workspace concept <ArrowUpRight /></Link></Button>
            <Button asChild variant="ghost" size="lg"><Link to="/vision">Read the vision <ArrowRight /></Link></Button>
          </div>
          <span className="closure-mark">leritos<span>.</span> / THE AUGMENTED TERMINAL DESKTOP</span>
        </div>
      </Stage>
    </div>
  );
}

function HeroTerminal() {
  return (
    <div className="hero-window" data-prelude-window aria-label="Illustrative Leritos workspace">
      <div className="hero-windowbar">
        <div className="window-control-dots"><i /><i /><i /></div>
        <span className="hero-tab active"><Terminal size={12} /> BUILD <i>1</i></span>
        <span className="hero-tab"><GitBranch size={12} /> SOURCE</span>
        <span className="hero-window-host">leritos / local</span>
        <Monitor size={13} />
      </div>
      <div className="hero-workspace">
        <aside className="hero-sidebar">
          <span className="hero-sidebar-label">WORKSPACE</span>
          <span><ChevronRight size={12} /> src</span><span className="hero-sidebar-nested"><Terminal size={12} /> main.rs</span>
          <span><ChevronRight size={12} /> modules</span><span><ChevronRight size={12} /> config</span>
          <div className="hero-sidebar-focus"><Focus size={13} /><span>FOCUS</span><strong>38m</strong></div>
        </aside>
        <div className="hero-panes">
          <article className="hero-code-pane">
            <div className="hero-pane-heading"><Terminal size={12} /> src / main.rs <span>rust</span></div>
            <pre><span className="code-purple">use</span> leritos::workspace;{'\n\n'}<span className="code-purple">fn</span> main() {'{'}{'\n'}  <span className="code-purple">let</span> env = workspace::current();{'\n'}  env.<span className="code-green">run</span>();{'\n'}{'}'}</pre>
            <div className="hero-editor-status">NORMAL <span>main.rs · 12:1</span></div>
          </article>
          <div className="hero-side-panes">
            <article><div className="hero-pane-heading"><Terminal size={12} /> zsh <span>~/leritos</span></div><p><span className="code-green">❯</span> cargo build</p><p className="code-comment">Finished dev profile · 2.14s</p></article>
            <article><div className="hero-pane-heading"><Activity size={12} /> system</div><div className="hero-resource"><span>CPU</span><i><b /></i><strong>24%</strong></div><div className="hero-resource"><span>MEM</span><i><b /></i><strong>4.2 GB</strong></div></article>
          </div>
        </div>
      </div>
      <div className="hero-statusbar"><span><b>NORMAL</b><GitBranch size={11} /> main <span>~/leritos</span></span><span><i /> local <span>UTF-8</span></span></div>
    </div>
  );
}

function IntegrationWindow({ kind }: { kind: 'github' | 'meeting' | 'slack' }) {
  const config = {
    github: { title: 'GITHUB', icon: Github, tab: 'SOURCE' },
    meeting: { title: 'MEETING', icon: CalendarDays, tab: 'TODAY' },
    slack: { title: 'SLACK', icon: MessageSquareText, tab: 'TEAM' },
  }[kind];
  const ToolIcon = config.icon;

  return (
    <article className={`integration-window integration-${kind}`} aria-label={`${config.title.toLowerCase()} connected workspace concept`}>
      <div className="integration-windowbar">
        <div className="window-control-dots"><i /><i /><i /></div>
        <span><ToolIcon size={12} /> {config.title}</span><small>SIDEBAR / {config.tab}</small>
      </div>
      <div className="integration-workspace">
        <aside className="integration-sidebar">
          {kind === 'github' && <>
            <div className="integration-widget focus-widget"><div><Focus size={12} /> FOCUS <span>ACTIVE</span></div><strong>32:18</strong><small>Deep work · notifications quiet</small><div className="focus-meter"><i /></div></div>
            <div className="integration-widget"><div><Github size={12} /> REPOSITORY</div><strong>leraniode/leritos</strong><small><GitBranch size={10} /> main · synced</small></div>
          </>}
          {kind === 'meeting' && <>
            <div className="integration-widget calendar-widget"><div><CalendarDays size={12} /> TODAY</div><strong>THU <b>24</b></strong><small><i /> 14:30 · Design sync</small></div>
            <div className="integration-widget"><div><CalendarCheck2 size={12} /> NEXT UP</div><strong>Team review</strong><small>16:00 · 30 min</small></div>
          </>}
          {kind === 'slack' && <>
            <div className="integration-widget slack-channel"><div><Hash size={12} /> BUILDS</div><strong>“Preview is green on main.”</strong><small>mira · 4 min ago</small><span className="message-badge">3 new</span></div>
            <div className="integration-widget"><div><MessageSquareText size={12} /> THREAD</div><strong>Remote runner is ready</strong><small>2 replies · last reply just now</small></div>
          </>}
        </aside>
        <div className="integration-main">
          {kind === 'github' && <>
            <div className="integration-main-heading"><Github size={15} /><span><b>leraniode / leritos</b><small>Terminal desktop · private concept</small></span></div>
            <div className="repo-summary"><span><GitBranch size={11} /> main</span><span><GitPullRequest size={11} /> 2 open</span><span><Check size={11} /> 14 checks</span></div>
            <div className="integration-list-row"><span className="code-purple">a82c01</span><span>feat: adapt panes to workspace</span><small>12m</small></div>
            <div className="integration-list-row"><span className="code-purple">b73f16</span><span>fix: remote reconnect state</span><small>1h</small></div>
            <div className="integration-footer"><Activity size={11} /> Workspace context · main · clean</div>
          </>}
          {kind === 'meeting' && <>
            <div className="meeting-time"><Clock3 size={13} /><span>14:30 — 15:00</span><span className="meeting-live"><i /> STARTS IN 12M</span></div>
            <h3>Design systems sync</h3>
            <p>Review the pane arrangement and interaction model with the product team.</p>
            <div className="meeting-attendees"><span>AL</span><span>MK</span><span>JS</span><small>3 people · room Atlas</small></div>
            <div className="integration-footer"><CalendarCheck2 size={11} /> Calendar module · today's agenda</div>
          </>}
          {kind === 'slack' && <>
            <div className="slack-channel-title"><Hash size={12} /> builds <span>12 members</span></div>
            <div className="slack-message"><b>mira</b><small>4 min</small><p>Preview is green on main. The new remote state reads much more clearly.</p></div>
            <div className="slack-thread"><div><MessageSquareText size={11} /> THREAD · 2 REPLIES</div><p><b>noah</b> Nice—I'll check the reconnect path too.</p><p><b>mira</b> Already on it.</p></div>
            <div className="integration-footer"><BellOff size={11} /> Focus widget keeps this in context</div>
          </>}
        </div>
      </div>
    </article>
  );
}