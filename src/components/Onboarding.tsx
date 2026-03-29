import { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import {
  Briefcase, CheckCircle, ArrowRight, X, Sparkles,
  Users, GitBranch, Target, Zap
} from 'lucide-react';

interface OnboardingProps {
  onComplete: () => void;
  onSkip: () => void;
}

const STEPS = [
  {
    id: 'welcome',
    icon: Sparkles,
    title: 'Bem-vindo ao LegalFlow',
    description: 'Sua plataforma completa de automacao para escritorios de advocacia.',
    highlight: 'Vamos configurar sua conta em poucos passos!'
  },
  {
    id: 'crm',
    icon: Briefcase,
    title: 'CRM Inteligente',
    description: 'Gerencie negocios, contatos e empresas em um so lugar.',
    highlight: 'Arraste e solte para mover negocios entre estagios'
  },
  {
    id: 'automation',
    icon: Zap,
    title: 'Automacoes Poderosas',
    description: 'Crie workflows automaticos para tarefas repetitivas.',
    highlight: 'Configure gatilhos e acoes sem escrever codigo'
  },
  {
    id: 'flows',
    icon: GitBranch,
    title: 'Fluxos de Atendimento',
    description: 'Construa bots de atendimento com editor visual.',
    highlight: 'Integre com WhatsApp, Instagram e Email'
  },
  {
    id: 'team',
    icon: Users,
    title: 'Gestao de Equipe',
    description: 'Convide sua equipe e defina permissoes.',
    highlight: 'Controle quem pode ver e editar cada recurso'
  },
  {
    id: 'complete',
    icon: CheckCircle,
    title: 'Tudo Pronto!',
    description: 'Sua conta esta configurada e pronta para uso.',
    highlight: 'Explore os recursos e comece a automatizar'
  }
];

export function Onboarding({ onComplete, onSkip }: OnboardingProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const iconRef = useRef<HTMLDivElement>(null);

  const step = STEPS[currentStep];
  const Icon = step.icon;
  const isLastStep = currentStep === STEPS.length - 1;

  useEffect(() => {
    if (!containerRef.current) return;

    gsap.fromTo(
      containerRef.current,
      { opacity: 0, scale: 0.9 },
      { opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(1.7)' }
    );
  }, []);

  useEffect(() => {
    if (!contentRef.current || !iconRef.current) return;

    const tl = gsap.timeline();

    tl.fromTo(
      iconRef.current,
      { scale: 0, rotation: -180 },
      { scale: 1, rotation: 0, duration: 0.5, ease: 'back.out(1.7)' }
    )
    .fromTo(
      contentRef.current.querySelectorAll('[data-animate]'),
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.4, stagger: 0.1, ease: 'power2.out' },
      '-=0.2'
    );

    return () => {
      tl.kill();
    };
  }, [currentStep]);

  const handleNext = () => {
    if (isLastStep) {
      handleComplete();
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => setCurrentStep(prev => prev + 1)
    });

    tl.to(contentRef.current, {
      opacity: 0,
      x: -50,
      duration: 0.3,
      ease: 'power2.in'
    });
  };

  const handleComplete = () => {
    gsap.to(containerRef.current, {
      opacity: 0,
      scale: 0.9,
      duration: 0.3,
      ease: 'power2.in',
      onComplete: onComplete
    });
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div
        ref={containerRef}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden"
      >
        <div className="relative h-2 bg-slate-100">
          <div
            className="absolute left-0 top-0 h-full bg-blue-600 transition-all duration-500"
            style={{ width: `${((currentStep + 1) / STEPS.length) * 100}%` }}
          />
        </div>

        <button
          onClick={onSkip}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-colors"
        >
          <X size={20} />
        </button>

        <div ref={contentRef} className="p-8 text-center">
          <div
            ref={iconRef}
            className="w-20 h-20 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-6"
          >
            <Icon size={40} className="text-blue-600" />
          </div>

          <h2 data-animate className="text-2xl font-bold text-slate-900 mb-3">
            {step.title}
          </h2>

          <p data-animate className="text-slate-600 mb-4">
            {step.description}
          </p>

          <div data-animate className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-full text-sm">
            <Sparkles size={16} />
            {step.highlight}
          </div>
        </div>

        <div className="px-8 pb-8">
          <div className="flex items-center justify-between">
            <div className="flex gap-1.5">
              {STEPS.map((_, index) => (
                <div
                  key={index}
                  className={`w-2 h-2 rounded-full transition-colors ${
                    index === currentStep
                      ? 'bg-blue-600'
                      : index < currentStep
                      ? 'bg-blue-300'
                      : 'bg-slate-200'
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center gap-3">
              {currentStep > 0 && (
                <button
                  onClick={() => setCurrentStep(prev => prev - 1)}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  Voltar
                </button>
              )}

              <button
                onClick={handleNext}
                className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                {isLastStep ? (
                  <>
                    <CheckCircle size={18} />
                    Comecar
                  </>
                ) : (
                  <>
                    Proximo
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
