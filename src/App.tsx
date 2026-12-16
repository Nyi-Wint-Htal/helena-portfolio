import { Component, lazy, Suspense, useCallback, useEffect, useState, type ReactNode } from "react";
import Header from "./components/Header";
import StageReadout from "./components/StageReadout";
import Hero from "./components/Hero";
import About from "./components/About";
import Skills from "./components/Skills";
import Work from "./components/Work";
import Experience from "./components/Experience";
import Education from "./components/Education";
import Certificates from "./components/Certificates";
import Contact from "./components/Contact";
import HeroPortrait from "./portrait/HeroPortrait";
import { hasWebGL, useActiveSection, useMediaQuery, usePrefersReducedMotion, useReveal } from "./hooks";

const DataField = lazy(() => import("./three/DataField"));

class FieldBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export default function App() {
  const active = useActiveSection();
  const reducedMotion = usePrefersReducedMotion();
  const mobile = useMediaQuery("(max-width: 1023px)");
  const [webgl, setWebgl] = useState<boolean | null>(null);
  useReveal();

  useEffect(() => setWebgl(hasWebGL()), []);
  // the page renders client-side, so jump to a #section in the URL ourselves
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id) return;
    const go = () => document.getElementById(id)?.scrollIntoView({ behavior: "instant" as ScrollBehavior });
    requestAnimationFrame(go);
    document.fonts?.ready.then(go);
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle("no-webgl", webgl === false);
  }, [webgl]);
  const onFail = useCallback(() => setWebgl(false), []);

  return (
    <>
      <Header />
      {webgl && (
        <FieldBoundary onError={onFail}>
          <Suspense fallback={null}>
            <DataField mobile={mobile} reducedMotion={reducedMotion} onFail={onFail} />
          </Suspense>
        </FieldBoundary>
      )}
      <StageReadout active={active} />
      <main id="main">
        <Hero portrait={<HeroPortrait webgl={webgl} mobile={mobile} reducedMotion={reducedMotion} />} />
        <About />
        <Skills />
        <Work />
        <Experience />
        <Education />
        <Certificates />
        <Contact />
      </main>
    </>
  );
}
